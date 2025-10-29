import { BuilderAction } from "@html_builder/core/builder_action";
import { Plugin } from "@html_editor/plugin";
import { BaseOptionComponent } from "@html_builder/core/utils";
import { renderToElement } from "@web/core/utils/render";
import { registry } from "@web/core/registry";
import { getCurrency } from "@web/core/currency";

export class MassMailingDynamicSnippetPlugin extends Plugin {
    static id = "massMailingDynamicSnippetOption";
    static dependencies = ["clone"];
    static shared = ["addFragment", "removeFragment"];

    selector = ".s_dynamic_snippet";
    resources = {
        builder_options: [MassMailingDynamicSnippetOption],
        builder_actions: {
            SelectRecordsAction,
        },
        on_cloned_handlers: this.onCloned.bind(this),
    };

    onCloned({ cloneEl }) {
        if (cloneEl.getAttribute("dynamic-snippet-item")) {
            cloneEl.remove();
        }
    }

    async addFragment(el, model, id, fragmentTemplate, fragmentFields, name, displayName) {
        const row = el.querySelector(".row");
        const data = await this.services.orm.read(model, [id], fragmentFields);
        const fragment = renderToElement(fragmentTemplate, {
            ...data[0],
            utils: this.fragmentUtils(),
        });
        fragment.setAttribute("dynamic-snippet-item", "true");
        fragment.setAttribute("data-id", id);
        fragment.setAttribute("data-name", name);
        fragment.setAttribute("data-display-name", displayName);
        fragment.removeAttribute("class");
        const additionalClassList = ["oe_unremovable", "oe_structure", "mb-2"];
        if (row.lastElementChild) {
            fragment.classList.add(...row.lastElementChild.classList, ...additionalClassList);
        } else {
            fragment.classList.add(...additionalClassList);
        }

        // If row has snippet_preview_data class, then it still contains preview data: remove its contents
        if (row.matches(".snippet_preview_data")) {
            while (row.firstChild) {
                row.firstChild.remove();
            }
            row.classList.remove("snippet_preview_data");
        }
        row.append(fragment);
    }
    removeFragment(el, id) {
        const row = el.querySelector(".row");
        const element = row.querySelector(`:scope > *[data-id='${id}']`);
        if (element) {
            element.remove();
        }
    }

    fragmentUtils() {
        return { getCurrency };
    }
}

export class MassMailingDynamicSnippetOption extends BaseOptionComponent {
    static template = "mass_mailing.massMailingDynamicSnippetOption";
    static selector = ".s_dynamic_snippet";

    getElementDataSnippetId() {
        return this.env.getEditingElement().getAttribute("data-snippet-id");
    }
}

class SelectRecordsAction extends BuilderAction {
    static dependencies = ["massMailingDynamicSnippetOption", "history"];
    static id = "selectRecordsAction";
    setup() {
        this.utils = this.dependencies.massMailingDynamicSnippetOption;
    }

    getValue({ editingElement: el }) {
        const children = el.querySelector(".row").children;
        const result = [];
        for (let i = 0; i < children.length; i++) {
            if (children[i].getAttribute("data-id")) {
                result.push({
                    id: Number(children[i].getAttribute("data-id")),
                    display_name: children[i].getAttribute("data-display-name"),
                    name: children[i].getAttribute("data-name"),
                });
            }
        }
        return JSON.stringify(result);
    }

    async apply({ editingElement: el, value, params }) {
        const itemHash = {};
        JSON.parse(value).map(
            (v) => (itemHash[v.id] = { name: v.name, display_name: v.display_name })
        );
        const newItemIds = JSON.parse(value)
            .map((v) => v.id)
            .sort();
        const oldItemIds = JSON.parse(this.getValue({ editingElement: el }))
            .map((v) => v.id)
            .sort();
        const additionalItems = newItemIds.filter((id) => !oldItemIds.includes(id));
        const removedItems = oldItemIds.filter((id) => !newItemIds.includes(id));
        // add and remove the matching fragments
        for (const id of additionalItems) {
            await this.utils.addFragment(
                el,
                params.model,
                id,
                params.fragmentTemplate,
                params.fragmentFields,
                itemHash[id].name,
                itemHash[id].displayName ?? itemHash[id].name
            );
        }
        for (const id of removedItems) {
            this.utils.removeFragment(el, id);
        }
        this.dependencies.history.addStep();
    }
}

export function setDatasetIfUndefined(snippetEl, optionName, value) {
    if (snippetEl.dataset[optionName] === undefined) {
        snippetEl.dataset[optionName] = value;
    }
}

registry
    .category("mass_mailing-plugins")
    .add(MassMailingDynamicSnippetPlugin.id, MassMailingDynamicSnippetPlugin);

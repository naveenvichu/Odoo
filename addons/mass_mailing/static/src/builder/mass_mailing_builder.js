import { Component } from "@odoo/owl";
import { Builder } from "@html_builder/builder";
import { CORE_PLUGINS } from "@html_builder/core/core_plugins";
import { patchSnippetModel, removePlugins } from "@html_builder/utils/utils";
import { DYNAMIC_PLACEHOLDER_PLUGINS } from "@html_editor/backend/plugin_sets";
import { registry } from "@web/core/registry";
import { CustomizeTab } from "@html_builder/sidebar/customize_tab";
import { OptionsContainerWithSnippetVersionControl } from "./options/options_container";
import { ConfirmationDialog } from "@web/core/confirmation_dialog/confirmation_dialog";
import { _t } from "@web/core/l10n/translation";

class CustomizeTabWithSnippetVersionControl extends CustomizeTab {
    static components = {
        ...CustomizeTab.components,
        OptionsContainer: OptionsContainerWithSnippetVersionControl,
    };
}

class BuilderWithSnippetVersionControl extends Builder {
    static components = {
        ...Builder.components,
        CustomizeTab: CustomizeTabWithSnippetVersionControl,
    };
}

export class MassMailingBuilder extends Component {
    static template = "mass_mailing.MassMailingBuilder";
    static components = { Builder: BuilderWithSnippetVersionControl };
    static props = {
        builderProps: { type: Object },
        toggleCodeView: { type: Function, optional: true },
        toggleFullScreen: { type: Function },
    };

    setup() {
        const patch = {
            /**
             * @override
             */
            async deleteCustomSnippet(snippet) {
                return new Promise((resolve) => {
                    const message = _t(
                        `Are you sure you want to delete this block from your list of custom blocks?\nDeleting it will remove it for all users.`
                    );
                    this.dialog.add(
                        ConfirmationDialog,
                        {
                            body: message,
                            confirm: async () => {
                                const isInnerContent =
                                    this.snippetsByCategory.snippet_custom_content.includes(
                                        snippet
                                    );
                                const snippetCustom = isInnerContent
                                    ? this.snippetsByCategory.snippet_custom_content
                                    : this.snippetsByCategory.snippet_custom;
                                const index = snippetCustom.findIndex((s) => s.id === snippet.id);
                                if (index > -1) {
                                    snippetCustom.splice(index, 1);
                                }
                                await this.orm.call("ir.ui.view", "delete_snippet", [], {
                                    view_id: snippet.viewId,
                                    template_key: this.snippetsName,
                                });
                            },
                            cancel: () => {},
                            confirmLabel: _t("Yes, remove it"),
                            cancelLabel: _t("No, keep it"),
                            title: _t("Delete this block?"),
                        },
                        {
                            onClose: resolve,
                        }
                    );
                });
            },

            /**
             * @override
             */
            async renameCustomSnippet(snippet, newName) {
                if (newName === snippet.title) {
                    return;
                }
                snippet.title = newName;
                for (const snippetEl of this.snippetsDocument.body.querySelectorAll(
                    `snippets#snippet_custom > [data-oe-snippet-key=${snippet.key}]`
                )) {
                    snippetEl.setAttribute("name", newName);
                    snippetEl.children[0].dataset["name"] = newName;
                }
                await this.orm.call("ir.ui.view", "rename_snippet", [], {
                    name: newName,
                    view_id: snippet.viewId,
                    template_key: this.snippetsName,
                });
            },
            /**
             * @override
             */
            async saveSnippet(
                snippetEl,
                cleanForSaveHandlers,
                wrapWithSaveSnippetHandlers = (_, callback) => callback()
            ) {
                const isButton = snippetEl.matches("a.btn");
                const snippetKey = isButton ? "s_button" : snippetEl.dataset.snippet;
                const thumbnailURL = this.getSnippetThumbnailURL(snippetKey);

                const snippetCopyEl = await wrapWithSaveSnippetHandlers(snippetEl, () => {
                    const clone = snippetEl.cloneNode(true);
                    const dynamicPlaceholders = clone.querySelectorAll("t[t-out]");
                    dynamicPlaceholders.forEach((placeholderEl) => {
                        const placeholderString =
                            placeholderEl.innerText || placeholderEl.getAttribute("t-out");
                        placeholderEl.replaceWith(placeholderString);
                    });
                    clone.removeAttribute("data-filter-domain");
                    return clone;
                });

                const defaultSnippetName = isButton
                    ? _t("Custom Button")
                    : _t("Custom %s", snippetEl.dataset.name);
                snippetCopyEl.classList.add("s_custom_snippet");
                delete snippetCopyEl.dataset.name;
                if (isButton) {
                    snippetCopyEl.classList.remove("mb-2");
                    snippetCopyEl.classList.add("o_snippet_drop_in_only", "s_custom_button");
                }



                const savedName = await this.orm.call("ir.ui.view", "save_mailing_snippet", [], {
                    name: defaultSnippetName,
                    arch: snippetCopyEl.outerHTML,
                    template_key: this.snippetsName,
                    snippet_key: snippetKey,
                    thumbnail_url: thumbnailURL,
                });

                // Reload the snippets so the sidebar is up to date.
                await this.reload();
                return savedName;
            },
        };
        patchSnippetModel(this.props.builderProps.snippetsName, patch);
    }

    get builderProps() {
        const builderProps = Object.assign({}, this.props.builderProps);
        const massMailingPlugins = [
            ...registry.category("builder-plugins").getAll(),
            ...registry.category("mass_mailing-plugins").getAll(),
        ];
        const pluginsToRemove = [
            "BuilderFontPlugin", // Makes call to Google API (can't be used for emails)
            "SavePlugin",
            "AnchorPlugin",
            "ColorUIPlugin",
            "EmbeddedFilePlugin",
            "FilePlugin",
            "AddDocumentsAttachmentPlugin",
        ];
        const builderEditorPlugins = removePlugins([...CORE_PLUGINS], pluginsToRemove);
        const optionalPlugins = [
            ...(this.props.builderProps.config.dynamicPlaceholder
                ? removePlugins(
                      DYNAMIC_PLACEHOLDER_PLUGINS,
                      ["PromptPlugin"] // mass_mailing does not use the dependency banner plugin
                  )
                : []),
        ];
        builderProps.Plugins = [...builderEditorPlugins, ...massMailingPlugins, ...optionalPlugins];
        return builderProps;
    }
}

registry.category("lazy_components").add("mass_mailing.MassMailingBuilder", MassMailingBuilder);

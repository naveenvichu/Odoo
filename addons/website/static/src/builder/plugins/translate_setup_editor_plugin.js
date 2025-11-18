import { Plugin } from "@html_editor/plugin";
import { registry } from "@web/core/registry";

export class TranslateSetupEditorPlugin extends Plugin {
    static id = "translate_setup_editor_plugin";
    /** @type {import("plugins").WebsiteResources} */
    resources = {
        o_editable_selectors: "[data-oe-model][data-oe-translation-source-sha]",
    };
}

registry
    .category("translation-plugins")
    .add(TranslateSetupEditorPlugin.id, TranslateSetupEditorPlugin);

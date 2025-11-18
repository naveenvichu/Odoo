import { Plugin } from "@html_editor/plugin";

export class TranslateSetupEditorPlugin extends Plugin {
    static id = "translate_setup_editor_plugin";
    /** @type {import("plugins").WebsiteResources} */
    resources = {
        o_savable_selectors: "[data-oe-model][data-oe-translation-source-sha]",
    };
}

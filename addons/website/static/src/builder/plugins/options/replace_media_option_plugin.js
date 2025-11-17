import { registry } from "@web/core/registry";
import { Plugin } from "@html_editor/plugin";

class WebsiteImageToolOptionPlugin extends Plugin {
    static id = "website.ImageToolOption";
    resources = {
        patch_builder_options: [
            {
                target_name: "replaceMediaOption",
                target_element: "template",
                method: "replace",
                value: "website.ReplaceMediaOption",
            },
        ],
    };
}

registry
    .category("website-plugins")
    .add(WebsiteImageToolOptionPlugin.id, WebsiteImageToolOptionPlugin);

import { PortalOption, PortalCardVisibleOption } from "./portal_option";
import { Plugin } from "@html_editor/plugin";
import { registry } from "@web/core/registry";
import { withSequence } from "@html_editor/utils/resource";
import { StyleAction } from "@html_builder/core/core_builder_action_plugin";
import { BuilderAction } from "@html_builder/core/builder_action";

class PortalOptionPlugin extends Plugin {
    static id = "PortalOption";
    static dependencies = ["customizeWebsite"];

    resources = {
        builder_options: [withSequence(1, PortalOption), withSequence(2, PortalCardVisibleOption)],
        builder_actions: {
            StyleActionPortalAction,
            ToggleCardVisibleOptionAction,
        },
    };
}

class StyleActionPortalAction extends StyleAction {
    static id = "styleActionPortal";
    static dependencies = ["customizeWebsite", "color"];
    setup() {
        this.preview = false;
        this.dependencies.customizeWebsite.withCustomHistory(this);
    }

    async apply({ params, value }) {
        const styleName = params.mainParam;

        if (styleName === "border-color") {
            return this.dependencies.customizeWebsite.customizeWebsiteColors({
                "menu-border-card-color": value,
            });
        }

        const variableMap = {
            "border-style": "menu-border-card-style",
            "border-radius": "menu-border-card-radius",
            "border-width": "menu-border-card-width",
        };

        if (styleName in variableMap) {
            return this.dependencies.customizeWebsite.customizeWebsiteVariables({
                [variableMap[styleName]]: value,
            });
        }
    }
}
class ToggleCardVisibleOptionAction extends BuilderAction {
    static id = "toggleCardVisibleOption";
    setup() {
        this.reload = {};
    }

    async prepare(value) {
        this.result = await this.services.orm.searchRead(
            "portal.entry",
            [["id", "=", parseInt(value.actionValue)]],
            ["show_in_portal"]
        );
    }

    async apply({ value }) {
        await this.services.orm.write("portal.entry", [parseInt(value)], {
            show_in_portal: !this.isApplied(),
        });
    }

    isApplied() {
        return this.result[0].show_in_portal;
    }
}
registry.category("website-plugins").add(PortalOptionPlugin.id, PortalOptionPlugin);

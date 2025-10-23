import { BaseOptionComponent } from "@html_builder/core/utils";

export class ShadowOption extends BaseOptionComponent {
    static template = "html_builder.ShadowOption";
    static props = {
        setCustomShadowAction: { type: String, optional: true },
        setShadowModeAction: { type: String, optional: true },
        setShadowStyleAction: { type: String, optional: true },
    };
    static defaultProps = {
        setCustomShadowAction: "setCustomShadow",
        setShadowModeAction: "setShadowMode",
        setShadowStyleAction: "setShadowStyle",
    };

    getButtonOptions(shadowClass) {
        return {
            icon: "fa-pencil",
            title: "Edit",
            onClick: this.env.editShadow,
            onClickParam: shadowClass,
        };
    }
}

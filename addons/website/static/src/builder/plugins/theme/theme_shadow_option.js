import { BaseOptionComponent } from "@html_builder/core/utils";

export class ThemeShadowOption extends BaseOptionComponent {
    static template = "website.ThemeShadowOption";

    setup() {
        super.setup();
        this.shadowSizeToShow = this.env.shadowSizeToShow;
    }
}

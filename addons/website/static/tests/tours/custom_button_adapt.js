/** @odoo-module */

import wTourUtils from "@website/js/tours/tour_utils";

wTourUtils.registerWebsitePreviewTour(
    "custom_button_adapt",
    {
        test: true,
        url: "/",
        edition: true,
    },
    () => [
        {
            content: "Check that the custom button snippet is present",
            trigger: "#snippet_custom_body span:contains('Custom Button')",
            run: () => null,
        },
        {
            content: "Drag the Custom Button and drop it near Contact us button",
            trigger:
                "#oe_snippets .oe_snippet[name='Custom Button'] .oe_snippet_thumbnail:not(.o_we_already_dragging)",
            extra_trigger: ".o_website_preview.editor_enable.editor_has_snippets",
            run: "drag_and_drop_native iframe [data-snippet='s_text_block'] .container",
        },
        {
            content: "Check that the custom button is NOT wrapped in <p>",
            trigger: "iframe .container .s_custom_snippet:not(.s_custom_button)",
            run() {
                const customButton = this.$anchor[0];
                if (customButton.parentNode.tagName === "P") {
                    throw new Error(
                        "Custom button should not be wrapped in <p> when sibling button is present"
                    );
                }
            },
        },
    ]
);

import {
    changeBackgroundColor,
    clickOnSnippet,
    registerWebsitePreviewTour,
} from "@website/js/tours/tour_utils";

registerWebsitePreviewTour(
    "background_color_gradient_precedence",
    {
        url: "/",
        edition: true,
    },
    () => [
        {
            content: "Verify gradient is applied",
            trigger: ":iframe .o_header_standard nav",
            run() {
                const bg = getComputedStyle(this.anchor)["background-image"];
                if (
                    !bg.includes(
                        "linear-gradient(135deg, rgb(102, 153, 255) 0%, rgb(255, 51, 102) 100%)"
                    )
                ) {
                    throw new Error("Gradient was NOT applied!");
                }
            },
        },
        ...clickOnSnippet({ id: "o_header_standard", name: "Header" }),
        changeBackgroundColor(),
        {
            content: `Switch to custom colors pane`,
            trigger: `.o_we_colorpicker_switch_pane_btn[data-target="custom-colors"]`,
            run: "click",
        },
        {
            content: "Select custom color background",
            trigger: `.o_we_color_btn[style*="background-color:#B18AA7;"]`,
            run: "click",
        },
        {
            content: "Verify custom color is selected in picker",
            trigger: `.o_we_so_color_palette[data-color="menu"] .o_we_color_preview[style='background-color: rgb(177, 138, 167); background-image: none;']`,
        },
        {
            content: "Verify custom color is applied",
            trigger: ":iframe .o_header_standard nav",
            run() {
                const style = getComputedStyle(this.anchor);
                if (
                    style["background-color"] !== "rgb(177, 138, 167)" &&
                    style["background-image"] !== "none"
                ) {
                    throw new Error("Custom color was NOT applied!");
                }
            },
        },
    ]
);

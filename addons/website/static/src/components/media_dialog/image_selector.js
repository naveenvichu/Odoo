import { patch } from "@web/core/utils/patch";
import { ImageSelector as HtmlImageSelector } from "@html_editor/main/media/media_dialog/image_selector";

patch(HtmlImageSelector.prototype, {
    get attachmentsDomain() {
        const domain = super.attachmentsDomain;
        domain.push("|", ["url", "=", false], "!", ["url", "=like", "/web/image/website.%"]);
        domain.push(["key", "=", false]);
        return domain;
    },
});

patch(HtmlImageSelector, {
    mediaExtraClasses: HtmlImageSelector.mediaExtraClasses.concat(
        "social_media_img",
        (props) => {
            const closestDivEl = props.node?.parentElement.closest("div");
            if (closestDivEl?.matches(".s_social_media, .s_share")) {
                return "social_media_img";
            }
        },
        (props) => {
            const closestDivEl = props.node?.parentElement.closest("div");
            if (closestDivEl?.matches(".s_social_media, .s_share")) {
                for (const element of props.node.classList) {
                    if (element.match(/fa-\d{1}x/) || element == "small_social_icon") {
                        return element;
                    }
                }
            }
        }
    ),
});

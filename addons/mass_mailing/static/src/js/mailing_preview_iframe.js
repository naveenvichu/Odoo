import { registry } from "@web/core/registry";
import { onMounted, useState } from "@odoo/owl";
import { useBus } from "@web/core/utils/hooks";

import { IframeWrapperField } from "@web/views/fields/iframe_wrapper/iframe_wrapper_field";

export class MailingPreviewIframe extends IframeWrapperField {
    static template = "mass_mailing.MailingPreviewIframe";

    setup() {
        super.setup();
        this.state = useState({
            isMobile: false,
        });

        useBus(this.env.bus, "PREVIEW:CHANGE_MODE", (ev) => {
            this.state.isMobile = ev.detail.isMobile;
            this.updateIframeSize();
        });

        onMounted(() => {
            this.updateIframeSize();
            this.disableLinks(this.iframeRef.el.contentDocument.body.querySelectorAll("a"));
        });
    }

    updateIframeSize() {
        const iframe = this.iframeRef.el;
        if (this.state.isMobile) {
            iframe.style.width = "367px";
            iframe.style.height = "668px";
            iframe.style.transform = "";
        } else {
            const realWidth = 1440;
            const previewWidth = 940;
            const scale = previewWidth / realWidth;
            iframe.style.width = realWidth + "px";
            iframe.style.height = "100vh";
            iframe.style.transform = `scale(${scale})`;
            iframe.style.transformOrigin = "top left";
        }
    }

    disableLinks(links) {
        for (const link of links) {
            link.addEventListener("click", (e) => e.preventDefault());
        }
    }
}

export const mailingPreviewIframe = {
    component: MailingPreviewIframe,
    supportedTypes: ["html"],
};

registry.category("fields").add("mailing_preview_iframe", mailingPreviewIframe);

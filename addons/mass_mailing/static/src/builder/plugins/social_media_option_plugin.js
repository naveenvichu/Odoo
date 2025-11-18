import { registry } from "@web/core/registry";
import { user } from "@web/core/user";
import { Plugin } from "@html_editor/plugin";
import { withSequence } from "@html_editor/utils/resource";
import { SNIPPET_SPECIFIC, TITLE_LAYOUT_SIZE } from "@html_builder/utils/option_sequence";
import { SocialMediaLinks } from "../options/social_media_links";
import { SocialMediaOptions } from "../options/social_media_option";
import { renderToElement } from "@web/core/utils/render";
import { BuilderAction } from "@html_builder/core/builder_action";
import { uniqueId } from "@web/core/utils/functions";

class MassMailingSocialMediaOptionPlugin extends Plugin {
    static id = "massMailingSocialMediaOptionPlugin";
    static shared = [
        "fetchRecordedSocialMedia",
        "getMedias",
        "renderSocialMediaLink",
        "reorderSocialMediaLinks",
    ];
    resources = {
        builder_options: [
            withSequence(TITLE_LAYOUT_SIZE, SocialMediaOptions),
            withSequence(SNIPPET_SPECIFIC, SocialMediaLinks),
        ],
        builder_actions: {
            AddSocialMediaLinkAction,
            ChangeCompanyAction,
            RemoveCustomSocialMediaLinkAction,
            ToggleSocialMediaLinkAction,
            UpdateSocialMediaLinksAction,
        },
        so_content_addition_selector: [".s_share", ".s_social_media"],
        on_snippet_dropped_handlers: this.onSnippetDropped.bind(this),
        content_editable_selectors: [
            ".s_social_media a > i",
            ".s_social_media .s_social_media_title",
        ],
    };

    setup() {
        this.fetchRecordedSocialMedia(user.activeCompany.id);
    }

    async onSnippetDropped({ snippetEl }) {
        const companyId = user.activeCompany.id;
        const medias = await this.fetchRecordedSocialMedia(companyId);
        for (const [platform, href] of Object.entries(medias)) {
            const element = this.renderSocialMediaLink(platform, href);
            snippetEl.append(element);
        }
        snippetEl.setAttribute("data-company-id", companyId);
    }

    renderSocialMediaLink(platform, href) {
        const element = renderToElement("mass_mailing.social_media_link", {
            href: href || "",
            platform,
            icon: `fa-${platform}`,
        });
        return element;
    }

    reorderSocialMediaLinks({ editingElement, platform, platformAfter }) {
        const elementAfter = editingElement.querySelector(`[data-platform="${platformAfter}"]`);
        const element = editingElement.querySelector(`[data-platform="${platform}"]`);
        if (elementAfter) {
            elementAfter.before(element);
        } else {
            editingElement.append(element);
        }
        this.dispatchTo("trigger_dom_updated");
    }

    /** @returns {Array[string]} */
    get platforms() {
        return [
            "twitter",
            "facebook",
            "github",
            "linkedin",
            "youtube",
            "instagram",
            "tiktok",
            "discord",
        ];
    }

    /** @param {integer} companyId */
    async fetchRecordedSocialMedia(companyId) {
        const records = await this.services.orm.read(
            "res.company",
            [companyId],
            this.platforms.map((platform) => `social_${platform}`)
        );
        // Remove the `social_` prefix from the fields:
        const medias = {};
        for (const [fieldName, href] of Object.entries(records[0])) {
            const matches = fieldName.match(/social_(\w+)/);
            if (matches) {
                const platform = matches[1];
                if (this.platforms.includes(platform)) {
                    medias[platform] = href;
                }
            }
        }
        this.medias = medias;
        return medias;
    }

    getMedias() {
        return { ...this.medias };
    }
}

class UpdateSocialMediaLinksAction extends BuilderAction {
    static id = "updateSocialMediaLinks";
    static dependencies = ["massMailingSocialMediaOptionPlugin"];
    apply({ editingElement, params: { mainParam: platform }, value }) {
        const linkToEdit = editingElement.querySelector(`a[data-platform='${platform}']`);
        if (!linkToEdit) {
            return;
        }
        linkToEdit.setAttribute("href", value);
    }
    getValue({ editingElement, params: { mainParam: platform } }) {
        const linkToEdit = editingElement.querySelector(`a[data-platform='${platform}']`);
        if (!linkToEdit) {
            return this.dependencies.massMailingSocialMediaOptionPlugin.getMedias()[platform] ?? "";
        }
        return linkToEdit.getAttribute("href");
    }
}

class ChangeCompanyAction extends BuilderAction {
    static id = "changeCompany";
    static dependencies = ["massMailingSocialMediaOptionPlugin"];
    async apply({ editingElement, params: company }) {
        if (this.isApplied(...arguments)) {
            return;
        }
        const baseMedias =
            await this.dependencies.massMailingSocialMediaOptionPlugin.fetchRecordedSocialMedia(
                company.id
            );
        const allLinks = [];
        for (const [platform, href] of Object.entries(baseMedias)) {
            const newLinkElement =
                this.dependencies.massMailingSocialMediaOptionPlugin.renderSocialMediaLink(
                    platform,
                    href
                );
            allLinks.push(newLinkElement);
        }
        editingElement
            .querySelectorAll("a[data-platform]:not([data-platform*='customLink-'])")
            .forEach((element) => {
                element.remove();
            });
        editingElement.prepend(allLinks);
        editingElement.dataset.companyId = company.id;
    }
    isApplied({ editingElement, params: company }) {
        return parseInt(editingElement.dataset.companyId) === company.id;
    }
}

class ToggleSocialMediaLinkAction extends BuilderAction {
    static id = "toggleSocialMediaLink";
    static dependencies = ["massMailingSocialMediaOptionPlugin"];
    apply({ editingElement, params: { platform, index } }) {
        const editingLink = editingElement.querySelector(`[data-platform="${platform}"]`);
        const href = this.dependencies.massMailingSocialMediaOptionPlugin.getMedias()[platform];
        const newLinkElement =
            this.dependencies.massMailingSocialMediaOptionPlugin.renderSocialMediaLink(
                platform,
                href
            );

        if (editingLink) {
            editingLink.remove();
        } else if (index === undefined) {
            editingElement.querySelector("[data-platform]:first-of-type").before(newLinkElement);
        } else {
            const indexedLink = editingElement.querySelector(
                `[data-platform]:nth-of-type(${index + 1})`
            );
            indexedLink.after(newLinkElement);
        }
    }
    isApplied({ editingElement, params }) {
        return editingElement.querySelector(`[data-platform="${params.platform}"]`) !== null;
    }
}

class RemoveCustomSocialMediaLinkAction extends BuilderAction {
    static id = "removeCustomMediaLink";
    apply({ editingElement, params: { platform } }) {
        const link = editingElement.querySelector(`[data-platform="${platform}"]`);
        link.remove();
    }
}

class AddSocialMediaLinkAction extends BuilderAction {
    static id = "addSocialMediaLink";
    apply({ editingElement }) {
        const newLinkElement = renderToElement("mass_mailing.social_media_link", {
            href: "https://www.example.com",
            platform: uniqueId("customLink-"),
            icon: "fa-home",
        });
        editingElement.append(newLinkElement);
    }
}

registry
    .category("mass_mailing-plugins")
    .add(MassMailingSocialMediaOptionPlugin.id, MassMailingSocialMediaOptionPlugin);

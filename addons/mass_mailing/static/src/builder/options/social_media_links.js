import { BaseOptionComponent, useDomState } from "@html_builder/core/utils";
import { useRef, toRaw } from "@odoo/owl";
import { useSortable } from "@web/core/utils/sortable_owl";
import { user } from "@web/core/user";

export class SocialMediaLinks extends BaseOptionComponent {
    static template = "mass_mailing.SocialMediaLinks";
    static dependencies = ["massMailingSocialMediaOptionPlugin"];
    static name = "social_media_links";
    static selector = ".s_social_media";

    /** @override */
    setup() {
        super.setup();
        this.companies = user.allowedCompanies;
        this.rootRef = useRef("root");

        this.domState = useDomState((editingElement) => {
            const shownLinks = Object.fromEntries(
                Array.from(editingElement.querySelectorAll("a[data-platform]")).map((el) => [
                    el.dataset.platform,
                    {
                        href: el.href,
                        active: true,
                        custom: el.dataset.platform.includes("customLink-"),
                    },
                ])
            );
            if (this.domState.medias?.length) {
                const platformsToRemove = [];
                this.domState.medias.forEach(([platform, mediaInfo], index) => {
                    mediaInfo.active = !!shownLinks[platform];
                    if (mediaInfo.active) {
                        delete shownLinks[platform];
                    } else if (mediaInfo.custom) {
                        platformsToRemove.push(index);
                    }
                });
                for (const index of platformsToRemove) {
                    this.domState.medias.splice(index, 1);
                }
                for (const [notFoundPlatform, mediaInfo] of Object.entries(shownLinks)) {
                    this.domState.medias.push([notFoundPlatform, mediaInfo]);
                }
                return;
            }
            const notShownLinks = {};
            for (const media in this.baseMedias) {
                if (!shownLinks[media]) {
                    notShownLinks[media] = {
                        href: this.baseMedias[media],
                        active: false,
                    };
                }
            }
            const customLinks = Object.fromEntries(
                Array.from(editingElement.querySelectorAll("a[data-platform*='customLink-']")).map(
                    (el) => [el.dataset.platform, { href: el.href, custom: true }]
                )
            );
            Object.assign(shownLinks, notShownLinks, customLinks);
            return { medias: Object.entries(shownLinks) };
        });
        useSortable({
            ref: this.rootRef,
            elements: ".hb-row",
            handle: ".o_drag_handle",
            cursor: "grabbing",
            placeholderClasses: ["d-table-row"],
            onDrop: ({ next, element }) => {
                const nextPlatform = next?.querySelector("[data-sortable-platform]")?.dataset
                    .sortablePlatform;
                const elementPlatform = element.querySelector("[data-sortable-platform]").dataset
                    .sortablePlatform;
                const index = this.getIndex(elementPlatform, false);
                const nextIndex = this.getIndex(nextPlatform, false);
                const [media] = this.domState.medias.splice(index, 1);
                this.domState.medias.splice(nextIndex, 0, media);
                if (!media[1].active) {
                    return;
                }

                this.dependencies.massMailingSocialMediaOptionPlugin.reorderSocialMediaLinks({
                    editingElement: this.env.getEditingElement(),
                    platform: elementPlatform,
                    platformAfter: nextPlatform,
                });
            },
        });
    }

    get medias() {
        return Object.fromEntries(this.domState.medias);
    }

    getIndex(platform, returnLastActiveIndex = true) {
        if (!platform) {
            return -1;
        }
        const allMedias = toRaw(this.domState).medias;
        let lastActiveMediaIndex;
        const index = allMedias.findIndex(([mediaPlatform, mediaInfo], index) => {
            if (mediaInfo.active || mediaInfo.custom) {
                lastActiveMediaIndex = index;
            }
            return mediaPlatform === platform;
        });
        if (index < 0 || !returnLastActiveIndex) {
            return index;
        }
        const mediaInfo = allMedias.at(index)[1];
        return mediaInfo.active || mediaInfo.custom ? index : lastActiveMediaIndex;
    }

    get baseMedias() {
        return this.dependencies["massMailingSocialMediaOptionPlugin"].getMedias();
    }
}

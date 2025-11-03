import { loadBundle } from "@web/core/assets";
import { Deferred, KeepLast } from "@web/core/utils/concurrency";

/**
 * Execute a callback once an iframe is ready/loaded in the DOM. The iframe must
 * have same origin sandbox policy enabled, and must be in the DOM (Chrome does
 * not dispatch the "load" event for an iframe without `src`).
 *
 * @param {HTMLIFrameElement} iframe
 * @param {Function} [callback]
 * @returns {Promise}
 */
export function loadIframe(iframe, callback = () => {}) {
    const iframeLoaded = new Deferred();
    const onIframeLoaded = () => {
        iframeLoaded.resolve(callback(iframe));
    };
    if (iframe.contentDocument?.readyState === "complete") {
        // Browsers like Chrome don't make use of the load event for iframes without `src`
        onIframeLoaded();
    } else {
        // Browsers like Firefox only make iframe document available after dispatching "load"
        iframe.addEventListener("load", () => onIframeLoaded(), { once: true });
    }
    return iframeLoaded;
}

/**
 * Loads SCSS assets inside an iframe and returns an object allowing to toggle
 * each bundle individually. The object is useable synchronously and will affect
 * the iframe when assets are loaded. The iframe must have same origin sandbox
 * policy enabled, and must be in the DOM (Chrome does not dispatch the "load"
 * event for an iframe without `src`).
 *
 * @param {HTMLIFrameElement} iframe
 * @param {Array<string>} bundles assets bundle names
 * @returns {Object} bundleControls, an object mapping each bundle name to a
 *          toggle function, and onAssetsLoaded, a promise resolved when all
 *          assets are loaded.
 */
export function loadAssetsWithToggleControls(iframe, bundles) {
    const onAssetsLoaded = loadIframe(iframe, async () => {
        const loadedBundlePromises = bundles.map(async (bundle) => {
            const targets = (
                await loadBundle(bundle, {
                    targetDoc: iframe.contentDocument,
                    css: true,
                    js: false,
                })
            ).map((bundleEvent) => bundleEvent.target);
            Object.assign(bundleControls[bundle], {
                toggle(enable = false) {
                    if (!iframe?.isConnected) {
                        return;
                    }
                    for (const target of targets) {
                        if (enable && !iframe.contentDocument.head.contains(target)) {
                            iframe.contentDocument.head.appendChild(target);
                        } else if (!enable && iframe.contentDocument.head.contains(target)) {
                            target.remove();
                        }
                    }
                },
            });
        });
        return Promise.all(loadedBundlePromises);
    });
    const bundleControls = Object.fromEntries(
        bundles.map((bundle) => {
            const keepLastToggle = new KeepLast();
            return [
                bundle,
                {
                    toggle(enable = false) {
                        keepLastToggle.add(
                            onAssetsLoaded.then(() => bundleControls[bundle].toggle(enable))
                        );
                    },
                },
            ];
        })
    );
    return {
        bundleControls,
        onAssetsLoaded,
    };
}

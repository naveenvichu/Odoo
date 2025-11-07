/* eslint-env serviceworker */
/* eslint-disable no-restricted-globals */
class FIFOMap {
    constructor(maxSize) {
        this.maxSize = maxSize;
        this.map = new Map();
        this.keys = [];
    }

    set(key, value) {
        if (!this.map.has(key) && this.map.size >= this.maxSize) {
            const oldestKey = this.keys.shift();
            this.map.delete(oldestKey);
        }
        if (!this.map.has(key)) {
            this.keys.push(key);
        }
        this.map.set(key, value);
    }

    get(key) {
        return this.map.get(key);
    }

    has(key) {
        return this.map.has(key);
    }

    delete(key) {
        if (this.map.has(key)) {
            this.map.delete(key);
            const index = this.keys.indexOf(key);
            if (index > -1) {
                this.keys.splice(index, 1);
            }
        }
    }
}
const channelFetched = new FIFOMap(20);

self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    if (event.notification.data) {
        const { action, model, res_id } = event.notification.data;
        if (model === "discuss.channel") {
            clients.openWindow(`/web#action=${action}&active_id=${res_id}`);
        } else {
            clients.openWindow(`/web#model=${model}&id=${res_id}`);
        }
    }
});
self.addEventListener("push", (event) => {
    const notification = event.data.json();
    self.registration.showNotification(notification.title, notification.options || {});
});
self.addEventListener("pushsubscriptionchange", async (event) => {
    const subscription = await self.registration.pushManager.subscribe(
        event.oldSubscription.options
    );
    await fetch("/web/dataset/call_kw/mail.partner.device/register_devices", {
        headers: {
            "Content-type": "application/json",
        },
        body: JSON.stringify({
            id: 1,
            jsonrpc: "2.0",
            method: "call",
            params: {
                model: "mail.partner.device",
                method: "register_devices",
                args: [],
                kwargs: {
                    ...subscription.toJSON(),
                    previousEndpoint: event.oldSubscription.endpoint,
                },
                context: {},
            },
        }),
        method: "POST",
        mode: "cors",
        credentials: "include",
    });
});
self.addEventListener("fetch", (event) => {
    const url = new URL(event.request.url);
    if (url.pathname === "/discuss/channel/mark_as_fetched") {
        event.respondWith(
            (async () => {
                try {
                    const request = event.request.clone();
                    const payload = await request.json();
                    const { last_message_id: messageId } = payload.params;

                    if (!(messageId in channelFetched)) {
                        channelFetched[messageId] = fetch(event.request);
                        const response = await channelFetched[messageId];
                        const responseBody = await response.clone().json();
                        if (response.status >= 400 || "error" in responseBody) {
                            delete channelFetched[messageId];
                        }
                        return response;
                    } else {
                        return channelFetched[messageId].then((resp) => resp.clone());
                    }
                } catch {
                    return fetch(event.request);
                }
            })()
        );
    }
});

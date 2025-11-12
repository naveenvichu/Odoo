import { Message } from "@mail/core/common/message_model";

import { patch } from "@web/core/utils/patch";

/** @type {import("models").Message} */
const messagePatch = {
    get hiddenNotificationTypes() {
        return [...super.hiddenNotificationTypes, "create-lead"];
    },
};
patch(Message.prototype, messagePatch);

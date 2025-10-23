import { Thread } from "@mail/core/common/thread_model";

import { patch } from "@web/core/utils/patch";

patch(Thread.prototype, {
    onPinStateUpdated() {
        super.onPinStateUpdated();
        if (
            !this.self_member_id?.is_pinned &&
            !this.isLocallyPinned &&
            this.eq(this.store.discuss.thread)
        ) {
            if (this.store.discuss.isActive) {
                const newThread =
                    this.store.discuss.channelCategory.threads.find(
                        (thread) => thread.self_member_id?.is_pinned || thread.isLocallyPinned
                    ) || this.store.inbox;
                newThread.setAsDiscussThread();
            } else {
                this.store.discuss.thread = undefined;
            }
        }
    },
});

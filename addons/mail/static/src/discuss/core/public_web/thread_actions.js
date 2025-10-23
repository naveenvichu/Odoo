import { ACTION_TAGS } from "@mail/core/common/action";
import { registerThreadAction } from "@mail/core/common/thread_actions";
import { SubChannelList } from "@mail/discuss/core/public_web/sub_channel_list";
import { useChildSubEnv } from "@odoo/owl";
import { _t } from "@web/core/l10n/translation";
import { usePopover } from "@web/core/popover/popover_hook";

registerThreadAction("show-threads", {
    actionPanelClose: ({ action }) => action.popover?.close(),
    actionPanelComponent: SubChannelList,
    actionPanelComponentProps: ({ action }) => ({ close: () => action.actionPanelClose() }),
    actionPanelOpen({ owner, thread }) {
        const channel = thread?.parent_channel_id || thread;
        this.popover?.open(owner.root.el.querySelector(`[name="${this.id}"]`), { thread: channel });
    },
    actionPanelOuterClass: "bg-100 border border-secondary",
    condition: ({ owner, thread }) =>
        (thread?.hasSubChannelFeature || thread?.parent_channel_id?.hasSubChannelFeature) &&
        !owner.isDiscussSidebarChannelActions,
    icon: "fa fa-fw fa-comments-o",
    name: _t("Threads"),
    setup({ owner, store }) {
        if (owner.env.inDiscussApp && !store.env.isSmall) {
            this.popover = usePopover(SubChannelList, {
                onClose: () => this.actionPanelClose(),
                fixedPosition: true,
                popoverClass: this.actionPanelOuterClass,
            });
        }
        useChildSubEnv({ subChannelMenu: { open: () => this.actionPanelOpen() } });
    },
    sequence: ({ owner }) => (owner.props.chatWindow ? 40 : 5),
    sequenceGroup: 10,
});
registerThreadAction("hide", {
    /**
     * @param {Object} param0
     * @param {import("models").DiscussChannel} param0.channel
     */
    condition: ({ channel, owner }) =>
        (channel?.self_member_id?.is_pinned || channel?.isLocallyPinned) && !owner.isDiscussContent,
    icon: "fa fa-fw fa-times-circle",
    /**
     * @param {Object} param0
     * @param {import("models").DiscussChannel} param0.channel
     */
    name: ({ channel }) => (channel?.self_member_id ? _t("Hide Until New Message") : _t("Hide")),
    /**
     * @param {Object} param0
     * @param {import("models").DiscussChannel} param0.channel
     */
    onSelected: ({ channel }) => channel.unpin(),
    partition: ({ owner }) => owner.env.inChatWindow,
    sequence: 10,
    sequenceGroup: 40,
});
registerThreadAction("leave", {
    /**
     * @param {Object} param0
     * @param {import("models").DiscussChannel} param0.channel
     * @param {import("models").Store} param0.store
     */
    condition: ({ channel, owner, store }) =>
        channel?.allowedToLeaveChannelTypes.includes(channel?.channel_type) &&
        channel?.group_ids.length === 0 &&
        channel?.self_member_id &&
        store.self_user &&
        !owner.isDiscussContent,
    icon: "fa fa-fw fa-sign-out",
    name: _t("Leave Channel"),
    /**
     * @param {Object} param0
     * @param {import("models").DiscussChannel} param0.channel
     */
    onSelected: ({ channel }) => channel.leaveChannel(),
    partition: ({ owner }) => owner.env.inChatWindow,
    sequence: 20,
    sequenceGroup: 40,
    tags: ACTION_TAGS.DANGER,
});

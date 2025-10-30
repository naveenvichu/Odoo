/** @odoo-module **/

import { Component } from "@odoo/owl";
import { registry } from "@web/core/registry";

export class CallDebrief extends Component {
    static template = "mail.CallDebrief";
    static props = {};
}

registry.category("fields").add("call_debrief", {
    component: CallDebrief,
});

/** @odoo-module */

import { AbstractAwaitablePopup } from "@point_of_sale/app/popup/abstract_awaitable_popup";
import { _t } from "@web/core/l10n/translation";
import { useState } from "@odoo/owl";
import { localization } from "@web/core/l10n/localization";
import { DateTimeInput } from "@web/core/datetime/datetime_input";
import { serializeDate, today } from "@web/core/l10n/dates";

export class DatePickerPopup extends AbstractAwaitablePopup {
    static template = "point_of_sale.DatePickerPopup";
    static components = { DateTimeInput };
    static defaultProps = {
        confirmText: _t("Confirm"),
        cancelText: _t("Discard"),
        title: _t("DatePicker"),
    };

    setup() {
        super.setup();
        this.state = useState({ shippingDate: this._today() });
    }
    getPayload() {
        return serializeDate(this.state.shippingDate);
    }
    onDateChanged(date) {
        this.state.shippingDate = date;
    }
    getDateFormat() {
        return localization.dateFormat;
    }
    _today() {
        return today();
    }
}

import { describe, test, expect } from "@odoo/hoot";
import {
    mountView,
    models,
    defineModels,
} from "@web/../tests/web_test_helpers";
import { defineHrHolidaysModels } from "@hr_holidays/../tests/hr_holidays_test_helpers";

describe.current.tags("desktop");

class HrEmployee extends models.ServerModel {
    _name = "hr.employee";
}
defineHrHolidaysModels();
defineModels([HrEmployee]);

test("Show Time Off before Work Location", async () => {
    HrEmployee._records = [
        {
            id: 1,
            name: "Employee test",
            work_location_name: "Office 1",
            work_location_type: "office",
            show_hr_icon_display: true,
            hr_icon_display: "presence_holiday_absent",
            hr_presence_state: "present",
        },
    ];
    await mountView({
        resModel: "hr.employee",
        type: "form",
        resId: 1,
        arch: `
            <form>
                <field name="hr_icon_display" widget="hr_presence_status"/>
            </form>`,
    });
    expect("small.fa-building").toHaveCount(0);
    expect("small.fa-plane").toHaveCount(1);
    expect("small.fa-building[title='Office 1']").toHaveCount(0);
    expect("small[aria-label='On leave, back on false']").toHaveCount(1);
});

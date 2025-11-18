import { FloatTimeField, floatTimeField } from "@web/views/fields/float_time/float_time_field";
import { formatFloatTime } from '@web/views/fields/formatters';
import { parseFloatTime } from "@web/views/fields/parsers";
import { registry } from "@web/core/registry";
import { standardFieldProps } from "@web/views/fields/standard_field_props";
import { useInputField } from "@web/views/fields/input_field_hook";

export class ResourceCalendarHourFloatTimeField extends FloatTimeField {

    static props = {
        ...standardFieldProps,
        options: { type: Object, optional: true },
    };

    setup() {
        super.setup();
        this.inputFloatTimeRef = useInputField({
            getValue: () => this.formattedValue,
            refName: "numpadDecimal",
            parse: (v) => {
                console.log("parse");
                if (!v) {
                    return false;
                }
                return parseFloatTime(v);
            }
        });
    }

    get formattedValue() {
        console.log("formatted");
        const hour_value = this.props.record.data[this.props.name];
        const other_hour_value = this.props.record.data[this.props.options['other_hour_field']];
        if (!hour_value && !other_hour_value) {
            return "";
        }
        const formattedValue = formatFloatTime(hour_value, {
            displaySeconds: this.props.displaySeconds,
        });
        return formattedValue;
    }
}

export const resourceCalendarHourFloatTimeField = {
    ...floatTimeField,
    extractProps: ({ options }) => ({ options }),
    component: ResourceCalendarHourFloatTimeField,
};

registry.category("fields").add("resource_calendar_float_time", resourceCalendarHourFloatTimeField);

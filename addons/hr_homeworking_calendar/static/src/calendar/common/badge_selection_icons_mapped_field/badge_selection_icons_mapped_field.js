import { registry } from "../../../../../../web/static/src/core/registry";
import {
    badgeSelectionWithIconsField,
    BadgeSelectionWithIconsField
} from "../../../../../../mail/static/src/views/fields/badge_selection_icons/badge_selection_icons_field";
import { useSpecialData } from "../../../../../../web/static/src/views/fields/relational_utils";


export class BadgeSelectionWithIconsMappedField extends BadgeSelectionWithIconsField {
    static props = {
        ...BadgeSelectionWithIconsField.props,
    }

    async setup() {
        const map = {
            'office': 'fa-building-o',
            'home': 'fa-home',
        }
        const fallback = 'fa-map-marker';

        this.type = this.props.record.fields[this.props.name].type;
        this.specialData = useSpecialData(async (orm, props) => {
            const ret = await this.GetFieldsWithIcon(props, orm);
            return ret.map((opt) => {
                const option = Object.values(opt);
                option[2] = map[option[2]] ?? fallback
                return option
            });
        });
    }
}

export const badgeSelectionWithIconsMappedField = {
    ...badgeSelectionWithIconsField,
    component: BadgeSelectionWithIconsMappedField,
    extractProps: (fieldInfo, dynamicInfo) => ({
        ...badgeSelectionWithIconsField.extractProps(fieldInfo, dynamicInfo),
    })
};

registry.category("fields").add("selection_badge_icons_mapped", badgeSelectionWithIconsMappedField);

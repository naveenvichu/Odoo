import { Component, useState } from "@odoo/owl";
import { Dialog } from "@web/core/dialog/dialog";

export class BuilderListDialog extends Component {
    static template = "html_builder.BuilderListDialog";
    static components = { Dialog };
    static props = ["availableRecords", "selectedRecords", "close", "save"];

    setup() {
        this.state = useState({
            availableRecords: [...this.props.availableRecords].sort(this.sortByName),
            selectedRecords: [...this.props.selectedRecords],
        });
    }

    save() {
        this.props.save(this.state.selectedRecords);
        this.props.close();
    }

    move(indexOrAll, remove) {
        const from = remove ? this.state.selectedRecords : this.state.availableRecords;
        const to = remove ? this.state.availableRecords : this.state.selectedRecords;
        to.push(...(indexOrAll === "all" ? from.splice(0) : from.splice(indexOrAll, 1)));
        if (remove) {
            to.sort((a, b) => (a.display_name || "").localeCompare(b.display_name || ""));
        }
    }
}

import { Component, useEffect, useRef, useState } from "@odoo/owl";
import { useBus } from "@web/core/utils/hooks";

export class FormStatusIndicator extends Component {
    static template = "web.FormStatusIndicator";
    static props = ["container", "model"];

    setup() {
        this.state = useState({
            fieldIsDirty: false,
        });
        useBus(
            this.props.model.bus,
            "FIELD_IS_DIRTY",
            (ev) => (this.state.fieldIsDirty = ev.detail)
        );
        useEffect(
            () => {
                console.log(JSON.stringify({
                    isNew: this.props.model.root.isNew,
                    indicatorMode: this.indicatorMode,
                }));
                if (!this.props.model.root.isNew && this.indicatorMode === "invalid") {
                    this.saveButton.el.setAttribute("disabled", "1");
                    console.log("Save button disabled due to invalid form");
                } else {
                    this.saveButton.el.removeAttribute("disabled");
                    console.log("Save button enabled");
                }
                console.log("attibutes:", this.saveButton.el.attributes);
            },
            () => [this.props.model.root.isValid]
        );

        this.saveButton = useRef("save");
    }

    get displayButtons() {
        const tmp = this.indicatorMode !== "saved";
        console.log("indicatorMode:", JSON.stringify({ displayButtons: tmp }));
        return tmp;
    }

    get indicatorMode() {
        if (this.props.model.root.isNew) {
            console.log(this.props.model.root.isValid ? "dirty/new" : "invalid/new");
            return this.props.model.root.isValid ? "dirty" : "invalid";
        } else if (!this.props.model.root.isValid) {
            console.log("invalid form");
            return "invalid";
        } else if (this.props.model.root.dirty || this.state.fieldIsDirty) {
            console.log("dirty: ", JSON.stringify({ dirty: this.props.model.root.dirty, fieldIsDirty: this.state.fieldIsDirty }));
            return "dirty";
        } else {
            console.log("saved");
            return "saved";
        }
    }

    async discard(ev) {
        await this.props.container.discard();
        ev.stopPropagation();
    }

    async save(ev) {
        await this.props.container.save();
        ev.stopPropagation();
    }
}

export class FormStatusIndicatorContainer extends Component {
    static template = "web.FormStatusIndicatorContainer";
    static components = { FormStatusIndicator };
    static props = {
        model: Object,
        save: Function,
        discard: Function,
    };

    async discard() {
        await this.props.discard();
    }
    async save() {
        await new Promise((resolve) => setTimeout(resolve, 10)); // next tick
        console.log("Saving from FormStatusIndicator");
        await this.props.save();
    }
    get container() {
        return this;
    }
}

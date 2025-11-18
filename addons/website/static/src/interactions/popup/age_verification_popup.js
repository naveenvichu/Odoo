import { Popup } from "@website/interactions/popup/popup";
import { registry } from "@web/core/registry";

const { DateTime } = luxon;

export class AgeVerificationPopup extends Popup {
    static selector = ".s_popup.s_age_verification_popup";
    dynamicContent = {
        ...this.dynamicContent,
        ".o_age_verification_yes_btn": {
            "t-on-click.prevent": this.hidePopup,
        },
        ".o_age_verification_no_btn": {
            "t-on-click.prevent": () => {
                this.showAlert = true;
            },
        },
        ".o_age_verify_btn": {
            "t-on-click.prevent": this.verifyAge,
        },
        "#verification_error": {
            "t-att-class": () => ({
                "d-none": !this.showAlert,
                "d-flex": this.showAlert,
                show: this.showAlert,
            }),
        },
        "#verification_error span": {
            "t-out": () => this.modalEl.dataset.errorMessage,
        },
        ".o_age_verification_birth_year": {
            "t-att-max": () => new Date().getFullYear(),
        },
        ".form-control": {
            "t-att-class": () => ({ "is-invalid": this.inputError }),
        },
    };

    setup() {
        super.setup();
        this.birthYearVal = this.el.querySelector(".o_age_verification_birth_year");
        this.inputError = false;
        this.showAlert = false;
    }

    start() {
        super.start();
        this.prepareDateFields();
    }

    destroy() {
        this.datepickerobj?.close();
        this.datepickerobj?.disable();
        super.destroy();
    }

    prepareDateFields() {
        const dateInputEl = this.el.querySelector(".o_age_verification_birth_date");
        if (!dateInputEl) {
            return;
        }
        this.datepickerobj = this.services.datetime_picker.create({
            target: dateInputEl,
            pickerProps: {
                type: "date",
                minDate: DateTime.local(1900, 1, 1),
                maxDate: DateTime.now(),
            },
        });
        this.registerCleanup(this.datepickerobj.enable());
    }

    verifyAge() {
        const dateInputVal = this.datepickerobj?.state.value;
        const yearInputVal = this.birthYearVal?.value;
        if (!dateInputVal && !yearInputVal) {
            this.inputError = true;
            return;
        }
        this.inputError = false;
        const dateValue = dateInputVal ? dateInputVal : parseInt(yearInputVal);
        const birthDate =
            dateValue instanceof DateTime
                ? new Date(dateValue.year, dateValue.month - 1, dateValue.day)
                : new Date(dateValue, 0, 1);
        const age = this.calculateAge(birthDate);
        const minAge = parseInt(this.modalEl.dataset.minAge);
        if (age < minAge) {
            this.showAlert = true;
        } else {
            this.showAlert = false;
            this.hidePopup();
        }
    }

    calculateAge(birthDate) {
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        const dayDiff = today.getDate() - birthDate.getDate();
        if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
            age--;
        }
        return age;
    }

    canBtnPrimaryClosePopup(primaryBtnEl) {
        return false;
    }
}

registry
    .category("public.interactions")
    .add("website.age_verification_popup", AgeVerificationPopup);

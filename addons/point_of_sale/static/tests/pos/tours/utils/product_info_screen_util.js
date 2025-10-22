export function productIsAvailable() {
    return {
        trigger: ".section-availability .btn.btn-secondary span:contains('Availability')",
        content: "Verify that the product is available",
        run: () => {},
    };
}
export function productIsSnoozed() {
    return {
        trigger: ".section-availability .btn.btn-warning",
        content: "Verify that the product is not available anymore",
        run: () => {},
    };
}
export function clickSnoozeButton() {
    return {
        trigger: ".section-availability .btn",
        content: "Click the snooze button",
        run: "click",
    };
}
export function clickAvailabilitySwitch() {
    return {
        trigger: ".section-availability .form-switch input[type='checkbox']:not(:checked)",
        content: "Click the snooze button",
        run: "click",
    };
}
export function clickButton(button) {
    return {
        trigger: `.btn:contains(${button})`,
        content: `Click the ${button} button`,
        run: "click",
    };
}

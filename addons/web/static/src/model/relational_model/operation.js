import { smartDateUnits } from "@web/core/l10n/dates";
import { localization } from "@web/core/l10n/localization";
import { escapeRegExp } from "@web/core/utils/strings";
export class Operation {
    static supportedOperators = [];
    /**
     * @param {string} operator
     * @param {String} operand
     */
    constructor(operator, operand) {
        this.operator = operator;
        this.operand = operand;
        if (!this.constructor.supportedOperators.includes(this.operator)) {
            throw new Error(`Operator ${this.operator} not supported on ${this.constructor.name}`);
        }
        this.setup();
    }

    setup() {}

    get textContent() {
        return `${this.operator} ${this.operand}`;
    }

    static parse() {}
}

export class DateTimeOperation extends Operation {
    static supportedOperators = ["+", "-"];
    static dateTimeUnits = Object.keys(smartDateUnits).join();

    setup() {
        const regex = new RegExp(`^(\\d+)\\s*([${DateTimeOperation.dateTimeUnits}])?$`);
        const match = this.operand.trim().match(regex);
        this.amount = parseInt(match[1], 10);
        this.unit = match[2] || "d";
        this.luxonUnit = smartDateUnits[this.unit];
    }

    compute(value) {
        if (!value) {
            return;
        }
        const delta = { [this.luxonUnit]: this.amount };
        return this.operator === "+" ? value.plus(delta) : value.minus(delta);
    }

    get textContent() {
        const unit = this.amount <= 1 ? this.luxonUnit.slice(0, -1) : this.luxonUnit;
        return `${this.operator} ${this.amount} ${unit}`;
    }

    static parse(operation) {
        if (!operation) {
            return false;
        }
        const regex = new RegExp(
            `^(?<operator>[+\\-*/])\\s*=\\s*(?<operand>\\d+\\s*(?:[${DateTimeOperation.dateTimeUnits}])?)$`
        );
        const match = operation.match(regex);
        if (match?.groups) {
            const operand = match.groups.operand;
            const operator = match.groups.operator;
            return new DateTimeOperation(operator, operand);
        }
        return false;
    }
}

export class ArithmeticOperation extends Operation {
    static supportedOperators = ["+", "-", "/", "*"];

    compute(value) {
        switch (this.operator) {
            case "+":
                return value + this.operand;
            case "-":
                return value - this.operand;
            case "*":
                return value * this.operand;
            case "/":
                return value / this.operand;
            default:
                throw new Error(`Unsupported operator: ${this.operator}`);
        }
    }

    static parse(operation, parseValueFn) {
        if (!operation) {
            return false;
        }
        if (typeof parseValueFn !== "function") {
            return false;
        }
        const regex = new RegExp(
            `^(?<operator>[+\\-*/])\\s*=\\s*(?<operand>-?\\d+(?:[${escapeRegExp(
                localization.decimalPoint
            )}]\\d+)?)$`
        );
        const match = operation.match(regex);
        if (match?.groups) {
            const operand = parseValueFn(match.groups.operand);
            const operator = match.groups.operator;
            return new ArithmeticOperation(operator, operand);
        }
        return false;
    }
}

// Pure financial helpers (no DOM access, testable in isolation).

export function raiseError(msg) {
    throw new Error(msg);
}

export function applyRate(value, annualRate) {
    return value * (1 + annualRate);
}

// Convert an annual rate (in %) to the equivalent monthly rate (fraction).
export function monthlyRate(annualPercent) {
    return Math.pow(1 + annualPercent / 100, 1 / 12) - 1;
}

export function calculateAnnualPayment(loanAmount, annualRate, durationYears) {
    if (durationYears <= 0) {
        raiseError("Invalid mortgage duration.");
    }
    const rate = annualRate / 100;
    if (rate === 0) {
        return loanAmount / durationYears;
    }
    return loanAmount * rate / (1 - Math.pow(1 + rate, -durationYears));
}

export function calculateLoanDuration(principal, annualPayment, annualInterestRate) {
    const rate = annualInterestRate / 100;
    if (annualPayment < principal * rate) {
        raiseError("Annual payment is too low to repay the loan.");
    }
    if (rate === 0) {
        return principal / annualPayment;
    }
    return -Math.log(1 - (principal * rate) / annualPayment) / Math.log(1 + rate);
}

// Split an amount over brackets: [{ upTo, rate }] with rate in %, last upTo = Infinity.
// The part below `exempt` is left out (it uses up the lowest brackets first).
export function splitByBracket(amount, brackets, exempt = 0) {
    let lower = 0;
    return brackets.map(({ upTo, rate }) => {
        const income = Math.max(0, Math.min(amount, upTo) - Math.max(lower, exempt));
        const slice = { from: lower, upTo, rate, income, tax: income * rate / 100 };
        lower = upTo;
        return slice;
    });
}

export function progressiveTax(amount, brackets) {
    return splitByBracket(amount, brackets).reduce((total, { tax }) => total + tax, 0);
}

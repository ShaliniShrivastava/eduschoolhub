
const PLAN_NAMES = ["Basic", "Professional", "Premium"];

const BILLING_CYCLES = ["Monthly", "Yearly"];

const FEATURE_NAMES = [
    "Students",
    "Teachers",
    "Attendance",
    "Homework",
    "Exams",
    "Reports",
    "Fees",
    "Transport",
    "Library",
    "Custom Domain",
    "Analytics",
];

const validatePlan = (data = {}, isUpdate = false) => {
    const errors = [];

    if (!isUpdate || data.name !== undefined) {
        if (
            typeof data.name !== "string" ||
            !PLAN_NAMES.includes(data.name.trim())
        ) {
            errors.push("Valid plan name is required.");
        }
    }

    if (
        data.description !== undefined &&
        typeof data.description !== "string"
    ) {
        errors.push("Description must be a string.");
    }

    if (!isUpdate || data.billingOptions !== undefined) {
        if (
            !Array.isArray(data.billingOptions) ||
            data.billingOptions.length === 0
        ) {
            errors.push("At least one billing option is required.");
        } else {
            const cycles = [];

            data.billingOptions.forEach((option, index) => {
                if (!BILLING_CYCLES.includes(option.billingCycle)) {
                    errors.push(`Invalid billing cycle at option ${index + 1}.`);
                }

                if (
                    typeof option.price !== "number" ||
                    !Number.isFinite(option.price) ||
                    option.price < 0
                ) {
                    errors.push(`Invalid price at option ${index + 1}.`);
                }

                if (
                    option.currency !== undefined &&
                    (typeof option.currency !== "string" ||
                        !option.currency.trim())
                ) {
                    errors.push(`Invalid currency at option ${index + 1}.`);
                }

                if (cycles.includes(option.billingCycle)) {
                    errors.push("Duplicate billing cycles are not allowed.");
                }

                cycles.push(option.billingCycle);
            });
        }
    }

    if (!isUpdate || data.features !== undefined) {
        if (!Array.isArray(data.features) || data.features.length === 0) {
            errors.push("At least one feature is required.");
        } else {
            const featureNames = [];

            data.features.forEach((feature, index) => {
                if (!FEATURE_NAMES.includes(feature.name)) {
                    errors.push(`Invalid feature at position ${index + 1}.`);
                }

                if (typeof feature.enabled !== "boolean") {
                    errors.push(`Feature enabled status is required at position ${index + 1}.`);
                }

                if (featureNames.includes(feature.name)) {
                    errors.push("Duplicate features are not allowed.");
                }

                featureNames.push(feature.name);
            });
        }
    }

    if (
        data.sortOrder !== undefined &&
        (!Number.isInteger(data.sortOrder) || data.sortOrder < 0)
    ) {
        errors.push("Sort order must be a non-negative integer.");
    }

    return errors;
};

module.exports = { validatePlan };

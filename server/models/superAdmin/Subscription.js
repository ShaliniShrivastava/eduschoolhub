
const mongoose = require("mongoose");

// Payment History Schema
const paymentHistorySchema = new mongoose.Schema(
    {
        paymentDate: {
            type: Date,
            default: Date.now
        },

        amount: {
            type: Number,
            required: true,
            min: 0
        },

        paymentMethod: {
            type: String,
            enum: ["Razorpay", "Bank Transfer", "Offline"],
            required: true
        },

        paymentStatus: {
            type: String,
            enum: ["Paid", "Pending", "Failed", "Refunded"],
            default: "Pending"
        },

        transactionId: {
            type: String,
            trim: true,
            default: ""
        },

        invoiceNumber: {
            type: String,
            trim: true,
            default: ""
        }
    },
    { timestamps: true }
);


// Renewal History Schema
const renewalHistorySchema = new mongoose.Schema(
    {
        planId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Plan",
            required: true
        },

        billingCycle: {
            type: String,
            enum: ["Monthly", "Yearly"],
            required: true
        },

        renewalDuration: {
            type: Number,
            enum: [12, 24],
            required: true
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0
        },

        discount: {
            type: Number,
            default: 0,
            min: 0
        },

        taxAmount: {
            type: Number,
            default: 0,
            min: 0
        },

        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },

        paymentStatus: {
            type: String,
            enum: ["Paid", "Pending", "Failed", "Refunded", "Unpaid"],
            default: "Unpaid"
        },

        paymentMethod: {
            type: String,
            enum: ["Razorpay", "Bank Transfer", "Offline"],
            default: null
        },

        invoiceNumber: {
            type: String,
            trim: true,
            default: ""
        },

        transactionId: {
            type: String,
            trim: true,
            default: ""
        },

        paymentDate: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);


// Main Subscription Schema
const subscriptionSchema = new mongoose.Schema(
    {
        // Subscription Identification
        subscriptionId: {
            type: String,
            unique: true,
            trim: true,
            default: () => {
                const timestamp = Date.now();
                const random = Math.floor(1000 + Math.random() * 9000);

                return `SUB-${timestamp}-${random}`;
            }
        },

        // References
        schoolId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "School",
            required: true,
            index: true
        },

        planId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Plan",
            required: true
        },

        // Subscription Configuration
        subscriptionType: {
            type: String,
            required: true,
            trim: true
        },

        billingCycle: {
            type: String,
            enum: ["Monthly", "Yearly"],
            required: true
        },

        renewalDuration: {
            type: Number,
            enum: [12, 24],
            required: true
        },

        // Billing Information
        amount: {
            type: Number,
            required: true,
            min: 0
        },

        discount: {
            type: Number,
            default: 0,
            min: 0
        },

        taxAmount: {
            type: Number,
            default: 0,
            min: 0
        },

        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },

        currency: {
            type: String,
            default: "INR",
            uppercase: true,
            trim: true
        },

        taxIncluded: {
            type: Boolean,
            default: true
        },

        // Subscription Dates
        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            required: true,
            validate: {
                validator: function (value) {
                    return !this.startDate || value > this.startDate;
                },
                message: "End date must be after start date"
            }
        },

        nextRenewalDate: {
            type: Date,
            default: null
        },

        // Subscription Status
        status: {
            type: String,
            enum: [
                "Trial",
                "Active",
                "Expired",
                "Cancelled",
                "Suspended"
            ],
            default: "Active"
        },

        renewalStatus: {
            type: String,
            enum: [
                "Upcoming",
                "Due",
                "Renewed",
                "Overdue",
                "Not Applicable"
            ],
            default: "Upcoming"
        },

        // Payment Information
        paymentStatus: {
            type: String,
            enum: [
                "Paid",
                "Pending",
                "Failed",
                "Refunded",
                "Unpaid"
            ],
            default: "Unpaid"
        },

        paymentMethod: {
            type: String,
            enum: ["Razorpay", "Bank Transfer", "Offline"],
            default: null
        },

        invoiceNumber: {
            type: String,
            trim: true,
            default: ""
        },

        transactionId: {
            type: String,
            trim: true,
            default: ""
        },

        lastPaymentDate: {
            type: Date,
            default: null
        },

        lastPaymentAmount: {
            type: Number,
            default: 0,
            min: 0
        },

        // Payment History
        paymentHistory: {
            type: [paymentHistorySchema],
            default: []
        },

        // Previous Renewal Records
        renewalHistory: {
            type: [renewalHistorySchema],
            default: []
        },

        // Feature Overrides
        featureOverrides: [
            {
                name: {
                    type: String,
                    required: true,
                    trim: true
                },

                enabled: {
                    type: Boolean,
                    required: true
                },

                limits: {
                    type: mongoose.Schema.Types.Mixed,
                    default: null
                }
            }
        ],

        // Internal Notes
        notes: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        }
    },
    {
        timestamps: true
    }
);


// Indexes
subscriptionSchema.index({
    schoolId: 1,
    createdAt: -1
});

subscriptionSchema.index({
    status: 1,
    endDate: 1
});

subscriptionSchema.index({
    nextRenewalDate: 1
});


// Model Export
module.exports =
    mongoose.models.Subscription ||
    mongoose.model("Subscription", subscriptionSchema);

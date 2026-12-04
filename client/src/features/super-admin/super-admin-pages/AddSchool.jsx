
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  School,
  Users,
  CreditCard,
  Globe,
  BarChart3,
  Settings,
  ChevronDown,
  ChevronRight,
  Search,
  Bell,
  Menu,
  X,
  Plus,
  Check,
  Copy,
  MapPin,
  UploadCloud,
  RefreshCw,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Info,
  AlertCircle,
  Pencil,
} from "lucide-react";

import {
  getActivePlans,
  validateSchoolStep,
  createSchool,
} from "../super-admin-services/schoolService";

// ==========================================
// CONSTANTS
// ==========================================

const BASE = "/super-admin";

const STEPS = [
  { key: "basic", label: "Basic Information" },
  { key: "contact", label: "Contact & Address" },
  { key: "plan", label: "Plan & Features" },
  { key: "domain", label: "Domain & Access" },
  { key: "review", label: "Review & Add" },
];

const BOARDS = [
  "CBSE",
  "ICSE",
  "State Board",
  "IB",
  "Cambridge",
  "Other",
];

const MEDIUMS = [
  "English",
  "Hindi",
  "English & Hindi",
  "Regional Language",
  "Other",
];

const SCHOOL_TYPES = [
  "Private",
  "Government",
  "Government Aided",
  "International",
  "Residential",
  "Other",
];

const CLASS_GROUPS = [
  {
    label: "Pre Primary",
    values: ["Nursery", "LKG", "UKG"],
  },
  {
    label: "Primary (1–5)",
    values: ["1", "2", "3", "4", "5"],
  },
  {
    label: "Middle (6–8)",
    values: ["6", "7", "8"],
  },
  {
    label: "Secondary (9–10)",
    values: ["9", "10"],
  },
  {
    label: "Senior Secondary (11–12)",
    values: ["11", "12"],
  },
];

const STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

const YEAR = new Date().getFullYear();

const SESSIONS = Array.from(
  { length: 5 },
  (_, index) => {
    const year = YEAR - 1 + index;
    return `${year}-${year + 1}`;
  }
);

const FEATURES = [
  "Students",
  "Teachers",
  "Attendance",
  "Homework",
  "Exams",
  "Reports",
  "Fees",
  "Transport",
  "Library",
  "Analytics",
  "Custom Domain",
];

const INITIAL_FORM = {
  basic: {
    name: "",
    schoolCode: "",
    board: "",
    medium: "",
    schoolType: "",
    establishedYear: "",
    classes: [],
    academicSession: "",
    logo: "",
  },

  contact: {
    phone: "",
    alternatePhone: "",
    email: "",
    contactPersonName: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  },

  plan: {
    planId: "",
    billingCycle: "Yearly",
    subscriptionType: "Paid",
    renewalDuration: 12,
  },

  domain: {
    subdomain: "",
    customDomain: "",
  },
};

// ==========================================
// STYLES
// ==========================================

const inputStyle =
  "w-full min-w-0 rounded-md border border-slate-300 " +
  "bg-white px-3 py-2.5 text-sm text-slate-800 " +
  "outline-none transition placeholder:text-slate-400 " +
  "focus:border-blue-500 focus:ring-2 focus:ring-blue-100 " +
  "disabled:cursor-not-allowed disabled:bg-slate-100";

const primaryButton =
  "inline-flex items-center justify-center gap-2 " +
  "rounded-md bg-blue-600 px-5 py-2.5 text-sm " +
  "font-medium text-white transition hover:bg-blue-700 " +
  "disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 " +
  "rounded-md border border-slate-300 bg-white " +
  "px-4 py-2.5 text-sm font-medium text-slate-700 " +
  "hover:bg-slate-50 disabled:cursor-not-allowed " +
  "disabled:opacity-50";

const formGrid =
  "grid grid-cols-1 gap-5 md:grid-cols-2";

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function formatCurrency(amount, currency = "INR") {
  if (amount === undefined || amount === null) {
    return "—";
  }

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}

function generateSubdomain(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63)
    .replace(/-+$/g, "");
}

function formatLimit(limit) {
  if (limit === null || limit === undefined) {
    return null;
  }

  if (typeof limit === "object") {
    return Object.entries(limit)
      .map(([key, value]) => {
        const formatted =
          typeof value === "object"
            ? JSON.stringify(value)
            : String(value);

        return `${key}: ${formatted}`;
      })
      .join(", ");
  }

  return String(limit);
}

function getErrors(error) {
  const status = error.response?.status;
  const response = error.response?.data;

  if (status === 401) {
    return [
      "Your session is unauthorized or has expired. Please log in again as Super Admin.",
    ];
  }

  if (status === 403) {
    return [
      "You do not have permission to perform this action.",
    ];
  }

  if (status === 413) {
    return [
      "Request size is too large. Please remove the logo and try again.",
    ];
  }

  if (Array.isArray(response?.errors)) {
    return response.errors.map((item) =>
      typeof item === "string"
        ? item
        : item.message ||
          item.msg ||
          "Invalid information."
    );
  }

  return [
    response?.message ||
      error.message ||
      "Something went wrong. Please try again.",
  ];
}

// ==========================================
// REUSABLE FORM COMPONENTS
// ==========================================

function FieldLabel({ label, required }) {
  return (
    <span className="mb-1.5 block text-[13px] font-medium text-slate-700">
      {label}

      {required && (
        <span className="ml-0.5 text-red-500">
          *
        </span>
      )}
    </span>
  );
}

function FormInput({
  label,
  required,
  action,
  hint,
  className = "",
  ...props
}) {
  return (
    <div className="min-w-0">
      <label className="block">
        <FieldLabel
          label={label}
          required={required}
        />

        <div className="flex items-center gap-2">
          <input
            {...props}
            aria-label={label}
            required={required}
            className={`${inputStyle} ${className}`}
          />

          {action}
        </div>
      </label>

      {hint && (
        <p className="mt-1.5 text-xs text-slate-500">
          {hint}
        </p>
      )}
    </div>
  );
}

function FormSelect({
  label,
  options = [],
  required,
  placeholder = "Select",
  ...props
}) {
  return (
    <label className="block min-w-0">
      <FieldLabel
        label={label}
        required={required}
      />

      <div className="relative">
        <select
          {...props}
          aria-label={label}
          required={required}
          className={`${inputStyle} appearance-none pr-9`}
        >
          <option value="">
            {placeholder}
          </option>

          {options.map((option) => {
            const value =
              typeof option === "string"
                ? option
                : option.value;

            const text =
              typeof option === "string"
                ? option
                : option.label;

            return (
              <option
                key={value}
                value={value}
              >
                {text}
              </option>
            );
          })}
        </select>

        <ChevronDown
          size={15}
          className="pointer-events-none absolute right-3 top-3 text-slate-400"
        />
      </div>
    </label>
  );
}

function FormTextarea({
  label,
  required,
  action,
  ...props
}) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <FieldLabel
          label={label}
          required={required}
        />

        {action}
      </div>

      <textarea
        {...props}
        aria-label={label}
        required={required}
        rows={3}
        className={`${inputStyle} resize-y`}
      />
    </div>
  );
}

function SectionHeading({
  title,
  description,
}) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-slate-900">
        {title}
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        {description}
      </p>
    </div>
  );
}

function InfoMessage({ children }) {
  return (
    <div className="flex items-start gap-3 rounded-md border border-blue-100 bg-blue-50 p-3">
      <Info
        size={17}
        className="mt-0.5 shrink-0 text-blue-600"
      />

      <div className="text-sm leading-5 text-blue-800">
        {children}
      </div>
    </div>
  );
}

function ErrorMessage({ errors = [] }) {
  if (!errors.length) return null;

  return (
    <div
      role="alert"
      className="mb-5 flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-4"
    >
      <AlertCircle
        size={18}
        className="shrink-0 text-red-600"
      />

      <div className="space-y-1 text-sm text-red-700">
        {errors.map((error, index) => (
          <p key={index}>{error}</p>
        ))}
      </div>
    </div>
  );
}

function LoadingState({
  text = "Loading...",
}) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3">
      <Loader2
        size={26}
        className="animate-spin text-blue-600"
      />

      <p className="text-sm text-slate-500">
        {text}
      </p>
    </div>
  );
}

function FormStepper({ currentStep }) {
  return (
    <div className="border-b border-slate-200 px-3 py-6 sm:px-8">
      <div className="flex items-start">
        {STEPS.map((step, index) => {
          const completed = index < currentStep;
          const active = index === currentStep;

          return (
            <React.Fragment key={step.key}>
              <div
                aria-current={
                  active ? "step" : undefined
                }
                className="flex min-w-0 flex-1 flex-col items-center text-center"
              >
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full border text-sm font-semibold sm:h-10 sm:w-10 ${
                    active || completed
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-300 bg-white text-slate-500"
                  }`}
                >
                  {completed ? (
                    <Check size={17} />
                  ) : (
                    index + 1
                  )}
                </div>

                <span
                  className={`mt-2 text-[9px] font-medium leading-4 sm:text-xs ${
                    active || completed
                      ? "text-blue-600"
                      : "text-slate-500"
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {index < STEPS.length - 1 && (
                <div
                  className={`mt-4 h-px flex-1 sm:mt-5 ${
                    completed
                      ? "bg-blue-600"
                      : "bg-slate-200"
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

function ReviewSection({
  title,
  icon: Icon,
  onEdit,
  children,
}) {
  return (
    <div className="min-w-0 rounded-lg border border-slate-200">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          {Icon && (
            <Icon
              size={17}
              className="text-blue-600"
            />
          )}

          <h3 className="text-sm font-semibold text-slate-800">
            {title}
          </h3>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
        >
          <Pencil size={12} />
          Edit
        </button>
      </div>

      <div className="space-y-3 p-4">
        {children}
      </div>
    </div>
  );
}

function ReviewItem({ label, value }) {
  return (
    <div className="grid grid-cols-[42%_1fr] gap-2 text-[13px]">
      <span className="text-slate-500">
        {label}
      </span>

      <span className="min-w-0 break-words font-medium text-slate-800">
        {value === null ||
        value === undefined ||
        value === ""
          ? "—"
          : value}
      </span>
    </div>
  );
}

// ==========================================
// MAIN ADD SCHOOL PAGE
// ==========================================

export default function AddSchool() {
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] =
    useState(0);

  const [form, setForm] =
    useState(INITIAL_FORM);

  const [plans, setPlans] = useState([]);

  const [plansLoading, setPlansLoading] =
    useState(false);

  const [plansError, setPlansError] =
    useState("");

  const [errors, setErrors] = useState([]);

  const [saving, setSaving] = useState(false);

  const [confirmed, setConfirmed] =
    useState(false);

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [schoolsOpen, setSchoolsOpen] =
    useState(true);

  const [copied, setCopied] = useState(false);

  const [logoName, setLogoName] = useState("");

  const [logoLoading, setLogoLoading] =
    useState(false);

  const [result, setResult] = useState(null);

  const [search, setSearch] = useState("");

  // ========================================
  // DERIVED DATA
  // ========================================

  const selectedPlan = plans.find(
    (plan) => plan._id === form.plan.planId
  );

  const selectedBilling =
    selectedPlan?.billingOptions?.find(
      (option) =>
        option.billingCycle ===
        form.plan.billingCycle
    );

  const enabledFeatures =
    selectedPlan?.features?.filter(
      (feature) => feature.enabled
    ) || [];

  const panelUrl = form.domain.subdomain
    ? `https://${form.domain.subdomain}.eduschoolhub.com`
    : "";

  const validSubdomain =
    form.domain.subdomain.length <= 63 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
      form.domain.subdomain
    );

  // ========================================
  // UPDATE FORM
  // ========================================

  const updateField = (
    section,
    field,
    value
  ) => {
    setForm((previous) => ({
      ...previous,

      [section]: {
        ...previous[section],
        [field]: value,
      },
    }));

    setConfirmed(false);
    setErrors([]);
  };

  const fieldProps = (section, field) => ({
    name: field,

    value: form[section][field],

    onChange: (event) =>
      updateField(
        section,
        field,
        event.target.value
      ),
  });

  // ========================================
  // LOAD ACTIVE PLANS
  // ========================================

  const loadPlans = async () => {
    setPlansLoading(true);
    setPlansError("");

    try {
      const data = await getActivePlans();

      setPlans(
        Array.isArray(data)
          ? data
          : data?.plans || []
      );
    } catch (error) {
      setPlansError(getErrors(error)[0]);
    } finally {
      setPlansLoading(false);
    }
  };

  // Plans are fetched only when the plan
  // step is opened.

  useEffect(() => {
    if (currentStep === 2) {
      loadPlans();
    }
  }, [currentStep]);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [currentStep]);

  // ========================================
  // GENERATE SCHOOL CODE
  // ========================================

  const generateSchoolCode = () => {
    const prefix =
      form.basic.name
        .replace(/[^a-zA-Z]/g, "")
        .slice(0, 4)
        .toUpperCase() || "SCH";

    const random = crypto.getRandomValues(
      new Uint32Array(1)
    )[0] % 1000000;

    const code =
      `${prefix}-${YEAR}-` +
      String(random).padStart(6, "0");

    updateField(
      "basic",
      "schoolCode",
      code
    );
  };

  // ========================================
  // CLASS SELECTION
  // ========================================

  const toggleClassGroup = (group) => {
    const selected = form.basic.classes;

    const allSelected = group.values.every(
      (value) => selected.includes(value)
    );

    const updated = allSelected
      ? selected.filter(
          (value) =>
            !group.values.includes(value)
        )
      : [
          ...new Set([
            ...selected,
            ...group.values,
          ]),
        ];

    updateField(
      "basic",
      "classes",
      updated
    );
  };

  // ========================================
  // LOGO PREVIEW
  // ========================================

  const handleLogo = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (
      !["image/png", "image/jpeg"].includes(
        file.type
      )
    ) {
      setErrors([
        "Please upload a PNG or JPG image.",
      ]);

      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrors([
        "School logo must be smaller than 2MB.",
      ]);

      return;
    }

    setLogoLoading(true);
    setErrors([]);

    const reader = new FileReader();

    reader.onload = () => {
      updateField(
        "basic",
        "logo",
        reader.result
      );

      setLogoName(file.name);
      setLogoLoading(false);
    };

    reader.onerror = () => {
      setErrors([
        "Unable to read the selected image.",
      ]);

      setLogoLoading(false);
    };

    reader.readAsDataURL(file);
  };

  // ========================================
  // GOOGLE MAPS
  // ========================================

  const openMap = () => {
    const address = [
      form.contact.address,
      form.contact.city,
      form.contact.state,
      form.contact.postalCode,
      form.contact.country,
    ]
      .filter(Boolean)
      .join(", ");

    window.open(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        address
      )}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // ========================================
  // COPY SCHOOL PANEL URL
  // ========================================

  const copyPanelUrl = async () => {
    if (!panelUrl) return;

    try {
      await navigator.clipboard.writeText(
        panelUrl
      );

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setErrors([
        "Unable to copy the school panel URL.",
      ]);
    }
  };

  // ========================================
  // FRONTEND VALIDATION
  // ========================================

  const validateCurrentStep = (step) => {
    const validationErrors = [];

    const mobilePattern = /^[6-9]\d{9}$/;

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (step === "basic") {
      const basic = form.basic;

      if (!basic.name.trim()) {
        validationErrors.push(
          "School name is required."
        );
      }

      if (!basic.schoolCode.trim()) {
        validationErrors.push(
          "School code is required."
        );
      }

      if (!basic.board) {
        validationErrors.push(
          "Please select a board."
        );
      }

      if (!basic.medium) {
        validationErrors.push(
          "Please select a medium."
        );
      }

      if (!basic.classes.length) {
        validationErrors.push(
          "Please select at least one class."
        );
      }

      if (!basic.academicSession) {
        validationErrors.push(
          "Please select an academic session."
        );
      }

      if (basic.establishedYear) {
        const year = Number(
          basic.establishedYear
        );

        if (
          !Number.isInteger(year) ||
          year < 1800 ||
          year > YEAR
        ) {
          validationErrors.push(
            "Enter a valid established year."
          );
        }
      }
    }

    if (step === "contact") {
      const contact = form.contact;

      if (
        !mobilePattern.test(
          contact.phone.trim()
        )
      ) {
        validationErrors.push(
          "Enter a valid 10-digit contact number."
        );
      }

      if (
        !emailPattern.test(
          contact.email.trim()
        )
      ) {
        validationErrors.push(
          "Enter a valid official email."
        );
      }

      if (
        contact.alternatePhone &&
        !mobilePattern.test(
          contact.alternatePhone.trim()
        )
      ) {
        validationErrors.push(
          "Enter a valid alternate number."
        );
      }

      if (!contact.contactPersonName.trim()) {
        validationErrors.push(
          "Contact person name is required."
        );
      }

      if (!contact.address.trim()) {
        validationErrors.push(
          "School address is required."
        );
      }

      if (!contact.city.trim()) {
        validationErrors.push(
          "City is required."
        );
      }

      if (!contact.state) {
        validationErrors.push(
          "Please select a state."
        );
      }

      if (
        !/^\d{6}$/.test(
          contact.postalCode.trim()
        )
      ) {
        validationErrors.push(
          "PIN code must contain 6 digits."
        );
      }

      if (!contact.country) {
        validationErrors.push(
          "Please select a country."
        );
      }
    }

    if (step === "plan") {
      if (!form.plan.planId) {
        validationErrors.push(
          "Please select a subscription plan."
        );
      }

      if (!selectedBilling) {
        validationErrors.push(
          "Selected billing cycle is not available for this plan."
        );
      }

      if (!form.plan.subscriptionType) {
        validationErrors.push(
          "Please select a subscription type."
        );
      }
    }

    if (step === "domain") {
      if (!validSubdomain) {
        validationErrors.push(
          "Enter a valid subdomain using lowercase letters, numbers and hyphens."
        );
      }

      if (form.domain.customDomain.trim()) {
        const domainPattern =
          /^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;

        if (
          !domainPattern.test(
            form.domain.customDomain.trim()
          )
        ) {
          validationErrors.push(
            "Enter a valid custom domain."
          );
        }

        if (
          !enabledFeatures.some(
            (feature) =>
              feature.name === "Custom Domain"
          )
        ) {
          validationErrors.push(
            "Your selected plan does not support custom domains."
          );
        }
      }
    }

    if (
      step === "review" &&
      !confirmed
    ) {
      validationErrors.push(
        "Please confirm the school details."
      );
    }

    return validationErrors;
  };

  // ========================================
  // PREPARE BACKEND PAYLOAD
  // ========================================

  const getPayload = (step) => {
    if (step === "basic") {
      const data = {
        name: form.basic.name.trim(),

        schoolCode: form.basic.schoolCode
          .trim()
          .toUpperCase(),

        board: form.basic.board,

        medium: form.basic.medium,

        schoolType: form.basic.schoolType,

        classes: form.basic.classes,

        academicSession:
          form.basic.academicSession,

        // IMPORTANT:
        // Do not send Base64 image.
        // Existing backend accepts only 10KB.
        logo: "",
      };

      if (form.basic.establishedYear) {
        data.establishedYear = Number(
          form.basic.establishedYear
        );
      }

      return data;
    }

    if (step === "contact") {
      return {
        phone: form.contact.phone.trim(),

        alternatePhone:
          form.contact.alternatePhone.trim(),

        email: form.contact.email
          .trim()
          .toLowerCase(),

        contactPersonName:
          form.contact.contactPersonName.trim(),

        address: form.contact.address.trim(),

        city: form.contact.city.trim(),

        state: form.contact.state,

        postalCode:
          form.contact.postalCode.trim(),

        country: form.contact.country,
      };
    }

    if (step === "plan") {
      return {
        planId: form.plan.planId,

        billingCycle:
          form.plan.billingCycle,

        subscriptionType:
          form.plan.subscriptionType,

        renewalDuration: 12,
      };
    }

    if (step === "domain") {
      return {
        subdomain: form.domain.subdomain
          .trim()
          .toLowerCase(),

        customDomain:
          form.domain.customDomain
            .trim()
            .toLowerCase(),
      };
    }

    return {
      confirmDetails: confirmed,
    };
  };

  // ========================================
  // API VALIDATION
  // ========================================

  const saveStep = async (step) => {
    const payload = getPayload(step);

    const payloadSize = new TextEncoder()
      .encode(JSON.stringify(payload))
      .length;

    if (payloadSize > 10000) {
      throw new Error(
        "The information entered is too large. Please shorten the details."
      );
    }

    const response = await validateSchoolStep(
      step,
      payload
    );

    if (
      response?.success === false ||
      response?.valid === false
    ) {
      const messages = response.errors;

      throw new Error(
        Array.isArray(messages)
          ? messages
              .map((item) =>
                typeof item === "string"
                  ? item
                  : item.message
              )
              .join(" ")
          : response.message ||
            "Validation failed."
      );
    }

    return response;
  };

  // ========================================
  // NEXT BUTTON - UPDATED
  // ========================================

  const handleNext = async (event) => {
    event.preventDefault();

    if (saving || logoLoading) return;

    setErrors([]);

    const step = STEPS[currentStep].key;

    const validationErrors =
      validateCurrentStep(step);

    if (validationErrors.length) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);

    try {
      // Final review and school creation

      if (step === "review") {
        const allSteps = [
          "basic",
          "contact",
          "plan",
          "domain",
        ];

        // Validate all details again.

        for (const key of allSteps) {
          const stepErrors =
            validateCurrentStep(key);

          if (stepErrors.length) {
            setCurrentStep(
              STEPS.findIndex(
                (item) => item.key === key
              )
            );

            setErrors(stepErrors);
            return;
          }
        }

        // Save the latest details in backend.

        for (const key of allSteps) {
          await saveStep(key);
        }

        await saveStep("review");

        // Existing backend API.
        // No admin credentials are sent.

        const response =
          await createSchool();

        if (response?.success === false) {
          throw new Error(
            response.message ||
              "Unable to create school."
          );
        }

        setResult(response);
        return;
      }

      // Save and validate current step.

      await saveStep(step);

      // Generate default subdomain after
      // Basic Information is saved.

      if (
        step === "basic" &&
        !form.domain.subdomain
      ) {
        updateField(
          "domain",
          "subdomain",
          generateSubdomain(
            form.basic.name
          )
        );
      }

      // Move to next step only after
      // successful API validation.

      setCurrentStep((previous) =>
        Math.min(
          previous + 1,
          STEPS.length - 1
        )
      );
    } catch (error) {
      console.error(
        "School step validation failed:",
        error.response?.status,
        error.response?.data?.message ||
          error.message
      );

      setErrors(getErrors(error));
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // BACK AND CANCEL
  // ========================================

  const handleBack = () => {
    setErrors([]);
    setConfirmed(false);

    setCurrentStep((previous) =>
      Math.max(previous - 1, 0)
    );
  };

  const handleCancel = () => {
    const shouldCancel = window.confirm(
      "Cancel school setup? Unsaved form details will be lost."
    );

    if (shouldCancel) {
      navigate(`${BASE}/dashboard`);
    }
  };

  const handleEdit = (index) => {
    setConfirmed(false);
    setErrors([]);
    setCurrentStep(index);
  };

  const goTo = (path) => {
    setSidebarOpen(false);
    navigate(path);
  };

  // ========================================
  // SIDEBAR
  // ========================================

  const navItems = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      path: "/dashboard",
    },
    {
      label: "School Admins",
      icon: Users,
      path: null,
    },
    {
      label: "Subscriptions",
      icon: CreditCard,
      path: "/subscriptions",
    },
    {
      label: "Domain Management",
      icon: Globe,
      path: "/domains",
    },
    {
      label: "Reports",
      icon: BarChart3,
      path: "/analytics",
    },
    {
      label: "Settings",
      icon: Settings,
      path: "/settings",
    },
  ];

  const renderNavItem = (item) => {
    const Icon = item.icon;

    return (
      <button
        key={item.label}
        type="button"
        disabled={!item.path}
        title={
          !item.path
            ? "Module route not configured"
            : item.label
        }
        onClick={() =>
          item.path &&
          goTo(`${BASE}${item.path}`)
        }
        className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-[13px] font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Icon size={18} />
        {item.label}
      </button>
    );
  };

  const renderSidebar = () => (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-[220px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
        sidebarOpen
          ? "translate-x-0"
          : "-translate-x-full"
      }`}
    >
      <div className="flex h-[68px] items-center gap-3 border-b border-slate-100 px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
          <GraduationCap size={23} />
        </div>

        <div>
          <p className="text-[15px] font-bold text-slate-900">
            EduSchoolHub
          </p>

          <p className="text-[11px] text-slate-500">
            Super Admin
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setSidebarOpen(false)
          }
          className="ml-auto lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {renderNavItem(navItems[0])}

        <button
          type="button"
          onClick={() =>
            setSchoolsOpen(!schoolsOpen)
          }
          className="flex w-full items-center gap-3 rounded-md bg-blue-50 px-3 py-2.5 text-[13px] font-medium text-blue-600"
        >
          <School size={18} />

          Schools

          <ChevronDown
            size={15}
            className={`ml-auto transition ${
              schoolsOpen
                ? ""
                : "-rotate-90"
            }`}
          />
        </button>

        {schoolsOpen && (
          <div className="ml-5 space-y-1 border-l border-slate-200 pl-3">
            <button
              type="button"
              onClick={() =>
                goTo(`${BASE}/schools`)
              }
              className="w-full rounded-md px-3 py-2 text-left text-[13px] text-slate-600 hover:bg-slate-50"
            >
              All Schools
            </button>

            <button
              type="button"
              aria-current="page"
              onClick={() =>
                setSidebarOpen(false)
              }
              className="flex w-full items-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-left text-[13px] font-medium text-white"
            >
              <Plus size={15} />
              Add School
            </button>
          </div>
        )}

        {navItems
          .slice(1)
          .map(renderNavItem)}
      </nav>

      <div className="border-t border-slate-100 p-4 text-xs text-slate-400">
        EduSchoolHub Admin Portal
      </div>
    </aside>
  );

  // ========================================
  // STEP 1: BASIC INFORMATION
  // ========================================

  const renderBasic = () => (
    <>
      <SectionHeading
        title="Basic Information"
        description="Enter the basic details of the school."
      />

      <div className={formGrid}>
        <FormInput
          label="School Name"
          required
          placeholder="Enter school name"
          {...fieldProps("basic", "name")}
        />

        <FormInput
          label="School Code"
          required
          placeholder="Enter school code"
          {...fieldProps(
            "basic",
            "schoolCode"
          )}
          action={
            <button
              type="button"
              onClick={generateSchoolCode}
              className="shrink-0 rounded-md border border-blue-200 px-3 py-2.5 text-xs font-medium text-blue-600 hover:bg-blue-50"
            >
              Generate Code
            </button>
          }
        />

        <FormSelect
          label="Board"
          required
          options={BOARDS}
          placeholder="Select board"
          {...fieldProps("basic", "board")}
        />

        <FormSelect
          label="Medium"
          required
          options={MEDIUMS}
          placeholder="Select medium"
          {...fieldProps("basic", "medium")}
        />

        <FormSelect
          label="School Type"
          options={SCHOOL_TYPES}
          placeholder="Select school type"
          {...fieldProps(
            "basic",
            "schoolType"
          )}
        />

        <FormInput
          label="Established Year"
          type="number"
          min={1800}
          max={YEAR}
          placeholder="e.g. 2005"
          {...fieldProps(
            "basic",
            "establishedYear"
          )}
        />

        <div className="md:col-span-2">
          <FieldLabel
            label="Classes"
            required
          />

          <div className="flex flex-wrap gap-x-5 gap-y-3 rounded-md border border-slate-200 p-4">
            {CLASS_GROUPS.map((group) => (
              <label
                key={group.label}
                className="flex cursor-pointer items-center gap-2 text-[13px] text-slate-700"
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-blue-600"
                  checked={group.values.every(
                    (value) =>
                      form.basic.classes.includes(
                        value
                      )
                  )}
                  onChange={() =>
                    toggleClassGroup(group)
                  }
                />

                {group.label}
              </label>
            ))}
          </div>
        </div>

        <div>
          <FieldLabel label="School Logo" />

          <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center transition hover:border-blue-400">
            {form.basic.logo ? (
              <img
                src={form.basic.logo}
                alt="School logo preview"
                className="h-16 w-16 rounded-md object-contain"
              />
            ) : (
              <UploadCloud
                size={26}
                className="text-blue-500"
              />
            )}

            <span className="text-xs font-medium text-blue-600">
              {logoLoading
                ? "Reading image..."
                : logoName ||
                  "Click to upload school logo"}
            </span>

            <span className="text-[11px] text-slate-500">
              PNG, JPG (Max 2MB)
            </span>

            <input
              type="file"
              accept="image/png,image/jpeg"
              className="sr-only"
              onChange={handleLogo}
            />
          </label>

          {form.basic.logo && (
            <button
              type="button"
              onClick={() => {
                updateField(
                  "basic",
                  "logo",
                  ""
                );

                setLogoName("");
              }}
              className="mt-2 text-xs text-red-600"
            >
              Remove logo
            </button>
          )}

          <p className="mt-2 text-xs text-slate-500">
            Logo preview only. Permanent upload
            is not available in the current API.
          </p>
        </div>

        <FormSelect
          label="Academic Session"
          required
          options={SESSIONS}
          placeholder="Select academic session"
          {...fieldProps(
            "basic",
            "academicSession"
          )}
        />
      </div>
    </>
  );

  // ========================================
  // STEP 2: CONTACT & ADDRESS
  // ========================================

  const renderContact = () => (
    <>
      <SectionHeading
        title="Contact & Address"
        description="Provide the school's contact and location details."
      />

      <div className={formGrid}>
        <FormInput
          label="Contact Number"
          required
          type="tel"
          maxLength={10}
          placeholder="Enter contact number"
          value={form.contact.phone}
          onChange={(event) =>
            updateField(
              "contact",
              "phone",
              event.target.value
                .replace(/\D/g, "")
                .slice(0, 10)
            )
          }
        />

        <FormInput
          label="Official Email"
          required
          type="email"
          placeholder="school@example.com"
          {...fieldProps(
            "contact",
            "email"
          )}
        />

        <FormInput
          label="Alternate Number"
          type="tel"
          maxLength={10}
          placeholder="Enter alternate number"
          value={form.contact.alternatePhone}
          onChange={(event) =>
            updateField(
              "contact",
              "alternatePhone",
              event.target.value
                .replace(/\D/g, "")
                .slice(0, 10)
            )
          }
        />

        <FormInput
          label="Contact Person Name"
          required
          placeholder="Enter contact person name"
          {...fieldProps(
            "contact",
            "contactPersonName"
          )}
        />

        <div className="md:col-span-2">
          <FormTextarea
            label="Address"
            required
            placeholder="Enter complete school address"
            {...fieldProps(
              "contact",
              "address"
            )}
            action={
              <button
                type="button"
                onClick={openMap}
                className="mb-2 flex items-center gap-1 text-xs font-medium text-blue-600"
              >
                <MapPin size={14} />
                Use Map
              </button>
            }
          />
        </div>

        <FormInput
          label="City"
          required
          placeholder="Enter city"
          {...fieldProps("contact", "city")}
        />

        <FormSelect
          label="State"
          required
          options={STATES}
          placeholder="Select state"
          {...fieldProps("contact", "state")}
        />

        <FormInput
          label="PIN Code"
          required
          inputMode="numeric"
          maxLength={6}
          placeholder="Enter PIN code"
          value={form.contact.postalCode}
          onChange={(event) =>
            updateField(
              "contact",
              "postalCode",
              event.target.value
                .replace(/\D/g, "")
                .slice(0, 6)
            )
          }
        />

        <FormSelect
          label="Country"
          required
          options={["India"]}
          {...fieldProps(
            "contact",
            "country"
          )}
        />
      </div>
    </>
  );

  // ========================================
  // STEP 3: PLAN & FEATURES
  // ========================================

  const renderPlans = () => (
    <>
      <SectionHeading
        title="Plan & Features"
        description="Choose the subscription plan that suits the school."
      />

      <div className={`${formGrid} mb-6`}>
        <FormSelect
          label="Billing Cycle"
          options={["Monthly", "Yearly"]}
          required
          {...fieldProps(
            "plan",
            "billingCycle"
          )}
        />

        <FormSelect
          label="Subscription Type"
          required
          options={[
            {
              value: "Paid",
              label: "Paid Subscription",
            },
            {
              value: "Trial",
              label: "Trial Subscription",
            },
          ]}
          {...fieldProps(
            "plan",
            "subscriptionType"
          )}
        />
      </div>

      {plansLoading ? (
        <LoadingState text="Loading subscription plans..." />
      ) : plansError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-5">
          <div className="mb-3 flex items-start gap-2">
            <AlertCircle
              size={18}
              className="shrink-0 text-red-600"
            />

            <p className="text-sm text-red-700">
              {plansError}
            </p>
          </div>

          <button
            type="button"
            onClick={loadPlans}
            className={secondaryButton}
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      ) : !plans.length ? (
        <InfoMessage>
          No active subscription plans are
          available. Please contact the platform
          administrator.
        </InfoMessage>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            {plans.map((plan) => {
              const active =
                form.plan.planId === plan._id;

              const billing =
                plan.billingOptions?.find(
                  (option) =>
                    option.billingCycle ===
                    form.plan.billingCycle
                );

              const features =
                plan.features?.filter(
                  (feature) =>
                    feature.enabled
                ) || [];

              return (
                <button
                  key={plan._id}
                  type="button"
                  disabled={!billing}
                  aria-pressed={active}
                  onClick={() =>
                    updateField(
                      "plan",
                      "planId",
                      plan._id
                    )
                  }
                  className={`relative flex flex-col rounded-lg border p-5 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    active
                      ? "border-blue-600 bg-blue-50/40 ring-1 ring-blue-600"
                      : "border-slate-200 hover:border-blue-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900">
                      {plan.name}
                    </h3>

                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                        active
                          ? "border-blue-600 bg-blue-600"
                          : "border-slate-300"
                      }`}
                    >
                      {active && (
                        <Check
                          size={11}
                          className="text-white"
                        />
                      )}
                    </span>
                  </div>

                  <div className="my-4">
                    <span className="text-2xl font-bold text-slate-900">
                      {formatCurrency(
                        billing?.price,
                        billing?.currency
                      )}
                    </span>

                    <span className="text-xs text-slate-500">
                      {billing
                        ? form.plan
                            .billingCycle ===
                          "Yearly"
                          ? "/year"
                          : "/month"
                        : ""}
                    </span>
                  </div>

                  <p className="mb-4 text-xs leading-5 text-slate-500">
                    {plan.description}
                  </p>

                  {!billing && (
                    <p className="mb-3 text-xs text-red-500">
                      Billing option unavailable
                    </p>
                  )}

                  <div className="flex-1 space-y-2.5">
                    {features.map(
                      (feature) => (
                        <div
                          key={feature.name}
                          className="flex items-start gap-2 text-xs text-slate-600"
                        >
                          <Check
                            size={14}
                            className="shrink-0 text-emerald-600"
                          />

                          <span>
                            {feature.name}

                            {formatLimit(
                              feature.limits
                            ) !== null &&
                              ` (${formatLimit(
                                feature.limits
                              )})`}
                          </span>
                        </div>
                      )
                    )}
                  </div>

                  <div
                    className={`mt-5 rounded-md border py-2 text-center text-xs font-medium ${
                      active
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-300 text-slate-700"
                    }`}
                  >
                    {active
                      ? "Selected Plan"
                      : "Select Plan"}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-7">
            <h3 className="mb-3 text-sm font-semibold text-slate-800">
              Feature Comparison
            </h3>

            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[480px] text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700">
                      Features
                    </th>

                    {plans.map((plan) => (
                      <th
                        key={plan._id}
                        className="px-4 py-3 text-center text-xs font-semibold text-slate-700"
                      >
                        {plan.name}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {FEATURES.map((name) => (
                    <tr
                      key={name}
                      className="border-t border-slate-100"
                    >
                      <td className="px-4 py-2.5 text-xs text-slate-600">
                        {name}
                      </td>

                      {plans.map((plan) => {
                        const feature =
                          plan.features?.find(
                            (item) =>
                              item.name === name
                          );

                        return (
                          <td
                            key={plan._id}
                            className="px-4 py-2.5 text-center text-xs"
                          >
                            {feature?.enabled ? (
                              formatLimit(
                                feature.limits
                              ) ?? (
                                <Check
                                  size={16}
                                  className="mx-auto text-emerald-600"
                                />
                              )
                            ) : (
                              <X
                                size={14}
                                className="mx-auto text-slate-300"
                              />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  );

  // ========================================
  // STEP 4: DOMAIN & ACCESS
  // ========================================

  const renderDomain = () => (
    <>
      <SectionHeading
        title="Domain & Access"
        description="Configure the school domain and administrator access."
      />

      <h3 className="mb-4 text-sm font-semibold text-slate-800">
        Domain Setup
      </h3>

      <div className={formGrid}>
        <div>
          <FieldLabel
            label="Subdomain"
            required
          />

          <div className="flex overflow-hidden rounded-md border border-slate-300 focus-within:border-blue-500">
            <input
              required
              aria-label="Subdomain"
              maxLength={63}
              value={form.domain.subdomain}
              onChange={(event) =>
                updateField(
                  "domain",
                  "subdomain",
                  event.target.value
                    .toLowerCase()
                    .replace(/\s/g, "-")
                )
              }
              placeholder="school-name"
              className="min-w-0 flex-1 px-3 py-2.5 text-sm outline-none"
            />

            <span className="flex items-center border-l border-slate-200 bg-slate-50 px-3 text-xs text-slate-500">
              .eduschoolhub.com
            </span>
          </div>

          {form.domain.subdomain && (
            <p
              className={`mt-1.5 text-xs ${
                validSubdomain
                  ? "text-slate-500"
                  : "text-red-600"
              }`}
            >
              {validSubdomain
                ? "Valid format. Availability will be verified during school creation."
                : "Use lowercase letters, numbers and hyphens."}
            </p>
          )}
        </div>

        <FormInput
          label="Custom Domain (Optional)"
          placeholder="www.yourschool.com"
          {...fieldProps(
            "domain",
            "customDomain"
          )}
        />

        <div className="md:col-span-2">
          <FormInput
            label="School Panel URL"
            value={panelUrl}
            readOnly
            className="bg-slate-50"
            action={
              <button
                type="button"
                disabled={!panelUrl}
                onClick={copyPanelUrl}
                className={secondaryButton}
              >
                {copied ? (
                  <Check size={15} />
                ) : (
                  <Copy size={15} />
                )}

                {copied
                  ? "Copied"
                  : "Copy"}
              </button>
            }
          />
        </div>
      </div>

      <div className="my-7 border-t border-slate-200" />

      <h3 className="mb-4 text-sm font-semibold text-slate-800">
        School Admin Access
      </h3>

      <div className="mb-5">
        <InfoMessage>
          School Admin access is configured
          separately through the existing
          invitation process after school
          creation.
        </InfoMessage>
      </div>

      {/* Figma fields are preserved.
          They are disabled because the
          existing school creation API
          does not accept admin credentials. */}

      <div className={formGrid}>
        <FormInput
          label="Admin Name"
          required
          disabled
          placeholder="Enter admin name"
          value=""
        />

        <FormInput
          label="Admin Email"
          type="email"
          required
          disabled
          placeholder="admin@school.com"
          value=""
        />

        <div>
          <FieldLabel
            label="Mobile Number"
            required
          />

          <div className="flex gap-2">
            <select
              disabled
              aria-label="Country code"
              className={`${inputStyle} max-w-[75px]`}
              defaultValue="+91"
            >
              <option value="+91">
                +91
              </option>
            </select>

            <input
              disabled
              aria-label="Admin mobile number"
              type="tel"
              placeholder="Enter mobile number"
              className={inputStyle}
            />
          </div>
        </div>

        <FormInput
          label="Username"
          required
          disabled
          placeholder="Enter username"
          value=""
        />

        <FormInput
          label="Temporary Password"
          required
          disabled
          type="password"
          placeholder="Enter temporary password"
          value=""
        />

        <FormInput
          label="Confirm Password"
          required
          disabled
          type="password"
          placeholder="Confirm password"
          value=""
        />
      </div>

      <label className="mt-5 flex items-center gap-2 text-sm text-slate-400">
        <input
          type="checkbox"
          disabled
          className="h-4 w-4"
        />

        Send credentials on email
      </label>
    </>
  );

  // ========================================
  // STEP 5: REVIEW & ADD
  // ========================================

  const renderReview = () => (
    <>
      <SectionHeading
        title="Review & Add"
        description="Review the school details before creating the school."
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ReviewSection
          title="Basic Information"
          icon={School}
          onEdit={() => handleEdit(0)}
        >
          <ReviewItem
            label="School Name"
            value={form.basic.name}
          />

          <ReviewItem
            label="School Code"
            value={form.basic.schoolCode}
          />

          <ReviewItem
            label="Board"
            value={form.basic.board}
          />

          <ReviewItem
            label="Medium"
            value={form.basic.medium}
          />

          <ReviewItem
            label="School Type"
            value={form.basic.schoolType}
          />

          <ReviewItem
            label="Classes"
            value={CLASS_GROUPS.filter(
              (group) =>
                group.values.every(
                  (value) =>
                    form.basic.classes.includes(
                      value
                    )
                )
            )
              .map((group) => group.label)
              .join(", ")}
          />

          <ReviewItem
            label="Academic Session"
            value={
              form.basic.academicSession
            }
          />

          <ReviewItem
            label="School Logo"
            value={
              form.basic.logo ? (
                <div>
                  <img
                    src={form.basic.logo}
                    alt="School logo preview"
                    className="h-10 w-10 object-contain"
                  />

                  <p className="mt-1 text-xs text-slate-500">
                    Preview only
                  </p>
                </div>
              ) : (
                "Not uploaded"
              )
            }
          />
        </ReviewSection>

        <ReviewSection
          title="Contact & Address"
          icon={MapPin}
          onEdit={() => handleEdit(1)}
        >
          <ReviewItem
            label="Contact Person"
            value={
              form.contact.contactPersonName
            }
          />

          <ReviewItem
            label="Email"
            value={form.contact.email}
          />

          <ReviewItem
            label="Phone"
            value={form.contact.phone}
          />

          <ReviewItem
            label="Alternate Phone"
            value={
              form.contact.alternatePhone
            }
          />

          <ReviewItem
            label="Address"
            value={[
              form.contact.address,
              form.contact.city,
              form.contact.state,
              form.contact.postalCode,
              form.contact.country,
            ]
              .filter(Boolean)
              .join(", ")}
          />
        </ReviewSection>

        <ReviewSection
          title="Plan & Features"
          icon={CreditCard}
          onEdit={() => handleEdit(2)}
        >
          <ReviewItem
            label="Plan"
            value={selectedPlan?.name}
          />

          <ReviewItem
            label="Selected Features"
            value={enabledFeatures
              .map((feature) => feature.name)
              .join(", ")}
          />

          <ReviewItem
            label="No. of Users"
            value="Not specified in plan"
          />

          <ReviewItem
            label="Storage Limit"
            value="Not specified in plan"
          />

          <ReviewItem
            label="Plan Duration"
            value={`${form.plan.renewalDuration} months`}
          />

          <ReviewItem
            label="Billing Cycle"
            value={form.plan.billingCycle}
          />

          <ReviewItem
            label="Plan Price"
            value={formatCurrency(
              selectedBilling?.price,
              selectedBilling?.currency
            )}
          />
        </ReviewSection>

        <ReviewSection
          title="Domain & Access"
          icon={Globe}
          onEdit={() => handleEdit(3)}
        >
          <ReviewItem
            label="School Domain"
            value={
              form.domain.customDomain ||
              panelUrl
            }
          />

          <ReviewItem
            label="Admin Access"
            value="Pending invitation"
          />

          <ReviewItem
            label="School Admin"
            value="Not assigned"
          />

          <ReviewItem
            label="Additional Admins"
            value="None"
          />
        </ReviewSection>
      </div>

      <div className="mt-6">
        <InfoMessage>
          The school will be created with the
          selected subscription plan. School
          Admin access can be configured
          separately using the invitation
          process.

          {form.basic.logo && (
            <p className="mt-2">
              The selected logo is a local
              preview and will not be saved.
            </p>
          )}
        </InfoMessage>
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(event) => {
            setConfirmed(
              event.target.checked
            );

            setErrors([]);
          }}
          className="mt-0.5 h-4 w-4 accent-blue-600"
        />

        I confirm that the above details are
        correct.
      </label>
    </>
  );

  // ========================================
  // RENDER CURRENT STEP
  // ========================================

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return renderBasic();

      case 1:
        return renderContact();

      case 2:
        return renderPlans();

      case 3:
        return renderDomain();

      case 4:
        return renderReview();

      default:
        return null;
    }
  };

  // ========================================
  // SUCCESS SCREEN
  // ========================================

  const renderSuccess = () => (
    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center sm:p-14">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle2 size={35} />
      </div>

      <h2 className="text-xl font-semibold text-slate-900">
        School created successfully!
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        {result?.data?.name ||
          form.basic.name}{" "}
        has been added to the platform.
      </p>

      <div className="mx-auto mt-6 max-w-md rounded-lg border border-slate-200 bg-slate-50 p-4 text-left">
        <div className="space-y-3">
          <ReviewItem
            label="School Name"
            value={
              result?.data?.name ||
              form.basic.name
            }
          />

          <ReviewItem
            label="School Code"
            value={
              result?.data?.schoolCode ||
              form.basic.schoolCode
            }
          />

          <ReviewItem
            label="Subscription"
            value={selectedPlan?.name}
          />

          <ReviewItem
            label="School Panel"
            value={
              result?.data?.schoolPanelUrl ||
              panelUrl
            }
          />

          <ReviewItem
            label="Admin Access"
            value="Pending invitation"
          />
        </div>
      </div>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() =>
            navigate(`${BASE}/schools`)
          }
          className={primaryButton}
        >
          View All Schools
        </button>

        <button
          type="button"
          onClick={() => {
            setForm(INITIAL_FORM);
            setResult(null);
            setLogoName("");
            setConfirmed(false);
            setErrors([]);
            setCurrentStep(0);
          }}
          className={secondaryButton}
        >
          <Plus size={16} />

          Add Another School
        </button>
      </div>
    </div>
  );

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-800">
      {/* Mobile sidebar overlay */}

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() =>
            setSidebarOpen(false)
          }
        />
      )}

      {/* Sidebar */}

      {renderSidebar()}

      {/* Main content */}

      <div className="min-w-0 lg:ml-[220px]">
        {/* Header */}

        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setSidebarOpen(true)
              }
              className="lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>

            <form
              onSubmit={(event) => {
                event.preventDefault();

                navigate(
                  `${BASE}/schools?search=${encodeURIComponent(
                    search
                  )}`
                );
              }}
              className="hidden items-center gap-2 rounded-md border border-slate-200 px-3 py-2 sm:flex"
            >
              <Search
                size={16}
                className="text-slate-400"
              />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
                placeholder="Search schools..."
                aria-label="Search schools"
                className="w-40 text-sm outline-none xl:w-60"
              />
            </form>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() =>
                navigate(
                  `${BASE}/notifications`
                )
              }
              aria-label="Notifications"
              className="text-slate-500 hover:text-blue-600"
            >
              <Bell size={20} />
            </button>

            <div className="h-8 w-px bg-slate-200" />

            <button
              type="button"
              onClick={() =>
                navigate(`${BASE}/settings`)
              }
              className="flex items-center gap-2"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">
                SA
              </span>

              <span className="hidden text-left sm:block">
                <span className="block text-xs font-semibold">
                  Super Admin
                </span>

                <span className="block text-[10px] text-slate-500">
                  Administrator
                </span>
              </span>

              <ChevronDown size={14} />
            </button>
          </div>
        </header>

        {/* Page content */}

        <main className="mx-auto max-w-[1400px] p-4 sm:p-6 lg:p-8">
          {/* Breadcrumb */}

          <div className="mb-5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <button
              type="button"
              onClick={() =>
                navigate(
                  `${BASE}/dashboard`
                )
              }
              className="hover:text-blue-600"
            >
              Dashboard
            </button>

            <ChevronRight size={13} />

            <button
              type="button"
              onClick={() =>
                navigate(`${BASE}/schools`)
              }
              className="hover:text-blue-600"
            >
              Schools
            </button>

            <ChevronRight size={13} />

            <span className="font-medium text-blue-600">
              Add School
            </span>
          </div>

          {/* Page heading */}

          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Add New School
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Set up a new school on your
              platform.
            </p>
          </div>

          {/* Success or multi-step form */}

          {result ? (
            renderSuccess()
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <FormStepper
                currentStep={currentStep}
              />

              <form
                onSubmit={handleNext}
                noValidate
              >
                <div className="p-4 sm:p-7 lg:p-8">
                  <ErrorMessage
                    errors={errors}
                  />

                  <fieldset
                    disabled={saving}
                    className="min-w-0"
                  >
                    {renderStep()}
                  </fieldset>
                </div>

                {/* Footer buttons */}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-4 sm:px-8">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleCancel}
                    className={
                      secondaryButton
                    }
                  >
                    Cancel
                  </button>

                  <div className="flex items-center gap-2">
                    {currentStep > 0 && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={handleBack}
                        className={
                          secondaryButton
                        }
                      >
                        <ArrowLeft
                          size={15}
                        />

                        Back
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={
                        saving ||
                        logoLoading ||
                        (
                          currentStep === 2 &&
                          plansLoading
                        )
                      }
                      className={
                        primaryButton
                      }
                    >
                      {saving && (
                        <Loader2
                          size={16}
                          className="animate-spin"
                        />
                      )}

                      {saving
                        ? "Please wait..."
                        : currentStep === 4
                        ? "Create School"
                        : "Next"}

                      {!saving &&
                        currentStep !== 4 && (
                          <ArrowRight
                            size={15}
                          />
                        )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

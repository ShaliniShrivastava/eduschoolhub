
import React, { useState } from "react";

import {
  Check,
  ChevronDown,
  AlertCircle,
  Info,
  Loader2,
  Eye,
  EyeOff,
  Pencil,
} from "lucide-react";

export const inputStyle =
  "w-full min-w-0 rounded-md border border-slate-300 " +
  "bg-white px-3 py-2.5 text-sm text-slate-800 " +
  "outline-none transition placeholder:text-slate-400 " +
  "focus:border-blue-500 focus:ring-2 focus:ring-blue-100 " +
  "disabled:bg-slate-50";

export function FieldLabel({ label, required }) {
  return (
    <span className="mb-1.5 block text-[13px] font-medium text-slate-700">
      {label}
      {required && (
        <span className="ml-0.5 text-red-500">*</span>
      )}
    </span>
  );
}

export function FormInput({
  label,
  required,
  hint,
  action,
  className = "",
  ...props
}) {
  return (
    <label className="block min-w-0">
      <FieldLabel label={label} required={required} />

      <div className="flex items-center gap-2">
        <input
          {...props}
          required={required}
          className={`${inputStyle} ${className}`}
        />
        {action}
      </div>

      {hint && (
        <span className="mt-1 block text-xs text-slate-500">
          {hint}
        </span>
      )}
    </label>
  );
}

export function FormSelect({
  label,
  options = [],
  required,
  placeholder = "Select",
  ...props
}) {
  return (
    <label className="block min-w-0">
      <FieldLabel label={label} required={required} />

      <div className="relative">
        <select
          {...props}
          required={required}
          className={`${inputStyle} appearance-none pr-9`}
        >
          <option value="">{placeholder}</option>

          {options.map((option) => {
            const value =
              typeof option === "string"
                ? option
                : option.value;

            return (
              <option key={value} value={value}>
                {typeof option === "string"
                  ? option
                  : option.label}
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

export function FormTextarea({
  label,
  required,
  action,
  ...props
}) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <FieldLabel label={label} required={required} />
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

export function PasswordInput({
  label,
  required,
  ...props
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="block min-w-0">
      <FieldLabel label={label} required={required} />

      <div className="relative">
        <input
          {...props}
          required={required}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          className={`${inputStyle} pr-10`}
        />

        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible(!visible)}
          className="absolute right-3 top-3 text-slate-400 hover:text-slate-700"
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </label>
  );
}

export function FormStepper({ steps, currentStep }) {
  return (
    <div className="border-b border-slate-200 px-3 py-6 sm:px-8">
      <div className="flex items-start">
        {steps.map((step, index) => {
          const completed = index < currentStep;
          const active = index === currentStep;

          return (
            <React.Fragment key={step.key}>
              <div
                aria-current={active ? "step" : undefined}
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

              {index < steps.length - 1 && (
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

export function SectionHeading({ title, description }) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-slate-900">
        {title}
      </h2>

      {description && (
        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      )}
    </div>
  );
}

export function InfoMessage({ children }) {
  return (
    <div className="flex items-start gap-2 rounded-md border border-blue-100 bg-blue-50 p-3">
      <Info size={17} className="mt-0.5 shrink-0 text-blue-600" />

      <div className="text-sm leading-5 text-blue-800">
        {children}
      </div>
    </div>
  );
}

export function ErrorMessage({ errors = [] }) {
  if (!errors.length) return null;

  return (
    <div
      role="alert"
      className="mb-5 flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-3"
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

export function LoadingState({ text = "Loading..." }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3">
      <Loader2 size={26} className="animate-spin text-blue-600" />
      <p className="text-sm text-slate-500">{text}</p>
    </div>
  );
}

export function ReviewSection({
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
            <Icon size={17} className="text-blue-600" />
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

      <div className="space-y-3 p-4">{children}</div>
    </div>
  );
}

export function ReviewItem({ label, value }) {
  return (
    <div className="grid grid-cols-[42%_1fr] gap-2 text-[13px]">
      <span className="text-slate-500">{label}</span>

      <span className="min-w-0 break-words font-medium text-slate-800">
        {value ?? "Not provided"}
      </span>
    </div>
  );
}

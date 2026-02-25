import React from "react";

interface FormFieldProps {
  name: string;
  label: string;
  required?: boolean;
  error?: string | undefined;
  className?: string;
  children: React.ReactNode;
}

export function FormField({ name, label, required, error, className, children }: FormFieldProps) {
  return (
    <div className={className ?? "field col-12 md:col-6"}>
      <label htmlFor={name} className={required ? "required" : ""} aria-required={required}>
        <span>
          {label}
          {required && <span className="p-error ml-1">*</span>}
        </span>
      </label>
      {children}
      {error && <small className="p-error">{error}</small>}
    </div>
  );
}

export default FormField;

import React from "react";
import { Controller, FieldError, Control, FieldValues, Path } from "react-hook-form";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { RadioButton } from "primereact/radiobutton";
import { useAppSelector } from "@/app/hook";
import { useTranslation } from "react-i18next";

interface BaseFieldProps<T extends FieldValues> {
  label: string;
  name: Path<T>;
  control: Control<T>;
  error?: FieldError;
  required?: boolean;
  colSize?: "col-12" | "col-6" | "col-4" | "col-3";
  disabled?: boolean;
}

interface FormInputTextProps<T extends FieldValues> extends BaseFieldProps<T> {
  placeholder?: string;
  type?: "text" | "email" | "tel" | "password";
  defaultValue?: string;
}

interface FormDropdownProps<T extends FieldValues> extends BaseFieldProps<T> {
  options: Array<{ name: string; code: string; value?: any }>;
  placeholder?: string;
  defaultValue?: string;
  showClear?: boolean;
}

interface FormCalendarProps<T extends FieldValues> extends BaseFieldProps<T> {
  showTime?: boolean;
  minDate?: Date;
  maxDate?: Date;
  dateFormat?: string;
  placeholder?: string;
}

interface FormTextareaProps<T extends FieldValues> extends BaseFieldProps<T> {
  placeholder?: string;
  rows?: number;
  defaultValue?: string;
}

interface FormInputGroupProps<T extends FieldValues> extends BaseFieldProps<T> {
  placeholder?: string;
  addon?: string;
  defaultValue?: string;
}

interface FormRadioGroupProps<T extends FieldValues> extends BaseFieldProps<T> {
  options: Array<{ name: string; code: string; value?: any }>;
}

export function FormInputText<T extends FieldValues>({
  label,
  name,
  control,
  error,
  required = false,
  colSize = "col-6",
  placeholder = "",
  type = "text",
  defaultValue = "",
  disabled = false,
}: FormInputTextProps<T>) {
  return (
    <div className={`field col-12 md:${colSize}`}>
      <h6 className={required ? "required" : ""} style={{ marginBottom: "0.5em" }}>
        {label}
      </h6>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <InputText
            {...field}
            className={`p-inputtext-sm ${required ? "required" : ""}`}
            type={type}
            placeholder={placeholder}
            autoComplete="off"
            style={{ width: "100%" }}
            defaultValue={defaultValue}
            disabled={disabled}
            value={field.value || ""}
          />
        )}
      />
      {error && <p style={{ color: "red" }}>{error.message}</p>}
    </div>
  );
}

export function FormDropdown<T extends FieldValues>({
  label,
  name,
  control,
  error,
  required = false,
  colSize = "col-6",
  options,
  placeholder = "Select",
  showClear = true,
  disabled = false,
}: FormDropdownProps<T>) {
  const { t } = useTranslation(["common"]);

  return (
    <div className={`field col-12 md:${colSize}`}>
      <h6 className={required ? "required" : ""} style={{ marginBottom: "0.5em" }}>
        {label}
      </h6>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Dropdown
            value={field.value}
            className={`p-inputtext-sm ${required ? "required" : ""}`}
            options={options}
            optionLabel="name"
            optionValue="code"
            onChange={(e) => field.onChange(e.value)}
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            showClear={showClear}
            disabled={disabled}
            emptyMessage={t("No results found")}
          />
        )}
      />
      {error && <p style={{ color: "red" }}>{error.message}</p>}
    </div>
  );
}

export function FormCalendar<T extends FieldValues>({
  label,
  name,
  control,
  error,
  required = false,
  colSize = "col-6",
  showTime = false,
  minDate,
  maxDate,
  dateFormat = "dd/mm/yy",
  placeholder = "dd/mm/yyyy",
  disabled = false,
}: FormCalendarProps<T>) {
  const language = useAppSelector((state) => state.language.language);

  return (
    <div className={`field col-12 md:${colSize}`}>
      <h6 className={required ? "required" : ""} style={{ marginBottom: "0.5em" }}>
        {label}
      </h6>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Calendar
            dateFormat={dateFormat}
            inputClassName="p-inputtext-sm"
            value={field.value}
            showIcon
            style={{ width: "100%" }}
            minDate={minDate}
            maxDate={maxDate}
            showTime={showTime}
            showButtonBar
            locale={language}
            hideOnDateTimeSelect={true}
            onChange={(e) => field.onChange(e.value)}
            placeholder={placeholder}
            disabled={disabled}
          />
        )}
      />
      {error && <p style={{ color: "red" }}>{error.message}</p>}
    </div>
  );
}

export function FormTextarea<T extends FieldValues>({
  label,
  name,
  control,
  error,
  required = false,
  colSize = "col-12",
  placeholder = "",
  rows = 3,
  defaultValue = "",
  disabled = false,
}: FormTextareaProps<T>) {
  return (
    <div className={`field col-12 md:${colSize}`}>
      <h6 className={required ? "required" : ""} style={{ marginBottom: "0.5em" }}>
        {label}
      </h6>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <InputTextarea
            {...field}
            className={`p-inputtext-sm ${required ? "required" : ""}`}
            placeholder={placeholder}
            autoComplete="off"
            style={{ width: "100%" }}
            rows={rows}
            defaultValue={defaultValue}
            disabled={disabled}
            value={field.value || ""}
          />
        )}
      />
      {error && <p style={{ color: "red" }}>{error.message}</p>}
    </div>
  );
}

export function FormInputGroup<T extends FieldValues>({
  label,
  name,
  control,
  error,
  required = false,
  colSize = "col-6",
  placeholder = "",
  addon = "",
  defaultValue = "",
  disabled = false,
}: FormInputGroupProps<T>) {
  return (
    <div className={`field col-12 md:${colSize}`}>
      <h6 className={required ? "required" : ""} style={{ marginBottom: "0.5em" }}>
        {label}
      </h6>
      <div className="p-inputgroup">
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <InputText
              {...field}
              className="p-inputtext-sm"
              placeholder={placeholder}
              style={{ width: "100%" }}
              defaultValue={defaultValue}
              disabled={disabled}
              value={field.value || ""}
            />
          )}
        />
        {addon && <span className="p-inputgroup-addon">{addon}</span>}
      </div>
      {error && <p style={{ color: "red" }}>{error.message}</p>}
    </div>
  );
}

export function FormRadioGroup<T extends FieldValues>({
  label,
  name,
  control,
  error,
  required = false,
  colSize = "col-12",
  options,
  disabled = false,
}: FormRadioGroupProps<T>) {
  return (
    <div className={`field col-12 md:${colSize}`}>
      <h6 className={required ? "required" : ""} style={{ marginBottom: "0.5em" }}>
        {label}
      </h6>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <div className="flex gap-3">
            {options.map((option) => (
              <div key={option.code} className="flex align-items-center">
                <RadioButton
                  inputId={`${name}-${option.code}`}
                  name={name}
                  value={option.code}
                  onChange={(e) => field.onChange(e.value)}
                  checked={field.value === option.code}
                  disabled={disabled}
                />
                <label htmlFor={`${name}-${option.code}`} className="ml-2">
                  {option.name}
                </label>
              </div>
            ))}
          </div>
        )}
      />
      {error && <p style={{ color: "red" }}>{error.message}</p>}
    </div>
  );
}

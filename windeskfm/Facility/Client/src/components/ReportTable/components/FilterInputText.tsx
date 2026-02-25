import React, { useMemo, useCallback } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";
import type { InputTextProps } from "primereact/inputtext";

/**
 * FilterInputText Component Props
 * A reusable InputText component with clear button for table filters
 */
export interface FilterInputTextProps extends Omit<InputTextProps, "onChange" | "value"> {
  /** Current input value */
  value: string;
  /** Change handler */
  onChange: (value: string | null) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Additional className */
  className?: string;
}

/**
 * FilterInputText - A production-ready InputText component with clear button for filters
 * 
 * Features:
 * - Built-in clear button (similar to MultiSelect showClear)
 * - Consistent styling with table filters
 * - Type-safe with full TypeScript support
 * - Accessible with proper ARIA attributes
 * - Performance optimized with memoization
 */
export const FilterInputText: React.FC<FilterInputTextProps> = ({
  value,
  onChange,
  placeholder,
  className = "",
  ...inputProps
}) => {
  const { t } = useTranslation(["common"]);

  // Check if input has a value to show/hide clear button
  const hasValue = useMemo(() => {
    return value !== null && value !== undefined && String(value).trim() !== "";
  }, [value]);

  // Handle clear button click - memoized for performance
  const handleClear = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onChange(null);
    },
    [onChange]
  );

  // Memoize wrapper style
  const wrapperStyle = useMemo(
    () => ({
      position: "relative" as const,
      display: "flex" as const,
      alignItems: "center" as const,
      width: "100%",
    }),
    []
  );

  // Memoize input style - adjust padding when clear button is visible
  const inputStyle = useMemo(
    () => ({
      width: "100%",
      paddingRight: hasValue ? "2.5rem" : undefined,
    }),
    [hasValue]
  );

  // Memoize clear button style
  const clearButtonStyle = useMemo(
    () => ({
      position: "absolute" as const,
      right: "0.5rem",
      padding: "0.25rem",
      minWidth: "1.5rem",
      height: "1.5rem",
      display: hasValue ? "flex" : "none",
      alignItems: "center" as const,
      justifyContent: "center" as const,
    }),
    [hasValue]
  );

  return (
    <div style={wrapperStyle} className="p-input-icon-right">
      <InputText
        {...inputProps}
        value={value || ""}
        onChange={(e) => onChange(e.target.value || null)}
        placeholder={placeholder}
        className={`p-column-filter ${className}`.trim()}
        style={inputStyle}
      />
      {hasValue && (
        <Button
          type="button"
          icon="pi pi-times"
          onClick={handleClear}
          className="p-button-text p-button-rounded p-button-plain p-button-sm"
          style={clearButtonStyle}
          aria-label={t("Clear filter")}
          tooltip={t("Clear")}
          tooltipOptions={{ position: "top" }}
        />
      )}
    </div>
  );
};


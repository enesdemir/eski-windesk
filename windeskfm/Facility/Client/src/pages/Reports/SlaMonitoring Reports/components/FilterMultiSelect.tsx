import React, { useMemo, useCallback } from "react";
import { MultiSelect, MultiSelectChangeEvent } from "primereact/multiselect";
import type { MultiSelectProps } from "primereact/multiselect";

/**
 * FilterMultiSelect Component Props
 * A reusable, accessible, and performant MultiSelect component for filters
 */
export interface FilterMultiSelectProps {
  /** Selected values */
  value: string[];
  /** Options array */
  options: readonly string[];
  /** Placeholder text */
  placeholder: string;
  /** Change handler */
  onChange: (value: string[] | null) => void;
  /** Minimum width in pixels */
  minWidth?: number;
  /** Maximum width in pixels */
  maxWidth?: number;
  /** Flex grow value (0 = don't grow, 1 = grow) */
  flexGrow?: 0 | 1;
  /** Panel maximum width in pixels */
  panelMaxWidth?: number;
  /** Additional className */
  className?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Test ID for testing */
  testId?: string;
}

/**
 * FilterMultiSelect - A production-ready MultiSelect component for filters
 * 
 * Features:
 * - Responsive design with proper overflow handling
 * - Accessible with proper ARIA attributes
 * - Performance optimized with memoization
 * - Type-safe with full TypeScript support
 * - Consistent styling with CSS classes
 */
export const FilterMultiSelect: React.FC<FilterMultiSelectProps> = ({
  value,
  options,
  placeholder,
  onChange,
  minWidth = 200,
  maxWidth = 400,
  flexGrow = 0,
  panelMaxWidth = 500,
  className = "",
  disabled = false,
  testId,
}) => {
  // Memoize options transformation to prevent unnecessary re-renders
  const transformedOptions = useMemo(
    () => options.map((option) => ({ label: option, value: option })),
    [options]
  );

  // Memoize PassThrough configuration for panel styling without !important
  // Using className and CSS custom properties for better maintainability
  const passThrough = useMemo(
    () => ({
      panel: {
        className: "sla-filter-multiselect-panel",
        style: {
          // Use CSS custom property for max-width to allow CSS overrides
          "--panel-max-width": `${panelMaxWidth}px`,
          // z-index needs to be inline to ensure proper layering
          zIndex: 1100,
        },
      },
    }),
    [panelMaxWidth]
  );

  // Memoize component style
  const componentStyle = useMemo(
    () => ({
      minWidth: `${minWidth}px`,
      maxWidth: `${maxWidth}px`,
      flex: `${flexGrow} 1 auto` as const,
      width: "auto" as const,
    }),
    [minWidth, maxWidth, flexGrow]
  );

  // Optimized change handler
  const handleChange = useCallback(
    (e: MultiSelectChangeEvent) => {
      onChange(e.value);
    },
    [onChange]
  );

  // Memoized item template for better performance
  const itemTemplate = useCallback(
    (option: { label: string; value: string }) => (
      <div
        className="sla-filter-multiselect-item"
        style={{
          whiteSpace: "normal",
          wordBreak: "break-word",
          padding: "0.5rem",
        }}
      >
        {option.label || option.value}
      </div>
    ),
    []
  );

  // Get document body safely for SSR
  const appendTo = typeof document !== "undefined" ? document.body : undefined;

  return (
    <MultiSelect
      value={value}
      options={transformedOptions}
      onChange={handleChange}
      placeholder={placeholder}
      display="chip"
      showClear
      filter
      disabled={disabled}
      className={`sla-filter-multiselect ${className}`.trim()}
      style={componentStyle}
      pt={passThrough}
      appendTo={appendTo}
      itemTemplate={itemTemplate}
      data-testid={testId}
      aria-label={placeholder}
    />
  );
};




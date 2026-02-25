import React from "react";

/**
 * FilterGroup Component Props
 * Container component for filter elements with proper layout
 */
export interface FilterGroupProps {
  /** Child filter elements */
  children: React.ReactNode;
  /** Additional className */
  className?: string;
}

/**
 * FilterGroup - Container component for filter elements
 * 
 * Provides consistent layout and responsive behavior for filter groups
 */
export const FilterGroup: React.FC<FilterGroupProps> = ({
  children,
  className = "",
}) => {
  return (
    <div
      className={`sla-filter-group ${className}`.trim()}
      role="group"
      aria-label="Filter options"
    >
      {children}
    </div>
  );
};











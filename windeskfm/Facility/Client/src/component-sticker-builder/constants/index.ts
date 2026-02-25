// Central export for all Component Sticker Builder constants
// This provides a single import point for all shared constants

export * from './variables';
export * from './pdf';

// Re-export commonly used items for convenience
export {
  VARIABLE_DEFINITIONS,
  getTextVariables,
  getImageVariables,
  getAllVariables,
  extractVariablesFromElements
} from './variables';

export {
  PAPER_SIZES,
  ORIENTATION_OPTIONS,
  PDF_SETTINGS,
  DEFAULT_PDF_SETTINGS,
  pxToMm,
  pxToPt,
  mmToPx,
  createInitialPdfSettings
} from './pdf';

// Export types for external use
export type {
  VariableDefinition,
  Variable,
  Element
} from './variables';

export type {
  PaperSize,
  OrientationOption,
  PdfSettings
} from './pdf';

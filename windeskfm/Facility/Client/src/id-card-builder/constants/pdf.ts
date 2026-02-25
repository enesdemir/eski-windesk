// PDF Export Settings and Paper Size Definitions
// Shared constants for PDF generation across components

export interface PaperSize {
  label: string;
  value: string;
  width?: number;
  height?: number;
}

export interface OrientationOption {
  label: string;
  value: 'portrait' | 'landscape';
}

export interface PdfSettings {
  unit: string;
  format: string;
  width?: number;
  height?: number;
  orientation?: 'portrait' | 'landscape';
}

export const PAPER_SIZES: PaperSize[] = [
  { label: 'Custom', value: 'custom' },
  { label: 'ID Card (85.6 × 54)', value: 'id-card', width: 85.6, height: 54 },
  { label: 'Business Card (90 × 50)', value: 'business-card', width: 90, height: 50 },
  { label: 'Credit Card (86 × 54)', value: 'credit-card', width: 86, height: 54 },
  { label: 'Badge (76 × 102)', value: 'badge', width: 76, height: 102 },
  { label: 'A4 (210 × 297)', value: 'a4', width: 210, height: 297 },
  { label: 'A5 (148 × 210)', value: 'a5', width: 148, height: 210 },
  { label: 'A6 (105 × 148)', value: 'a6', width: 105, height: 148 }
];

export const ORIENTATION_OPTIONS: OrientationOption[] = [
  { label: 'Portrait', value: 'portrait' },
  { label: 'Landscape', value: 'landscape' }
];

export const DEFAULT_PDF_SETTINGS: PdfSettings = {
  unit: 'mm',
  format: 'custom'
};

// Alias for backward compatibility
export const PDF_SETTINGS = DEFAULT_PDF_SETTINGS;

// Conversion utilities
export const pxToMm = (px: number): number => px / 3.7795275591;
export const pxToPt = (px: number): number => px * 0.75; // Convert pixels to points (1px = 0.75pt)
export const mmToPx = (mm: number): number => mm * 3.7795275591;

// Helper functions
export const getPaperSizeByValue = (value: string): PaperSize | undefined => {
  return PAPER_SIZES.find(size => size.value === value);
};

export const createInitialPdfSettings = (pageSize?: Partial<PaperSize & { orientation: 'portrait' | 'landscape' }>): PdfSettings => {
  return {
    width: pageSize?.width || 200,
    height: pageSize?.height || 200,
    orientation: pageSize?.orientation || 'portrait',
    ...DEFAULT_PDF_SETTINGS
  };
};
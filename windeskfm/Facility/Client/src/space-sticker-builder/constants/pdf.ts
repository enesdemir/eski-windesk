// PDF Export Settings and Paper Size Definitions
// Shared constants for PDF generation across components - Space Sticker Builder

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
  { label: 'Small Sticker (50 × 30)', value: 'small-sticker', width: 50, height: 30 },
  { label: 'Medium Sticker (70 × 50)', value: 'medium-sticker', width: 70, height: 50 },
  { label: 'Large Sticker (100 × 70)', value: 'large-sticker', width: 100, height: 70 },
  { label: 'Door Plate (200 × 100)', value: 'door-plate', width: 200, height: 100 },
  { label: 'Wall Sign (300 × 150)', value: 'wall-sign', width: 300, height: 150 },
  { label: 'ID Card Size (85.6 × 54)', value: 'id-card', width: 85.6, height: 54 },
  { label: 'Square (100 × 100)', value: 'square-sticker', width: 100, height: 100 },
  { label: 'A6 (105 × 148)', value: 'a6', width: 105, height: 148 },
  { label: 'A5 (148 × 210)', value: 'a5', width: 148, height: 210 },
  { label: 'A4 (210 × 297)', value: 'a4', width: 210, height: 297 }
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
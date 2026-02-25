// PDF Export Settings and Paper Size Definitions
// Shared constants for PDF generation across components - Component Sticker Builder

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
  { label: 'Asset Tag (50 × 30)', value: 'asset-tag', width: 50, height: 30 },
  { label: 'Component Label (70 × 50)', value: 'component-label', width: 70, height: 50 },
  { label: 'Equipment Plate (100 × 70)', value: 'equipment-plate', width: 100, height: 70 },
  { label: 'Large Equipment Tag (150 × 100)', value: 'large-tag', width: 150, height: 100 },
  { label: 'Service Panel (200 × 150)', value: 'service-panel', width: 200, height: 150 },
  { label: 'ID Card Size (85.6 × 54)', value: 'id-card', width: 85.6, height: 54 },
  { label: 'Square Tag (100 × 100)', value: 'square-tag', width: 100, height: 100 },
  { label: 'Barcode Label (70 × 25)', value: 'barcode-label', width: 70, height: 25 },
  { label: 'QR Code Label (60 × 60)', value: 'qr-label', width: 60, height: 60 },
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
    width: pageSize?.width || 100,
    height: pageSize?.height || 70,
    orientation: pageSize?.orientation || 'portrait',
    ...DEFAULT_PDF_SETTINGS
  };
};

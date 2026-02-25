/**
 * Component Sticker Builder - Main Export File
 * 
 * This is a visual designer for creating stickers and labels for asset components
 * within a facility management system.
 * 
 * Usage:
 * ```javascript
 * import { ComponentStickerEditor, DownloadViewer, Canvas } from '@/component-sticker-builder';
 * ```
 */

// Main Editor Component
export { default as ComponentStickerEditor } from './pages/Editor';

// Batch Print Component
export { default as BatchPrintComponentStickers } from './pages/BatchPrintStickers';

// Template Management Component
export { default as ComponentTemplateManagement } from './pages/TemplateManagement';

// Sub-components (for advanced usage)
export { default as Canvas } from './components/Canvas';
export { default as Controls } from './components/Controls';
export { default as Sidebar } from './components/Sidebar';
export { default as ToolBar } from './components/ToolBar';
export { default as DownloadViewer } from './components/DownloadViewer';
export { default as BatchDownloadViewer } from './components/BatchDownloadViewer';
export { default as DraggableItem } from './components/DraggableItem';

// Constants and utilities
export {
  VARIABLE_DEFINITIONS,
  getTextVariables,
  getImageVariables,
  getAllVariables,
  extractVariablesFromElements,
  PAPER_SIZES,
  ORIENTATION_OPTIONS,
  PDF_SETTINGS,
  DEFAULT_PDF_SETTINGS,
  pxToMm,
  pxToPt,
  mmToPx,
  createInitialPdfSettings
} from './constants';

// Utilities
export { 
  generateComponentBarcode,
  generateAssetBarcode,
  generateSerialBarcode
} from './utils/barcodeGenerator';

/**
 * Available Component Variables:
 * - {{name}} - Component name
 * - {{assetIdentifier}} - Unique asset identifier
 * - {{key}} - System key for the component
 * - {{serialNo}} - Manufacturer serial number
 * - {{barCode}} - Bar code identifier
 * - {{tagNumber}} - Asset tag number
 * - {{description}} - Detailed description
 * - {{className}} - Classification name
 * - {{type}} - Component type
 * - {{installationDate}} - Installation date
 * - {{warrantyStartDate}} - Warranty start date
 * - {{warrantyDurationLabor}} - Labor warranty duration
 * - {{warrantyDurationParts}} - Parts warranty duration
 * - {{warrantyGuarantorLabor}} - Labor warranty guarantor
 * - {{warrantyGuarantorParts}} - Parts warranty guarantor
 * - {{locationName}} - Facility structure location name
 * - {{locationCode}} - Facility structure location code
 * - {{floor}} - Floor location
 * - {{building}} - Building location
 * - {{systemName}} - System name
 * - {{systemKey}} - System key
 * - {{brandName}} - Manufacturer brand
 * - {{modelName}} - Model name/number
 * - {{status}} - Current status
 * - {{tags}} - Tags or labels
 * - {{createdByName}} - Creator name
 * - {{createdByEmail}} - Creator email
 * - {{componentImage}} - Component photo
 * - {{facilityLogo}} - Facility logo
 * - {{qr}} - QR code for identification
 * - {{barcode}} - Barcode for identification
 */

/**
 * Predefined Sticker Sizes for Components:
 * - Asset Tag: 50 × 30 mm
 * - Component Label: 70 × 50 mm
 * - Equipment Plate: 100 × 70 mm
 * - Large Equipment Tag: 150 × 100 mm
 * - Service Panel: 200 × 150 mm
 * - Barcode Label: 70 × 25 mm
 * - QR Code Label: 60 × 60 mm
 * - Custom: Define your own dimensions
 */

/**
 * Space Sticker Builder - Main Export File
 * 
 * This is a visual designer for creating stickers and labels for spaces (rooms, areas)
 * and assets within a facility management system.
 * 
 * Usage:
 * ```javascript
 * import { SpaceStickerEditor, DownloadViewer, Canvas } from '@/space-sticker-builder';
 * ```
 */

// Main Editor Component
export { default as SpaceStickerEditor } from './pages/Editor';

// Sub-components (for advanced usage)
export { default as Canvas } from './components/Canvas';
export { default as Controls } from './components/Controls';
export { default as Sidebar } from './components/Sidebar';
export { default as ToolBar } from './components/ToolBar';
export { default as DownloadViewer } from './components/DownloadViewer';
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
  generateSpaceBarcode,
  generateEmployeeBarcode 
} from './utils/barcodeGenerator';

/**
 * Available Space Variables:
 * - {{spaceName}} - Name of the space/room
 * - {{spaceCode}} - Unique identification code
 * - {{spaceType}} - Category or type of space
 * - {{floor}} - Floor number or name
 * - {{building}} - Building name or identifier
 * - {{capacity}} - Maximum capacity
 * - {{area}} - Space area in square meters
 * - {{department}} - Department managing the space
 * - {{spaceImage}} - Photo of the space
 * - {{facilityLogo}} - Facility logo
 * - {{qr}} - QR code for space identification
 * - {{barcode}} - Barcode for space identification
 */

/**
 * Predefined Sticker Sizes:
 * - Small Sticker: 50 × 30 mm
 * - Medium Sticker: 70 × 50 mm
 * - Large Sticker: 100 × 70 mm
 * - Door Plate: 200 × 100 mm
 * - Wall Sign: 300 × 150 mm
 * - Square: 100 × 100 mm
 * - Custom: Define your own dimensions
 */

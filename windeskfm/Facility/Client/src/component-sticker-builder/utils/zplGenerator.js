import { pxToMm } from '../constants';
import config from '../../config';

/**
 * Convert mm to dots (ZPL uses dots at 203 DPI for most Zebra printers)
 * @param {number} mm - Millimeters
 * @returns {number} - Dots
 */
const mmToZplDots = (mm) => {
  return Math.round(mm * 8); // 203 DPI = ~8 dots per mm
};

/**
 * Convert px to ZPL dots
 * Canvas pixels need to be converted to physical mm first, then to dots
 * @param {number} px - Pixels (canvas coordinates)
 * @returns {number} - Dots (for ZPL at 203 DPI)
 */
const pxToZplDots = (px) => {
  // Convert canvas pixels to mm: 1px = 1/3.7795275591 mm
  const mm = pxToMm(px);
  // Convert mm to dots at 203 DPI: 1mm = ~8 dots
  return Math.round(mm * 8);
};

/**
 * Convert hex color to ZPL-compatible format
 * For simplicity, we'll use black and white only in ZPL
 * @param {string} hexColor - Hex color (e.g., '#000000')
 * @returns {string} - 'B' for black, 'W' for white
 */
const hexToZplColor = (hexColor) => {
  if (!hexColor) return 'B';
  
  // Convert hex to RGB
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);
  
  // Calculate brightness (0-255)
  const brightness = (r + g + b) / 3;
  
  // Return black for dark colors, white for light colors
  return brightness < 128 ? 'B' : 'W';
};

/**
 * Encode image data to ZPL format (simplified)
 * This creates a basic representation - for production, use proper image conversion
 * @param {string} imageDataUrl - Base64 image data URL
 * @param {number} width - Width in dots
 * @param {number} height - Height in dots
 * @returns {string} - ZPL image command
 */
const encodeImageToZpl = (imageDataUrl, width, height) => {
  // For actual implementation, you'd need to convert the image to a monochrome bitmap
  // and encode it in ZPL's GRF format. This is a placeholder.
  // In production, consider using a server-side service or library for proper image conversion
  
  // Return empty string as placeholder - actual image conversion would happen server-side
  return `^GFA,${Math.ceil(width * height / 8)},${Math.ceil(width * height / 8)},${Math.ceil(width / 8)},`;
};

/**
 * Generate ZPL code for a text element
 * @param {Object} element - Text element
 * @param {Object} componentData - Component data for variable replacement
 * @returns {string} - ZPL commands
 */
const generateTextZpl = (element, componentData) => {
  let zpl = '';
  
  // Replace variables in text content
  let content = element.content || "";
  Object.keys(componentData).forEach(key => {
    const placeholder = `{{${key}}}`;
    if (content.includes(placeholder)) {
      // Convert value to string, handling null/undefined/numbers properly
      const value = componentData[key];
      const replacement = (value !== null && value !== undefined) ? String(value) : '';
      content = content.replace(new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), replacement);
    }
  });
  
  // Position
  const x = pxToZplDots(element.x);
  const y = pxToZplDots(element.y);
  
  // Font size mapping (approximate)
  // ZPL fonts: A-Z, 0 (smallest) - 9 (largest)
  const fontSize = element.fontSize || 12;
  let zplFont = 'A'; // Default font
  let zplSize = 'N'; // Normal size
  
  if (fontSize < 10) {
    zplFont = '0';
  } else if (fontSize < 14) {
    zplFont = 'A';
  } else if (fontSize < 18) {
    zplFont = 'B';
  } else if (fontSize < 24) {
    zplFont = 'D';
  } else {
    zplFont = 'E';
  }
  
  // Rotation
  const rotation = element.rotation || 0;
  let zplRotation = 'N'; // Normal
  if (rotation >= 45 && rotation < 135) {
    zplRotation = 'R'; // 90 degrees
  } else if (rotation >= 135 && rotation < 225) {
    zplRotation = 'I'; // 180 degrees
  } else if (rotation >= 225 && rotation < 315) {
    zplRotation = 'B'; // 270 degrees
  }
  
  // Text alignment - ZPL doesn't have direct alignment, so we calculate position
  const maxWidth = element.width ? pxToZplDots(element.width) : 0;
  
  // Field origin
  zpl += `^FO${x},${y}`;
  
  // Font selection - convert font size to dots
  // Font sizes in the designer are in CSS px, need to convert to ZPL dots
  const fontHeightDots = Math.round(fontSize * 8 / 3.7795275591);
  const fontWidthDots = fontHeightDots; // Keep aspect ratio
  zpl += `^A${zplFont}${zplRotation},${fontHeightDots},${fontWidthDots}`;
  
  // Field data
  zpl += `^FD${content}^FS\n`;
  
  return zpl;
};

/**
 * Generate ZPL code for a barcode element
 * @param {string} data - Barcode data
 * @param {number} x - X position in dots
 * @param {number} y - Y position in dots
 * @param {Object} options - Barcode options
 * @returns {string} - ZPL commands
 */
const generateBarcodeZpl = (data, x, y, options = {}) => {
  let zpl = '';
  
  const height = options.height || 50;
  const width = options.width || 1;
  
  // Field origin
  zpl += `^FO${x},${y}`;
  
  // Barcode parameters (Code 128)
  // ^BCo,h,f,g,e,m
  // o = orientation (N=normal, R=90, I=180, B=270)
  // h = height (in dots)
  // f = print interpretation line (Y/N)
  // g = print interpretation line above (Y/N)
  // e = UCC check digit (Y/N)
  // m = mode
  // Convert height (in pixels) to dots
  const barcodeHeightDots = Math.round(height * 8 / 3.7795275591);
  zpl += `^BCN,${barcodeHeightDots},N,N,N,N`;
  
  // Field data
  zpl += `^FD${data}^FS\n`;
  
  return zpl;
};

/**
 * Generate ZPL code for a QR code element
 * @param {string} data - QR code data
 * @param {number} x - X position in dots
 * @param {number} y - Y position in dots
 * @param {Object} options - QR code options
 * @returns {string} - ZPL commands
 */
const generateQRCodeZpl = (data, x, y, options = {}) => {
  let zpl = '';
  
  const size = options.size || 3; // QR code module size (1-10)
  
  // Field origin
  zpl += `^FO${x},${y}`;
  
  // QR code parameters
  // ^BQo,m,e
  // o = orientation (N=normal, R=90, I=180, B=270)
  // m = model (1=original, 2=enhanced - use 2)
  // e = error correction (H=high, Q=quality, M=medium, L=low)
  zpl += `^BQN,2,${size}`;
  
  // Field data with automatic encoding
  zpl += `^FDQA,${data}^FS\n`;
  
  return zpl;
};

/**
 * Generate IFM-specific hardcoded ZPL template for component sticker
 * @param {Object} pageSize - Page size configuration
 * @param {Object} componentData - Component data for variable replacement
 * @param {Array} elements - Array of design elements to extract source fields
 * @returns {string} - Complete ZPL code
 */
const generateIFMComponentStickerZpl = (pageSize, componentData, elements) => {
  // Find QR element, barcode element and text elements to get their source fields
  let qrSourceKey = null;
  let barcodeSourceKey = null;
  let textSourceKeys = [];
  
  if (elements && elements.length > 0) {
    elements.forEach(element => {
      if (element.type === 'image' && element.name && element.name.includes('{{qr}}')) {
        // Get QR source from element's qrSource property
        qrSourceKey = element.qrSource || 'barCode';
        console.log('IFM ZPL - Found QR element with qrSource:', qrSourceKey);
      } else if (element.type === 'image' && element.name && element.name.includes('{{barcode}}')) {
        // Get barcode source from element's barcodeSource property
        barcodeSourceKey = element.barcodeSource || 'barCode';
        console.log('IFM ZPL - Found barcode element with barcodeSource:', barcodeSourceKey);
      } else if (element.type === 'text' && element.content) {
        // Extract all variable names from text content like "{{tagNumber}}"
        const matches = element.content.matchAll(/\{\{(\w+)\}\}/g);
        for (const match of matches) {
          if (match[1] !== 'qr' && match[1] !== 'barcode') {
            textSourceKeys.push(match[1]);
          }
        }
      }
    });
  }
  
  // Use the first text variable found, or fall back to qr/barcode source
  const textSourceKey = textSourceKeys.length > 0 ? textSourceKeys[0] : (qrSourceKey || barcodeSourceKey || 'barCode');
  
  // Determine which code type to use (QR or barcode) and get its value
  const codeSourceKey = qrSourceKey || barcodeSourceKey || 'barCode';
  
  console.log('IFM ZPL - Final source keys:', { qrSourceKey, barcodeSourceKey, textSourceKey, codeSourceKey });
  console.log('IFM ZPL - Available componentData keys:', Object.keys(componentData));
  
  // Get code value (for QR or barcode)
  let codeValue = componentData[codeSourceKey];
  if (codeValue !== null && codeValue !== undefined) {
    codeValue = String(codeValue);
  } else {
    codeValue = '';
  }
  
  // Get text value
  let textValue = componentData[textSourceKey];
  if (textValue !== null && textValue !== undefined) {
    textValue = String(textValue);
  } else {
    textValue = '';
  }
  
  console.log('IFM ZPL - Values:', { codeValue, textValue });
  
  // Determine which template to use based on page size
  // 80*25 mm or 100*50 mm
  const is80x25 = pageSize.width <= 85 && pageSize.height <= 30;
  
  let zpl = '';
  
  if (is80x25) {
    // 80*25 mm Ekipman Etiketi template
    zpl = `^XA
^PW1200
^LL300
^PR4,4
^MD10
^FO38,55^BQN,2,8^FDQA,${codeValue}^FS
^FO260,160^A0N,52,50^FD${textValue}^FS
^XZ
`;
  } else {
    // 100*50 mm Mahal Etiketi template (default)
    zpl = `^XA
^PW1200
^LL600
^PR4,4
^MD10
^FO50,70^BQN,2,16^FDQA,${codeValue}^FS
^FO500,270^A0N,60,60^FD${textValue}^FS
^XZ
`;
  }
  
  return zpl;
};

/**
 * Generate complete ZPL code for a component sticker
 * @param {Array} elements - Array of design elements
 * @param {Object} pageSize - Page size configuration
 * @param {Object} componentData - Component data for variable replacement
 * @returns {string} - Complete ZPL code
 */
export const generateComponentStickerZpl = (elements, pageSize, componentData) => {
  // Check if customer is IFM and use hardcoded template
  if (config.VITE_API_CUSTOMER_CODE === 'IFM') {
    return generateIFMComponentStickerZpl(pageSize, componentData, elements);
  }
  
  let zpl = '';
  
  // ZPL header
  zpl += '^XA\n'; // Start format
  
  // Label dimensions
  const labelWidth = mmToZplDots(pageSize.width);
  const labelHeight = mmToZplDots(pageSize.height);
  
  // Set label size
  zpl += `^PW${labelWidth}\n`; // Print width
  zpl += `^LL${labelHeight}\n`; // Label length
  
  // Set print speed and darkness (optional)
  zpl += '^PR4,4\n'; // Print speed
  zpl += '^MD10\n'; // Media darkness
  
  // Process each element
  elements.forEach(element => {
    if (element.type === 'text') {
      zpl += generateTextZpl(element, componentData);
    } else if (element.type === 'image') {
      const x = pxToZplDots(element.x);
      const y = pxToZplDots(element.y);
      
      // Check if it's a special element (barcode or QR)
      if (element.name && element.name.includes('{{barcode}}')) {
        const sourceKey = element.barcodeSource || 'barCode';
        let sourceValue = componentData[sourceKey];
        
        // Log for debugging
        console.log('Barcode Generation:', {
          sourceKey,
          sourceValue,
          availableKeys: Object.keys(componentData),
          elementName: element.name
        });
        
        // Handle null/undefined and convert to string
        if (sourceValue !== null && sourceValue !== undefined) {
          sourceValue = String(sourceValue);
          if (sourceValue.trim()) {
            // Use element.height for barcode height (actual canvas dimension)
            // This matches how PDF uses element dimensions
            const actualHeight = element.height || element.barcodeHeight || 50;
            zpl += generateBarcodeZpl(sourceValue, x, y, {
              height: actualHeight,
              width: element.barcodeWidth || 1
            });
            console.log('Barcode added to ZPL:', { sourceValue, actualHeight });
          } else {
            console.warn('Barcode source value is empty after trim:', sourceKey);
          }
        } else {
          console.warn('Barcode source value is null/undefined:', sourceKey, 'Available data:', componentData);
        }
      } else if (element.name && element.name.includes('{{qr}}')) {
        const sourceKey = element.qrSource || 'barCode';
        let sourceValue = componentData[sourceKey];
        
        // Log for debugging
        console.log('QR Code Generation:', {
          sourceKey,
          sourceValue,
          availableKeys: Object.keys(componentData),
          elementName: element.name
        });
        
        // Handle null/undefined and convert to string
        if (sourceValue !== null && sourceValue !== undefined) {
          sourceValue = String(sourceValue);
          if (sourceValue.trim()) {
            // Calculate QR code module size based on element width
            // Element width is in pixels, convert to dots and calculate appropriate module size
            const widthInDots = pxToZplDots(element.width || 128);
            // ZPL module size: larger numbers = larger QR code
            // Approximate: divide dots by 30 to get reasonable module size (1-10 range)
            const moduleSize = Math.min(Math.max(Math.round(widthInDots / 30), 2), 10);
            zpl += generateQRCodeZpl(sourceValue, x, y, {
              size: moduleSize
            });
            console.log('QR Code added to ZPL:', { sourceValue, moduleSize });
          } else {
            console.warn('QR Code source value is empty after trim:', sourceKey);
          }
        } else {
          console.warn('QR Code source value is null/undefined:', sourceKey, 'Available data:', componentData);
        }
      }
      // For regular images, we'd need server-side conversion
      // Commenting out as it requires proper implementation
      // else if (element.content && element.content.startsWith('data:image')) {
      //   const width = pxToZplDots(element.width);
      //   const height = pxToZplDots(element.height);
      //   zpl += `^FO${x},${y}\n`;
      //   zpl += encodeImageToZpl(element.content, width, height);
      //   zpl += '^FS\n';
      // }
    }
  });
  
  // ZPL footer
  zpl += '^XZ\n'; // End format
  
  return zpl;
};

/**
 * Generate ZPL for multiple components (batch)
 * @param {Array} elements - Array of design elements
 * @param {Object} pageSize - Page size configuration
 * @param {Array} components - Array of component objects
 * @returns {string} - Complete ZPL code for all components
 */
export const generateBatchComponentStickersZpl = (elements, pageSize, components) => {
  let batchZpl = '';
  
  components.forEach((component, index) => {
    // Use the SAME mapping logic as PDF batch generator
    // Prepare space/component data - use ALL properties from the object directly
    const componentData = {
      // First, include ALL properties from the space/component object as-is
      ...component,
      
      // Then add space-specific aliases for backward compatibility
      spaceName: component.name || '',
      spaceCode: component.code || '',
      spaceKey: component.key || '',
      architecturalCode: component.architecturalCode || '',
      architecturalName: component.architecturalName || '',
      description: component.description || '',
      
      // Areas and dimensions
      grossArea: component.grossArea ? component.grossArea.toString() : '',
      netArea: component.netArea ? component.netArea.toString() : '',
      usableHeight: component.usableHeight ? component.usableHeight.toString() : '',
      
      // Location hierarchy (for spaces)
      floor: component.floorOfSpace?.[0]?.name || '',
      floorCode: component.floorOfSpace?.[0]?.key || '',
      block: component.floorOfSpace?.[0]?.blockOfFloor?.[0]?.name || '',
      blockCode: component.floorOfSpace?.[0]?.blockOfFloor?.[0]?.key || '',
      building: component.floorOfSpace?.[0]?.blockOfFloor?.[0]?.buildingOfBlock?.[0]?.name || '',
      buildingCode: component.floorOfSpace?.[0]?.blockOfFloor?.[0]?.buildingOfBlock?.[0]?.key || '',
      
      // Additional space properties
      roomTag: component.roomTag?.join(', ') || '',
      phoneNumbers: component.phoneNumbers?.join(', ') || '',
      usage: component.usageBySpaceUsageTypes?.[0]?.name || '',
      status: component.statusByFacilityStatuses?.[0]?.name || '',
      
      // Legacy compatibility
      spaceType: component.usageBySpaceUsageTypes?.[0]?.name || '',
      capacity: component.capacity || '',
      area: component.netArea ? component.netArea.toString() : (component.area || ''),
      department: component.department || '',
      
      // Component-specific aliases (for components using this viewer)
      locationCode: component.locationKey || component.code || '',
    };
    
    // Generate ZPL for this component
    batchZpl += generateComponentStickerZpl(elements, pageSize, componentData);
    
    // Add label separator if not the last label
    if (index < components.length - 1) {
      batchZpl += '\n';
    }
  });
  
  return batchZpl;
};

/**
 * Download ZPL as a text file
 * @param {string} zplContent - ZPL code content
 * @param {string} filename - Filename for the download
 */
export const downloadZpl = (zplContent, filename = 'sticker.zpl') => {
  const blob = new Blob([zplContent], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

import JsBarcode from 'jsbarcode';

/**
 * Generate a barcode as a data URL
 * @param {string} text - The text to encode in the barcode
 * @param {Object} options - Barcode generation options
 * @returns {string} - Data URL of the generated barcode
 */
export const generateBarcode = (text, options = {}) => {
  // Create a canvas element
  const canvas = document.createElement('canvas');
  
  // Default options for barcode generation
  const defaultOptions = {
    format: 'CODE128', // Barcode format
    width: 1, // Width of each bar (thinner)
    height: 60, // Height of the barcode (thinner)
    displayValue: false, // Show the text below the barcode
    fontSize: 12, // Font size for the text
    textAlign: 'center', // Text alignment
    textPosition: 'bottom', // Text position
    background: '#ffffff', // Background color
    lineColor: '#000000', // Line color
    margin: 8, // Margin around the barcode
  };

  const finalOptions = { ...defaultOptions, ...options };

  try {
    // Generate the barcode
    JsBarcode(canvas, text, finalOptions);
    
    // Convert canvas to data URL
    return canvas.toDataURL('image/png');
  } catch (error) {
    console.error('Error generating barcode:', error);
    
    // Return a placeholder if barcode generation fails
    const fallbackCanvas = document.createElement('canvas');
    fallbackCanvas.width = 200;
    fallbackCanvas.height = 100;
    const ctx = fallbackCanvas.getContext('2d');
    
    // Draw error placeholder
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, 200, 100);
    ctx.fillStyle = '#dc3545';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Invalid Barcode', 100, 40);
    ctx.fillText(text, 100, 60);
    
    return fallbackCanvas.toDataURL('image/png');
  }
};

/**
 * Generate a barcode for component (using barCode or serialNo)
 * @param {string} componentCode - Component barcode or serial number
 * @param {Object} customOptions - Custom barcode options
 * @returns {string} - Data URL of the generated barcode
 */
export const generateComponentBarcode = (componentCode, customOptions = {}) => {
  if (!componentCode || componentCode.trim() === '') {
    return generateBarcode('COMP-001', {
      background: '#f8f9fa',
      lineColor: '#6c757d',
      height: 50,
      width: 1,
      fontSize: 10,
      margin: 4,
      ...customOptions
    });
  }
  
  return generateBarcode(componentCode.toString(), {
    height: 50,
    width: 1,
    fontSize: 10,
    margin: 4,
    ...customOptions
  });
};

/**
 * Generate a barcode for asset identifier
 * @param {string} assetIdentifier - Asset identification code
 * @param {Object} customOptions - Custom barcode options
 * @returns {string} - Data URL of the generated barcode
 */
export const generateAssetBarcode = (assetIdentifier, customOptions = {}) => {
  if (!assetIdentifier || assetIdentifier.trim() === '') {
    return generateBarcode('ASSET-001', {
      background: '#f8f9fa',
      lineColor: '#6c757d',
      height: 50,
      width: 1,
      fontSize: 10,
      margin: 4,
      ...customOptions
    });
  }
  
  return generateBarcode(assetIdentifier.toString(), {
    height: 50,
    width: 1,
    fontSize: 10,
    margin: 4,
    ...customOptions
  });
};

/**
 * Generate a barcode for serial number
 * @param {string} serialNo - Serial number
 * @param {Object} customOptions - Custom barcode options
 * @returns {string} - Data URL of the generated barcode
 */
export const generateSerialBarcode = (serialNo, customOptions = {}) => {
  if (!serialNo || serialNo.trim() === '') {
    return generateBarcode('SN-12345678', {
      background: '#f8f9fa',
      lineColor: '#6c757d',
      height: 50,
      width: 1,
      fontSize: 10,
      margin: 4,
      ...customOptions
    });
  }
  
  return generateBarcode(serialNo.toString(), {
    height: 50,
    width: 1,
    fontSize: 10,
    margin: 4,
    ...customOptions
  });
};

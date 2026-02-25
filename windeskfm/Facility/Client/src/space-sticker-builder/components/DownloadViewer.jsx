import React, { useEffect, useState } from "react";
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { SelectButton } from 'primereact/selectbutton';
import { Divider } from 'primereact/divider';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Accordion, AccordionTab } from 'primereact/accordion';
import Canvas from "./Canvas";
import jsPDF from "jspdf";
import QRCode from "qrcode";
import { generateSpaceBarcode } from '../utils/barcodeGenerator';
import { generateSpaceStickerZpl, downloadZpl } from '../utils/zplGenerator';
import { 
  VARIABLE_DEFINITIONS, 
  extractVariablesFromElements,
  PAPER_SIZES,
  ORIENTATION_OPTIONS,
  pxToMm,
  pxToPt,
  PDF_SETTINGS,
  createInitialPdfSettings
} from '../constants';

const DownloadViewer = ({ visible, onHide, elements, pageSize, disableVariableInputs = false, initialValues = {} }) => {
  const [elementsData, setElementsData] = useState({});
  const [inputValues, setInputValues] = useState({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [format, setFormat] = useState('PDF');
  const helpPanelRef = React.useRef(null);
  const [detectedVariables, setDetectedVariables] = useState([]);
  
  // PDF export settings
  const [pdfSettings, setPdfSettings] = useState(() => createInitialPdfSettings(pageSize));

  const formatOptions = [
    { label: 'PDF', value: 'PDF', icon: 'pi pi-file-pdf' },
    { label: 'ZPL', value: 'ZPL', icon: 'pi pi-file' }
  ];

  // Helper function to render text to image (for special characters support)
  const renderTextAsImage = (text, fontSize, fontFamily, fontWeight, textColor = '#000000') => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      // Set font
      const fontStyle = `${fontWeight} ${fontSize}px ${fontFamily}`;
      ctx.font = fontStyle;
      
      // Measure text
      const metrics = ctx.measureText(text);
      const width = Math.ceil(metrics.width) + 10;
      const height = Math.ceil(fontSize * 1.5);
      
      // Set canvas size
      canvas.width = width;
      canvas.height = height;
      
      // Re-set font after canvas resize
      ctx.font = fontStyle;
      ctx.fillStyle = textColor;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      
      // Draw text
      ctx.fillText(text, 5, height / 2);
      
      try {
        const dataURL = canvas.toDataURL('image/png');
        resolve({ dataURL, width, height });
      } catch (error) {
        reject(error);
      }
    });
  };

  // Helper function to check if text contains special characters
  const hasSpecialCharacters = (text) => {
    const turkishRegex = /[ığüşöçİĞÜŞÖÇ]/;
    return turkishRegex.test(text);
  };

  // Helper function to rotate an image using canvas
  const rotateImage = (imageData, angle, originalWidth, originalHeight) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        const angleRad = (angle * Math.PI) / 180;
        const cos = Math.abs(Math.cos(angleRad));
        const sin = Math.abs(Math.sin(angleRad));
        const newWidth = originalWidth * cos + originalHeight * sin;
        const newHeight = originalWidth * sin + originalHeight * cos;
        
        canvas.width = newWidth;
        canvas.height = newHeight;
        
        ctx.translate(newWidth / 2, newHeight / 2);
        ctx.rotate(angleRad);
        ctx.drawImage(img, -originalWidth / 2, -originalHeight / 2, originalWidth, originalHeight);
        
        try {
          const rotatedDataUrl = canvas.toDataURL('image/png');
          resolve(rotatedDataUrl);
        } catch (error) {
          reject(error);
        }
      };
      
      img.onerror = () => {
        reject(new Error('Failed to load image for rotation'));
      };
      
      img.src = imageData;
    });
  };

  // Remove hardcoded paper sizes and orientation options - now imported from constants

  // Update PDF settings when pageSize changes
  useEffect(() => {
    setPdfSettings(prev => ({
      ...prev,
      width: pageSize.width,
      height: pageSize.height,
      orientation: pageSize.orientation
    }));
  }, [pageSize]);

  // Detect variables used in elements
  useEffect(() => {
    if (elements && elements.length > 0) {
      const detectedVars = extractVariablesFromElements(elements);
      setDetectedVariables(detectedVars);

      // Initialize input values with default values for detected variables
      const defaultValues = {};
      detectedVars.forEach(variable => {
        defaultValues[variable.key] = variable.defaultValue;
      });
      // Merge initialValues prop with default values (initialValues takes precedence)
      setInputValues({ ...defaultValues, ...initialValues });
    }
  }, [elements, initialValues]);

  // Generate QR code when source variable changes
  useEffect(() => {
    // Find QR code elements and generate QR for each based on their source
    const qrElements = elements.filter(el => el.name && el.name.includes('{{qr}}'));
    
    if (qrElements.length > 0) {
      qrElements.forEach(qrElement => {
        const sourceKey = qrElement.qrSource || 'spaceCode'; // Default to spaceCode
        const sourceValue = inputValues[sourceKey];
        
        if (sourceValue) {
          const qrSize = qrElement.qrSize || 128;
          const qrMargin = qrElement.qrMargin || 4;
          
          QRCode.toDataURL(sourceValue, { 
            errorCorrectionLevel: "H",
            width: qrSize,
            margin: qrMargin,
            color: { dark: "#000000", light: "#0000" } 
          }, (err, url) => {
            if (err) {
              console.error(err);
              return;
            }
            setInputValues(prev => ({ ...prev, qr: url }));
          });
        }
      });
    }
  }, [inputValues, detectedVariables, elements]);

  // Generate barcode when source variable changes
  useEffect(() => {
    // Find barcode elements and generate barcode for each based on their source
    const barcodeElements = elements.filter(el => el.name && el.name.includes('{{barcode}}'));
    
    if (barcodeElements.length > 0) {
      barcodeElements.forEach(barcodeElement => {
        const sourceKey = barcodeElement.barcodeSource || 'spaceCode'; // Default to spaceCode
        const sourceValue = inputValues[sourceKey];
        
        if (sourceValue) {
          const barcodeOptions = {
            width: barcodeElement.barcodeWidth || 1,
            height: barcodeElement.barcodeHeight || 50,
            fontSize: barcodeElement.barcodeFontSize || 10,
            margin: barcodeElement.barcodeMargin || 4
          };
          
          const barcodeUrl = generateSpaceBarcode(sourceValue, barcodeOptions);
          setInputValues(prev => ({ ...prev, barcode: barcodeUrl }));
        }
      });
    }
  }, [inputValues, detectedVariables, elements]);

  // Update elements data when input values change
  useEffect(() => {
    setElementsData(inputValues);
  }, [inputValues]);

  const handleInputChange = (key, value) => {
    setInputValues(prev => ({ ...prev, [key]: value }));
  };

  const renderVariableInput = (variable) => {
    const { key, label, placeholder, type } = variable;
    const value = inputValues[key] || '';

    if (type === 'qr') {
      // QR code is auto-generated, show read-only info
      const qrElements = elements.filter(el => el.name && el.name.includes('{{qr}}'));
      const sourceKey = qrElements.length > 0 ? (qrElements[0].qrSource || 'spaceCode') : 'spaceCode';
      const sourceVariable = VARIABLE_DEFINITIONS[sourceKey];
      
      return (
        <div key={key}>
          <label className="block text-sm font-medium mb-1">{label}</label>
          <div className="p-2 bg-gray-100 border-round text-sm text-600">
            <i className="pi pi-qrcode mr-2"></i>
            Auto-generated from {sourceVariable?.label || sourceKey}
          </div>
        </div>
      );
    }

    if (type === 'barcode') {
      // Barcode is auto-generated, show read-only info
      const barcodeElements = elements.filter(el => el.name && el.name.includes('{{barcode}}'));
      const sourceKey = barcodeElements.length > 0 ? (barcodeElements[0].barcodeSource || 'spaceCode') : 'spaceCode';
      const sourceVariable = VARIABLE_DEFINITIONS[sourceKey];
      
      return (
        <div key={key}>
          <label className="block text-sm font-medium mb-1">{label}</label>
          <div className="p-2 bg-gray-100 border-round text-sm text-600">
            <i className="pi pi-bars mr-2"></i>
            Auto-generated from {sourceVariable?.label || sourceKey}
          </div>
        </div>
      );
    }

    if (type === 'image') {
      // Image URL input
      return (
        <div key={key}>
          <label className="block text-sm font-medium mb-1">{label}</label>
          <InputText
            value={value}
            onChange={(e) => handleInputChange(key, e.target.value)}
            className="w-full"
            placeholder={placeholder}
          />
          <small className="text-600">Enter image URL or use placeholder</small>
        </div>
      );
    }

    // Regular text input
    return (
      <div key={key}>
        <label className="block text-sm font-medium mb-1">{label}</label>
        <InputText
          value={value}
          onChange={(e) => handleInputChange(key, e.target.value)}
          className="w-full"
          placeholder={placeholder}
        />
      </div>
    );
  };

  const handlePdfSettingChange = (key, value) => {
    setPdfSettings(prev => ({ ...prev, [key]: value }));
  };

  const handlePaperSizeChange = (paperSize) => {
    console.log('Paper size selected:', paperSize);
    
    if (paperSize.value === 'custom') {
      setPdfSettings(prev => ({ 
        ...prev, 
        format: 'custom' 
      }));
    } else {
      const newSettings = {
        ...pdfSettings,
        format: paperSize.value,
        width: paperSize.width,
        height: paperSize.height,
        orientation: paperSize.width > paperSize.height ? 'landscape' : 'portrait'
      };
      
      console.log('Setting new PDF settings:', newSettings);
      setPdfSettings(newSettings);
    }
  };

  const handleOrientationChange = (newOrientation) => {
    setPdfSettings(prev => {
      const newSettings = { ...prev, orientation: newOrientation };
      
      // Swap width and height if orientation changes
      if (
        (prev.orientation === 'portrait' && newOrientation === 'landscape') ||
        (prev.orientation === 'landscape' && newOrientation === 'portrait')
      ) {
        newSettings.width = prev.height;
        newSettings.height = prev.width;
      }
      
      console.log('Orientation changed:', newSettings);
      return newSettings;
    });
  };

  const calculateScaleFactors = () => {
    // Calculate scale factors to maintain proportions when changing PDF size
    const scaleX = pdfSettings.width / pageSize.width;
    const scaleY = pdfSettings.height / pageSize.height;
    
    // Use uniform scaling to prevent distortion
    const uniformScale = Math.min(scaleX, scaleY);
    
    console.log('Scale factors:', { scaleX, scaleY, uniformScale, pdfSettings, pageSize });
    
    return { scaleX: uniformScale, scaleY: uniformScale };
  };

  const scaleElement = (element, scaleX, scaleY) => {
    const scaled = { ...element };
    
    // Scale position
    scaled.x = element.x * scaleX;
    scaled.y = element.y * scaleY;
    
    if (element.type === 'text') {
      // Scale font size
      scaled.fontSize = Math.max(8, Math.round(element.fontSize * scaleX));
    } else if (element.type === 'image') {
      // Scale image dimensions
      scaled.width = element.width * scaleX;
      scaled.height = element.height * scaleY;
      
      // Scale border properties
      if (element.borderRadius) {
        scaled.borderRadius = element.borderRadius * scaleX;
      }
      if (element.borderWidth) {
        scaled.borderWidth = element.borderWidth * scaleX;
      }
    }
    
    return scaled;
  };

  const handleDownload = async () => {
    setIsGenerating(true);
    
    try {
      console.log('PDF Settings:', pdfSettings);
      console.log('Page Size:', pageSize);
      
      // Validate PDF settings
      if (!pdfSettings.width || !pdfSettings.height || pdfSettings.width <= 0 || pdfSettings.height <= 0) {
        console.error('Invalid PDF dimensions:', pdfSettings);
        alert('Invalid PDF dimensions. Please check your settings.');
        setIsGenerating(false);
        return;
      }
      
      const pdf = new jsPDF({
        orientation: pdfSettings.orientation,
        unit: pdfSettings.unit,
        format: [pdfSettings.width, pdfSettings.height],
      });

      console.log('PDF created with dimensions:', pdfSettings.width, 'x', pdfSettings.height);

      // Add background color
      pdf.setFillColor(pageSize.bgColor);
      pdf.rect(0, 0, pdfSettings.width, pdfSettings.height, "F");

      // Add background image if it exists
      if (pageSize.bgImage) {
        const addBackgroundImage = (imageData) => {
          pdf.addImage(imageData, "PNG", 0, 0, pdfSettings.width, pdfSettings.height);
        };

        if (pageSize.bgImage.startsWith("data:image")) {
          // Base64 image
          addBackgroundImage(pageSize.bgImage);
        } else {
          // URL image - for now just log, can be enhanced with proper image loading
          console.log("Background image URL:", pageSize.bgImage);
        }
      }

      // Calculate scaling factors
      const { scaleX, scaleY } = calculateScaleFactors();

      const addElementToPdf = (el) => {
        return new Promise(async (resolve) => {
          // Scale the element for PDF output
          const scaledEl = scaleElement(el, scaleX, scaleY);
          
          if (scaledEl.type === "text") {
            let content = scaledEl.content || " ";
            if (typeof content !== "string") {
              content = content.toString();
            }
            
            const fontSize = scaledEl.fontSize && !isNaN(scaledEl.fontSize) ? scaledEl.fontSize : 12;
            const x = pxToMm(scaledEl.x);
            const y = pxToMm(scaledEl.y);
            
            // Check if text contains Turkish or other special characters
            if (hasSpecialCharacters(content)) {
              try {
                // Render text as image to preserve Turkish characters
                const { dataURL, width, height } = await renderTextAsImage(
                  content, 
                  fontSize, 
                  scaledEl.fontFamily || 'Arial',
                  scaledEl.fontWeight || 'normal',
                  scaledEl.color || '#000000'
                );
                
                // Add the text as an image
                if (scaledEl.rotation && scaledEl.rotation !== 0) {
                  const rotatedImage = await rotateImage(dataURL, scaledEl.rotation, width, height);
                  pdf.addImage(rotatedImage, "PNG", x, y, pxToMm(width), pxToMm(height));
                } else {
                  pdf.addImage(dataURL, "PNG", x, y, pxToMm(width), pxToMm(height));
                }
              } catch (error) {
                console.error('Error rendering text as image:', error);
                // Fallback to regular text rendering
                pdf.setFont(scaledEl.fontFamily || "helvetica", scaledEl.fontWeight || "normal");
                pdf.setFontSize(pxToPt(fontSize));
                pdf.text(content, x, y + pxToMm(fontSize));
              }
            } else {
              // Use regular PDF text rendering for standard characters
              pdf.setFont(scaledEl.fontFamily || "helvetica", scaledEl.fontWeight || "normal");
              pdf.setFontSize(pxToPt(fontSize));

              // Calculate the maximum width for text wrapping in mm
              const maxWidth = scaledEl.width ? pxToMm(scaledEl.width) : pdfSettings.width - x;
              const maxHeight = scaledEl.height ? pxToMm(scaledEl.height) : undefined;
              
              // Split text into lines that fit within the container
              const lines = pdf.splitTextToSize(content, maxWidth);
              
              // Calculate text dimensions
              const lineHeight = pxToMm(fontSize) * 1.4;
              const totalTextHeight = lines.length * lineHeight;
              
              // Calculate starting Y position based on vertical alignment
              let startY = y;
              const textAlign = scaledEl.textAlign || 'left';
              const verticalAlign = scaledEl.verticalAlign || 'top';
              
              if (maxHeight) {
                if (verticalAlign === 'middle') {
                  startY += (maxHeight - totalTextHeight) / 2;
                } else if (verticalAlign === 'bottom') {
                  startY += maxHeight - totalTextHeight;
                }
              }
              
              // Add each line with proper alignment
              lines.forEach((line, index) => {
                const lineY = startY + (index * lineHeight) + pxToMm(fontSize);
                
                // Calculate X position based on text alignment
                let lineX = x;
                if (textAlign === 'center') {
                  const textWidth = pdf.getTextWidth(line);
                  lineX += (maxWidth - textWidth) / 2;
                } else if (textAlign === 'right') {
                  const textWidth = pdf.getTextWidth(line);
                  lineX += maxWidth - textWidth;
                }
                
                pdf.text(line, lineX, lineY);
              });
            }
            
            resolve();
          } else if (scaledEl.type === "image") {
            const addImageToPdf = (imageData) => {
              const width = scaledEl.width;
              const height = scaledEl.height;
              const x = pxToMm(scaledEl.x);
              const y = pxToMm(scaledEl.y);
              const rotation = scaledEl.rotation || 0;
              
              if (rotation !== 0) {
                // Create a canvas to rotate the image
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const img = new Image();
                
                img.onload = () => {
                  // Keep the original dimensions for the rotated image
                  // This ensures it stays in the same position as in the preview
                  canvas.width = width;
                  canvas.height = height;
                  
                  // Move to center, rotate, then draw
                  ctx.translate(width / 2, height / 2);
                  ctx.rotate((rotation * Math.PI) / 180);
                  ctx.drawImage(img, -width / 2, -height / 2, width, height);
                  
                  // Get rotated image as base64
                  const rotatedImageData = canvas.toDataURL('image/png');
                  
                  // Add rotated image to PDF with original dimensions
                  pdf.addImage(rotatedImageData, "PNG", x, y, pxToMm(width), pxToMm(height));
                  resolve();
                };
                
                img.onerror = () => {
                  console.error('Failed to load image for rotation');
                  // Fallback: add image without rotation
                  pdf.addImage(imageData, "PNG", x, y, pxToMm(width), pxToMm(height));
                  resolve();
                };
                
                img.src = imageData;
              } else {
                // No rotation, add image normally
                pdf.addImage(imageData, "PNG", x, y, pxToMm(width), pxToMm(height));
                resolve();
              }
            };

            if (scaledEl.content && (scaledEl.content.startsWith("data:image") || scaledEl.content.startsWith("http"))) {
              // Base64 image or URL - convert URL to base64 first
              if (scaledEl.content.startsWith("http")) {
                // Load external image and convert to base64
                const img = new Image();
                img.crossOrigin = 'anonymous';
                
                img.onload = () => {
                  const canvas = document.createElement('canvas');
                  canvas.width = img.width;
                  canvas.height = img.height;
                  const ctx = canvas.getContext('2d');
                  ctx.drawImage(img, 0, 0);
                  const base64 = canvas.toDataURL('image/png');
                  addImageToPdf(base64);
                };
                
                img.onerror = () => {
                  console.error('Failed to load image:', scaledEl.content);
                  // Draw placeholder rectangle
                  pdf.setFillColor(200, 200, 200);
                  pdf.rect(pxToMm(scaledEl.x), pxToMm(scaledEl.y), pxToMm(scaledEl.width), pxToMm(scaledEl.height), "F");
                  resolve();
                };
                
                img.src = scaledEl.content;
              } else {
                // Already base64
                addImageToPdf(scaledEl.content);
              }
            } else {
              // For placeholder images or empty content
              pdf.setFillColor(200, 200, 200);
              pdf.rect(pxToMm(scaledEl.x), pxToMm(scaledEl.y), pxToMm(scaledEl.width), pxToMm(scaledEl.height), "F");
              resolve();
            }
          }
        });
      };

      // Replace variables in elements
      const processedElements = elements.map((el) => {
        if (el.type === "text") {
          let content = el.content;
          // Replace variables like {{name}}, {{title}}, etc.
          Object.keys(elementsData).forEach(key => {
            content = content.replace(new RegExp(`{{${key}}}`, 'g'), elementsData[key] || '');
          });
          return { ...el, content };
        } else if (el.type === "image") {
          let content = el.content;
          const variableName = el.name?.replace("{{", "").replace("}}", "");
          if (variableName && elementsData[variableName]) {
            content = elementsData[variableName];
          }
          return { ...el, content };
        }
        return el;
      });

      // Sort elements by zIndex before adding them to the PDF
      const sortedElements = [...processedElements].sort((a, b) => a.zIndex - b.zIndex);

      for (const el of sortedElements) {
        await addElementToPdf(el);
      }

      // Generate filename with timestamp and size info
      const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
      const sizeInfo = pdfSettings.format !== 'custom' ? pdfSettings.format : `${pdfSettings.width}x${pdfSettings.height}mm`;
      pdf.save(`id-card-${sizeInfo}-${timestamp}.pdf`);
      
    } catch (error) {
      console.error("Error generating PDF:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadZPL = () => {
    setIsGenerating(true);
    
    try {
      // Map input values to space data structure expected by ZPL generator
      // This ensures all variable names are included properly
      const spaceData = {
        spaceName: inputValues.spaceName || '',
        spaceCode: inputValues.spaceCode || '',
        spaceKey: inputValues.spaceKey || '',
        architecturalCode: inputValues.architecturalCode || '',
        architecturalName: inputValues.architecturalName || '',
        description: inputValues.description || '',
        grossArea: inputValues.grossArea || '',
        netArea: inputValues.netArea || '',
        usableHeight: inputValues.usableHeight || '',
        floor: inputValues.floor || '',
        floorCode: inputValues.floorCode || '',
        block: inputValues.block || '',
        blockCode: inputValues.blockCode || '',
        building: inputValues.building || '',
        buildingCode: inputValues.buildingCode || '',
        roomTag: inputValues.roomTag || '',
        phoneNumbers: inputValues.phoneNumbers || '',
        usage: inputValues.usage || '',
        status: inputValues.status || '',
        spaceType: inputValues.spaceType || '',
        capacity: inputValues.capacity || '',
        area: inputValues.area || inputValues.netArea || '',
        department: inputValues.department || '',
        // Include all other input values
        ...inputValues
      };
      
      // Generate ZPL
      const zplContent = generateSpaceStickerZpl(elements, pageSize, spaceData);
      
      // Download ZPL file
      const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
      downloadZpl(zplContent, `sticker-${timestamp}.zpl`);
      
    } catch (error) {
      console.error("Error generating ZPL:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadClick = () => {
    if (format === 'PDF') {
      handleDownload();
    } else if (format === 'ZPL') {
      handleDownloadZPL();
    }
  };

  const dialogFooter = (
    <div className="flex justify-content-between align-items-center">
      <div className="flex align-items-center gap-2">
        <Button 
          label="Close" 
          icon="pi pi-times"
          onClick={onHide} 
          className="p-button-text"
        />
        <Button 
          icon="pi pi-question-circle" 
          className="p-button-text p-button-sm"
          onClick={(e) => helpPanelRef.current.toggle(e)}
          tooltip="Keyboard shortcuts help"
          tooltipOptions={{ position: 'top' }}
        />
      </div>
      <Button 
        label={isGenerating ? "Generating..." : `Download ${format}`}
        icon={isGenerating ? "pi pi-spin pi-spinner" : "pi pi-download"}
        onClick={handleDownloadClick}
        disabled={isGenerating}
        className="p-button-success"
      />
    </div>
  );

  return (
    <>
      <Dialog
        visible={visible}
        onHide={onHide}
        header="Download ID Card"
        style={{ width: '90vw', maxWidth: '1200px' }}
        footer={dialogFooter}
        modal
        maximizable
      >
        <div className="grid">
          {/* Left Panel - Form */}
          <div className="col-12 md:col-4">
            <Card title="Employee Information" className="h-full">
              <div className="flex flex-column gap-3">
                {/* Format Selection */}
                <div>
                  <label className="block text-sm font-medium mb-2">Export Format</label>
                  <SelectButton 
                    value={format} 
                    onChange={(e) => setFormat(e.value)} 
                    options={formatOptions}
                    disabled={isGenerating}
                    optionLabel="label"
                    className="w-full"
                  />
                  <small className="text-600 block mt-2">
                    {format === 'PDF' && (
                      <span><i className="pi pi-info-circle mr-1"></i>PDF: Full color printing support</span>
                    )}
                    {format === 'ZPL' && (
                      <span><i className="pi pi-info-circle mr-1"></i>ZPL: For Zebra label printers</span>
                    )}
                  </small>
                </div>
                
                <Divider />
                
                {disableVariableInputs ? (
                  // Show message when variable inputs are disabled
                  <div className="text-center p-4">
                    <i className="pi pi-info-circle text-6xl text-300 mb-3"></i>
                    <h4 className="text-500">Template Preview Mode</h4>
                    <p className="text-600 m-0">
                      This template is being previewed with sample data. 
                      Variable inputs are disabled in this mode.
                    </p>
                  </div>
                ) : detectedVariables.length > 0 ? (
                  <>
                    {detectedVariables.map(variable => renderVariableInput(variable))}
                    
                    {detectedVariables.some(v => v.key === 'qr') && (
                      <>
                        <Divider />
                        <div className="text-center">
                          <Button
                            label="Regenerate QR Code"
                            icon="pi pi-qrcode"
                            onClick={() => {
                              const qrElements = elements.filter(el => el.name && el.name.includes('{{qr}}'));
                              if (qrElements.length > 0) {
                                const qrElement = qrElements[0];
                                const sourceKey = qrElement.qrSource || 'spaceCode';
                                const sourceValue = inputValues[sourceKey];
                                
                                if (sourceValue) {
                                  const qrSize = qrElement.qrSize || 128;
                                  const qrMargin = qrElement.qrMargin || 4;
                                  
                                  QRCode.toDataURL(sourceValue, { 
                                    errorCorrectionLevel: "H",
                                    width: qrSize,
                                    margin: qrMargin,
                                    color: { dark: "#000000", light: "#0000" } 
                                  }, (err, url) => {
                                    if (!err) {
                                      setInputValues(prev => ({ ...prev, qr: url }));
                                    }
                                  });
                                }
                              }
                            }}
                            className="p-button-outlined p-button-sm"
                          />
                        </div>
                      </>
                    )}
                    
                    {detectedVariables.some(v => v.key === 'barcode') && (
                      <>
                        <Divider />
                        <div className="text-center">
                          <Button
                            label="Regenerate Barcode"
                            icon="pi pi-bars"
                            onClick={() => {
                              const barcodeElements = elements.filter(el => el.name && el.name.includes('{{barcode}}'));
                              if (barcodeElements.length > 0) {
                                const barcodeElement = barcodeElements[0];
                                const sourceKey = barcodeElement.barcodeSource || 'spaceCode';
                                const sourceValue = inputValues[sourceKey];
                                
                                if (sourceValue) {
                                  const barcodeOptions = {
                                    width: barcodeElement.barcodeWidth || 1,
                                    height: barcodeElement.barcodeHeight || 50,
                                    fontSize: barcodeElement.barcodeFontSize || 10,
                                    margin: barcodeElement.barcodeMargin || 4
                                  };
                                  
                                  const barcodeUrl = generateSpaceBarcode(sourceValue, barcodeOptions);
                                  setInputValues(prev => ({ ...prev, barcode: barcodeUrl }));
                                }
                              }
                            }}
                            className="p-button-outlined p-button-sm"
                          />
                        </div>
                      </>
                    )}
                  </>
                ) : !disableVariableInputs ? (
                  <div className="text-center p-4">
                    <i className="pi pi-info-circle text-6xl text-300 mb-3"></i>
                    <h4 className="text-500">No Variables Detected</h4>
                    <p className="text-600 m-0">
                      Add variable placeholders like {'{{name}}'} or {'{{title}}'} to your design to see input fields here.
                    </p>
                  </div>
                ) : null}
                
                {format === 'PDF' && (
                  <>
                    <Divider />
                    
                    <Accordion multiple activeIndex={[0]}>
                      <AccordionTab header={
                        <div className="flex align-items-center gap-2">
                          <i className="pi pi-file-pdf text-red-500"></i>
                          <span>PDF Export Settings</span>
                        </div>
                      }>
                    <div className="flex flex-column gap-3">
                      <div>
                        <label className="block text-sm font-medium mb-1">Paper Size</label>
                        <Dropdown
                          value={pdfSettings.format}
                          options={PAPER_SIZES}
                          onChange={(e) => {
                            const selectedPaper = PAPER_SIZES.find(p => p.value === e.value);
                            if (selectedPaper) {
                              handlePaperSizeChange(selectedPaper);
                            }
                          }}
                          optionLabel="label"
                          optionValue="value"
                          className="w-full"
                          placeholder="Select paper size"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-1">Orientation</label>
                        <Dropdown
                          value={pdfSettings.orientation}
                          options={ORIENTATION_OPTIONS}
                          onChange={(e) => handleOrientationChange(e.value)}
                          optionLabel="label"
                          optionValue="value"
                          className="w-full"
                          placeholder="Select orientation"
                        />
                      </div>
                      
                      {pdfSettings.format === 'custom' && (
                        <div className="grid">
                          <div className="col-6">
                            <label className="block text-sm font-medium mb-1">Width (mm)</label>
                            <InputNumber
                              value={pdfSettings.width}
                              onValueChange={(e) => handlePdfSettingChange('width', e.value)}
                              mode="decimal"
                              min={10}
                              max={500}
                              className="w-full"
                            />
                          </div>
                          <div className="col-6">
                            <label className="block text-sm font-medium mb-1">Height (mm)</label>
                            <InputNumber
                              value={pdfSettings.height}
                              onValueChange={(e) => handlePdfSettingChange('height', e.value)}
                              mode="decimal"
                              min={10}
                              max={500}
                              className="w-full"
                            />
                          </div>
                        </div>
                      )}
                      
                      <div className="text-center p-2 bg-blue-50 border-round">
                        <small className="text-blue-700">
                          <i className="pi pi-info-circle mr-1"></i>
                          Elements will be scaled to fit the new size
                        </small>
                      </div>
                    </div>
                  </AccordionTab>
                </Accordion>
                  </>
                )}
                
                {detectedVariables.length > 0 && (
                  <>
                    <Divider />
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-0">
                        Preview updates automatically as you type
                      </p>
                    </div>
                  </>
                )}
              </div>
            </Card>
          </div>
          
          {/* Right Panel - Preview */}
          <div className="col-12 md:col-8">
            <Card title={
              <div className="flex justify-content-between align-items-center">
                <span>Preview</span>
                <div className="text-sm text-600">
                  PDF Size: {pdfSettings.width} × {pdfSettings.height} mm ({pdfSettings.orientation})
                </div>
              </div>
            } className="h-full">
              <div className="flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                <Canvas
                  elements={elements.map((el) => {
                    if (el.type === "text") {
                      let content = el.content;
                      Object.keys(elementsData).forEach(key => {
                        content = content.replace(new RegExp(`{{${key}}}`, 'g'), elementsData[key] || '');
                      });
                      return { ...el, content };
                    } else if (el.type === "image") {
                      let content = el.content;
                      const variableName = el.name?.replace("{{", "").replace("}}", "");
                      if (variableName && elementsData[variableName]) {
                        content = elementsData[variableName];
                      }
                      return { ...el, content };
                    }
                    return el;
                  }).map((el) => {
                    // Scale elements for PDF preview
                    const { scaleX, scaleY } = calculateScaleFactors();
                    return scaleElement(el, scaleX, scaleY);
                  })}
                  pageSize={{
                    ...pdfSettings,
                    bgColor: pageSize.bgColor,
                    bgImage: pageSize.bgImage
                  }}
                  setSelectedElement={() => {}}
                  zoom={1}
                  showGuidelines={false}
                  draggable={false}
                />
              </div>
            </Card>
          </div>
        </div>
      </Dialog>

      {/* Keyboard Shortcuts Help Panel */}
      <OverlayPanel ref={helpPanelRef} showCloseIcon style={{ width: '350px' }}>
        <div className="p-3">
          <h5 className="mt-0 mb-3 text-primary flex align-items-center">
            <i className="pi pi-keyboard mr-2"></i>
            Keyboard Shortcuts
          </h5>
          
          <div className="flex flex-column gap-2 text-sm">
            <div className="flex justify-content-between align-items-center p-2 bg-gray-100 border-round">
              <span><strong>+</strong> or <strong>=</strong></span>
              <span className="text-600">Increase size/font</span>
            </div>
            
            <div className="flex justify-content-between align-items-center p-2 bg-gray-100 border-round">
              <span><strong>-</strong> or <strong>_</strong></span>
              <span className="text-600">Decrease size/font</span>
            </div>
            
            <div className="flex justify-content-between align-items-center p-2 bg-gray-100 border-round">
              <span><strong>Delete/Backspace</strong></span>
              <span className="text-600">Delete element</span>
            </div>
            
            <div className="flex justify-content-between align-items-center p-2 bg-gray-100 border-round">
              <span><strong>Arrow Keys</strong></span>
              <span className="text-600">Move 1px</span>
            </div>
            
            <div className="flex justify-content-between align-items-center p-2 bg-gray-100 border-round">
              <span><strong>Shift + Arrows</strong></span>
              <span className="text-600">Move 10px</span>
            </div>
            
            <Divider className="my-2" />
            
            <div className="flex justify-content-between align-items-center p-2 bg-blue-50 border-round">
              <span><strong>Ctrl + C</strong></span>
              <span className="text-600">Copy element</span>
            </div>
            
            <div className="flex justify-content-between align-items-center p-2 bg-blue-50 border-round">
              <span><strong>Ctrl + V</strong></span>
              <span className="text-600">Paste element</span>
            </div>
            
            <div className="flex justify-content-between align-items-center p-2 bg-blue-50 border-round">
              <span><strong>Ctrl + D</strong></span>
              <span className="text-600">Duplicate element</span>
            </div>
          </div>
          
          <Divider className="my-3" />
          
          <div className="text-center">
            <p className="text-xs text-500 m-0">
              💡 Tip: Select an element first to use these shortcuts
            </p>
          </div>
        </div>
      </OverlayPanel>
    </>
  );
};

export default DownloadViewer;
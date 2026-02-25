import jsPDF from "jspdf";
import { Accordion, AccordionTab } from 'primereact/accordion';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Dialog } from 'primereact/dialog';
import { Divider } from 'primereact/divider';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import { OverlayPanel } from 'primereact/overlaypanel';
import QRCode from "qrcode";
import React, { useEffect, useState } from "react";
import { useTranslation } from 'react-i18next';
import {
  ORIENTATION_OPTIONS,
  PAPER_SIZES,
  createInitialPdfSettings,
  extractVariablesFromElements,
  pxToMm,
  pxToPt
} from '../constants';
import { generateEmployeeBarcode } from '../utils/barcodeGenerator';
import Canvas from "./Canvas";

/**
 * DownloadViewer Component
 * @param {Object} props
 * @param {boolean} props.visible - Dialog visibility state
 * @param {Function} props.onHide - Callback when dialog is hidden
 * @param {Array} props.elements - Template elements to render
 * @param {Object} props.pageSize - Page size configuration
 * @param {boolean} [props.disableVariableInputs=false] - Whether to disable variable inputs
 * @param {Object} [props.employeeData=null] - Employee data to populate template
 */
const DownloadViewer = ({ visible, onHide, elements, pageSize, disableVariableInputs = false, employeeData = null }) => {
  const { t } = useTranslation('common');
  const [elementsData, setElementsData] = useState({});
  const [inputValues, setInputValues] = useState({});
  const [isGenerating, setIsGenerating] = useState(false);
  const helpPanelRef = React.useRef(null);
  const [detectedVariables, setDetectedVariables] = useState([]);

  // PDF export settings
  const [pdfSettings, setPdfSettings] = useState(() => createInitialPdfSettings(pageSize));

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
      const width = Math.ceil(metrics.width) + 10; // Add padding
      const height = Math.ceil(fontSize * 1.5); // Height based on font size

      // Set canvas size
      canvas.width = width;
      canvas.height = height;

      // Re-set font after canvas resize (canvas resize clears state)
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

  // Helper function to check if text contains special characters (Turkish, Arabic, etc.)
  const hasSpecialCharacters = (text) => {
    // Turkish characters: ı, ğ, ü, ş, ö, ç, İ, Ğ, Ü, Ş, Ö, Ç
    const turkishRegex = /[ığüşöçİĞÜŞÖÇ]/;
    // Add other special character checks as needed
    return turkishRegex.test(text);
  };

  // Helper function to load an image from URL and convert to data URL
  const loadImageFromUrl = (url) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous'; // Enable CORS for external images
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { alpha: true }); // Ensure alpha channel is preserved
        canvas.width = img.width;
        canvas.height = img.height;
        // Clear canvas to ensure transparency (don't fill with any color)
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        try {
          // Use PNG format to preserve transparency
          const dataURL = canvas.toDataURL('image/png');
          resolve(dataURL);
        } catch (error) {
          reject(error);
        }
      };
      img.onerror = () => {
        reject(new Error('Failed to load image from URL'));
      };
      img.src = url;
    });
  };

  // Helper function to rotate an image using canvas
  const rotateImage = (imageData, angle, originalWidth, originalHeight) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { alpha: true }); // Ensure alpha channel is preserved

        // Convert angle to radians
        const angleRad = (angle * Math.PI) / 180;

        // Calculate new canvas size to fit rotated image
        const cos = Math.abs(Math.cos(angleRad));
        const sin = Math.abs(Math.sin(angleRad));
        const newWidth = originalWidth * cos + originalHeight * sin;
        const newHeight = originalWidth * sin + originalHeight * cos;

        canvas.width = newWidth;
        canvas.height = newHeight;

        // Clear canvas to ensure transparency (don't fill with any color)
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Translate to center, rotate, and draw
        ctx.translate(newWidth / 2, newHeight / 2);
        ctx.rotate(angleRad);
        ctx.drawImage(img, -originalWidth / 2, -originalHeight / 2, originalWidth, originalHeight);

        // Convert back to data URL with PNG format to preserve transparency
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
      const detectedVars = extractVariablesFromElements(elements, t);
      setDetectedVariables(detectedVars);

      // Initialize input values with default values for detected variables
      const initialValues = {};
      detectedVars.forEach(variable => {
        initialValues[variable.key] = variable.defaultValue;
      });

      // If employeeData is provided, populate with real data
      if (employeeData) {
        // Map employee data to variables
        if (employeeData.pid) initialValues.pid = employeeData.pid;
        if (employeeData.firstName || employeeData.lastName) {
          initialValues.name = `${employeeData.firstName || ''} ${employeeData.lastName || ''}`.trim();
        }
        if (employeeData.jobTitle) initialValues.title = employeeData.jobTitle;
        if (employeeData.employeeCategoryStr) initialValues.department = employeeData.employeeCategoryStr;
        if (employeeData.email) initialValues.email = employeeData.email;
        if (employeeData.phone) initialValues.phone = employeeData.phone;
        // Map image from imageOfEmployee array
        if (employeeData.imageOfEmployee && employeeData.imageOfEmployee.length > 0 && employeeData.imageOfEmployee[0]?.url) {
          initialValues.photo = employeeData.imageOfEmployee[0].url;
        }
        // Add more mappings as needed
      }

      setInputValues(initialValues);
    }
  }, [elements, employeeData, t]);

  // Generate QR code when PID changes (only if pid is detected)
  useEffect(() => {
    if (inputValues.pid && detectedVariables.some(v => v.key === 'pid')) {
      QRCode.toDataURL(inputValues.pid, {
        errorCorrectionLevel: "H",
        color: { dark: "#000000", light: "#0000" }
      }, (err, url) => {
        if (err) {
          console.error(err);
          return;
        }
        setInputValues(prev => ({ ...prev, qr: url }));
      });
    }
  }, [inputValues.pid, detectedVariables]);

  // Generate barcode when PID changes (only if barcode is detected)
  useEffect(() => {
    if (inputValues.pid && detectedVariables.some(v => v.key === 'pid')) {
      // Find barcode elements to get their settings
      const barcodeElements = elements.filter(el => el.name && el.name.includes('{{barcode}}'));

      if (barcodeElements.length > 0) {
        const barcodeElement = barcodeElements[0]; // Use first barcode element settings
        const barcodeOptions = {
          width: barcodeElement.barcodeWidth || 1,
          height: barcodeElement.barcodeHeight || 50,
          fontSize: barcodeElement.barcodeFontSize || 10,
          margin: barcodeElement.barcodeMargin || 4
        };

        const barcodeUrl = generateEmployeeBarcode(inputValues.pid, barcodeOptions);
        setInputValues(prev => ({ ...prev, barcode: barcodeUrl }));
      }
    }
  }, [inputValues.pid, detectedVariables, elements]);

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
      return (
        <div key={key}>
          <label className="block text-sm font-medium mb-1">{label}</label>
          <div className="p-2 bg-gray-100 border-round text-sm text-600">
            <i className="pi pi-qrcode mr-2"></i>
            Auto-generated from Employee ID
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
      console.log('Elements Data:', elementsData);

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

      // Calculate scaling factors - use original pageSize for proper scaling
      const scaleX = pdfSettings.width / pageSize.width;
      const scaleY = pdfSettings.height / pageSize.height;
      const uniformScale = Math.min(scaleX, scaleY);

      console.log('Scale factors for PDF:', { scaleX, scaleY, uniformScale });

      const addElementToPdf = (el) => {
        return new Promise(async (resolve) => {
          // Scale the element for PDF output
          const scaledEl = scaleElement(el, uniformScale, uniformScale);

          console.log('Processing element for PDF:', el.type, el.name || el.content?.substring(0, 20));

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
                  const rotation = scaledEl.rotation;
                  const normalizedRotation = ((rotation % 360) + 360) % 360;
                  const is90or270 = normalizedRotation === 90 || normalizedRotation === 270;

                  // Use element dimensions for position calculation, but text image dimensions for rendering
                  const elWidth = scaledEl.width || width;
                  const elHeight = scaledEl.height || height;

                  let imgWidth = width;
                  let imgHeight = height;
                  let imgX = scaledEl.x;
                  let imgY = scaledEl.y;

                  // For 90° or 270° rotations, adjust position based on element dimensions
                  if (is90or270) {
                    const centerX = imgX + elWidth / 2;
                    const centerY = imgY + elHeight / 2;
                    [imgWidth, imgHeight] = [imgHeight, imgWidth];
                    imgX = centerX - imgWidth / 2;
                    imgY = centerY - imgHeight / 2;
                  }

                  const rotatedImage = await rotateImage(dataURL, rotation, width, height);
                  pdf.addImage(rotatedImage, "PNG", pxToMm(imgX), pxToMm(imgY), pxToMm(imgWidth), pxToMm(imgHeight));
                } else {
                  pdf.addImage(dataURL, "PNG", x, y, pxToMm(width), pxToMm(height));
                }
              } catch (error) {
                console.error('Error rendering text as image:', error);
                // Fallback to regular text rendering
                pdf.setFont(scaledEl.fontFamily || "helvetica", scaledEl.fontWeight || "normal");
                pdf.setFontSize(pxToPt(fontSize));
                const textHeight = pdf.getTextDimensions(content).h;
                const textY = y + pxToMm(fontSize) + textHeight / 3;
                pdf.text(content, x, textY);
              }
            } else {
              // Use regular PDF text rendering for standard characters
              pdf.setFont(scaledEl.fontFamily || "helvetica", scaledEl.fontWeight || "normal");
              pdf.setFontSize(pxToPt(fontSize));

              const textHeight = pdf.getTextDimensions(content).h;
              const textY = y + pxToMm(fontSize) + textHeight / 3;

              // Apply rotation for text if needed
              if (scaledEl.rotation && scaledEl.rotation !== 0) {
                try {
                  pdf.text(content, x, textY, { angle: scaledEl.rotation });
                } catch (error) {
                  console.warn('Text rotation not supported in this jsPDF version, rendering without rotation');
                  pdf.text(content, x, textY);
                }
              } else {
                pdf.text(content, x, textY);
              }
            }
            resolve();
          } else if (scaledEl.type === "image") {
            const addImageToPdf = async (imageData) => {
              const rotation = scaledEl.rotation || 0;
              const normalizedRotation = ((rotation % 360) + 360) % 360; // Normalize to 0-360
              const is90or270 = normalizedRotation === 90 || normalizedRotation === 270;

              let width = scaledEl.width;
              let height = scaledEl.height;
              let x = scaledEl.x;
              let y = scaledEl.y;

              // For 90° or 270° rotations, adjust position and dimensions
              // Rotation happens around center, so we need to recalculate top-left position
              if (is90or270) {
                // Calculate center point
                const centerX = x + width / 2;
                const centerY = y + height / 2;

                // Swap dimensions
                [width, height] = [height, width];

                // Recalculate top-left position to keep center in same place
                x = centerX - width / 2;
                y = centerY - height / 2;
              }

              const pdfX = pxToMm(x);
              const pdfY = pxToMm(y);

              console.log('Adding image to PDF:', { x: pdfX, y: pdfY, width: pxToMm(width), height: pxToMm(height), rotation: scaledEl.rotation, is90or270 });

              // Apply rotation for images if needed
              if (rotation !== 0) {
                try {
                  // Rotate the image using canvas before adding to PDF
                  // Use original dimensions for rotation calculation
                  const rotatedImage = await rotateImage(imageData, rotation, scaledEl.width, scaledEl.height);
                  pdf.addImage(rotatedImage, "PNG", pdfX, pdfY, pxToMm(width), pxToMm(height));
                } catch (error) {
                  console.error('Error rotating image:', error);
                  // Fallback: add image without rotation
                  pdf.addImage(imageData, "PNG", pdfX, pdfY, pxToMm(width), pxToMm(height));
                }
              } else {
                pdf.addImage(imageData, "PNG", pdfX, pdfY, pxToMm(width), pxToMm(height));
              }
              resolve();
            };

            if (scaledEl.content) {
              let imageData = scaledEl.content;

              // If it's a URL (not a data URL), load it first
              if (!imageData.startsWith("data:image") && (imageData.startsWith("http://") || imageData.startsWith("https://"))) {
                try {
                  imageData = await loadImageFromUrl(imageData);
                  addImageToPdf(imageData);
                } catch (error) {
                  console.error('Error loading image from URL:', error);
                  // Fallback: draw a placeholder rectangle
                  pdf.setFillColor(200, 200, 200);
                  pdf.rect(pxToMm(scaledEl.x), pxToMm(scaledEl.y), pxToMm(scaledEl.width), pxToMm(scaledEl.height), "F");
                  resolve();
                }
              } else if (imageData.startsWith("data:image")) {
                // Base64 image
                addImageToPdf(imageData);
              } else {
                // For placeholder images or other formats, use a simple rectangle
                console.warn('Skipping non-base64 image:', scaledEl.name);
                pdf.setFillColor(200, 200, 200);
                pdf.rect(pxToMm(scaledEl.x), pxToMm(scaledEl.y), pxToMm(scaledEl.width), pxToMm(scaledEl.height), "F");
                resolve();
              }
            } else {
              // No content, draw placeholder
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

          // Check if element name contains "profil" and employeeData has image
          if (el.name && el.name.toLowerCase().includes("profil") && employeeData?.imageOfEmployee?.[0]?.url) {
            content = employeeData.imageOfEmployee[0].url;
          } else if (variableName && elementsData[variableName]) {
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


  const handlePrint = async () => {
    setIsGenerating(true);

    try {
      console.log("Generating PDF for manual print...");

      if (!pdfSettings.width || !pdfSettings.height) {
        alert("Invalid PDF dimensions. Please check your settings.");
        setIsGenerating(false);
        return;
      }

      const pdf = new jsPDF({
        orientation: pdfSettings.orientation,
        unit: pdfSettings.unit,
        format: [pdfSettings.width, pdfSettings.height],
      });

      pdf.setFillColor(pageSize.bgColor);
      pdf.rect(0, 0, pdfSettings.width, pdfSettings.height, "F");


      if (pageSize.bgImage && pageSize.bgImage.startsWith("data:image")) {
        pdf.addImage(pageSize.bgImage, "PNG", 0, 0, pdfSettings.width, pdfSettings.height);
      }

      const scaleX = pdfSettings.width / pageSize.width;
      const scaleY = pdfSettings.height / pageSize.height;
      const uniformScale = Math.min(scaleX, scaleY);

      const processedElements = elements.map((el) => {
        if (el.type === "text") {
          let content = el.content;
          Object.keys(elementsData).forEach((key) => {
            content = content.replace(new RegExp(`{{${key}}}`, "g"), elementsData[key] || "");
          });
          return { ...el, content };
        } else if (el.type === "image") {
          let content = el.content;
          const variableName = el.name?.replace("{{", "").replace("}}", "");

          // Check if element name contains "profil" and employeeData has image
          if (el.name && el.name.toLowerCase().includes("profil") && employeeData?.imageOfEmployee?.[0]?.url) {
            content = employeeData.imageOfEmployee[0].url;
          } else if (variableName && elementsData[variableName]) {
            content = elementsData[variableName];
          }
          return { ...el, content };
        }
        return el;
      });

      const sortedElements = [...processedElements].sort((a, b) => a.zIndex - b.zIndex);

      // PDF içeriği oluştur
      for (const el of sortedElements) {
        const scaledEl = scaleElement(el, uniformScale, uniformScale);

        if (scaledEl.type === "text") {
          let content = scaledEl.content || "";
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
                const rotation = scaledEl.rotation;
                const normalizedRotation = ((rotation % 360) + 360) % 360;
                const is90or270 = normalizedRotation === 90 || normalizedRotation === 270;

                // Use element dimensions for position calculation, but text image dimensions for rendering
                const elWidth = scaledEl.width || width;
                const elHeight = scaledEl.height || height;

                let imgWidth = width;
                let imgHeight = height;
                let imgX = scaledEl.x;
                let imgY = scaledEl.y;

                // For 90° or 270° rotations, adjust position based on element dimensions
                if (is90or270) {
                  const centerX = imgX + elWidth / 2;
                  const centerY = imgY + elHeight / 2;
                  [imgWidth, imgHeight] = [imgHeight, imgWidth];
                  imgX = centerX - imgWidth / 2;
                  imgY = centerY - imgHeight / 2;
                }

                const rotatedImage = await rotateImage(dataURL, rotation, width, height);
                pdf.addImage(rotatedImage, "PNG", pxToMm(imgX), pxToMm(imgY), pxToMm(imgWidth), pxToMm(imgHeight));
              } else {
                pdf.addImage(dataURL, "PNG", x, y, pxToMm(width), pxToMm(height));
              }
            } catch (error) {
              console.error('Error rendering text as image:', error);
              // Fallback to regular text rendering
              pdf.setFont(scaledEl.fontFamily || "helvetica", scaledEl.fontWeight || "normal");
              pdf.setFontSize(pxToPt(fontSize));
              const textY = y + pxToMm(fontSize);
              pdf.text(content, x, textY);
            }
          } else {
            // Use regular PDF text rendering for standard characters
            pdf.setFont(scaledEl.fontFamily || "helvetica", scaledEl.fontWeight || "normal");
            pdf.setFontSize(pxToPt(fontSize));

            const textY = y + pxToMm(fontSize);

            // Apply rotation for text if needed
            if (scaledEl.rotation && scaledEl.rotation !== 0) {
              try {
                pdf.text(content, x, textY, { angle: scaledEl.rotation });
              } catch (error) {
                console.warn('Text rotation not supported, rendering without rotation');
                pdf.text(content, x, textY);
              }
            } else {
              pdf.text(content, x, textY);
            }
          }
        } else if (scaledEl.type === "image" && scaledEl.content) {
          try {
            let imageData = scaledEl.content;

            // If it's a URL (not a data URL), load it first
            if (!imageData.startsWith("data:image") && (imageData.startsWith("http://") || imageData.startsWith("https://"))) {
              try {
                imageData = await loadImageFromUrl(imageData);
              } catch (error) {
                console.error('Error loading image from URL:', error);
                // Fallback: draw a placeholder rectangle
                pdf.setFillColor(200, 200, 200);
                pdf.rect(pxToMm(scaledEl.x), pxToMm(scaledEl.y), pxToMm(scaledEl.width), pxToMm(scaledEl.height), "F");
                continue;
              }
            }

            // Only proceed if we have a valid data URL
            if (imageData.startsWith("data:image")) {
              const rotation = scaledEl.rotation || 0;
              const normalizedRotation = ((rotation % 360) + 360) % 360; // Normalize to 0-360
              const is90or270 = normalizedRotation === 90 || normalizedRotation === 270;

              let width = scaledEl.width;
              let height = scaledEl.height;
              let x = scaledEl.x;
              let y = scaledEl.y;

              // For 90° or 270° rotations, adjust position and dimensions
              // Rotation happens around center, so we need to recalculate top-left position
              if (is90or270) {
                // Calculate center point
                const centerX = x + width / 2;
                const centerY = y + height / 2;

                // Swap dimensions
                [width, height] = [height, width];

                // Recalculate top-left position to keep center in same place
                x = centerX - width / 2;
                y = centerY - height / 2;
              }

              const pdfX = pxToMm(x);
              const pdfY = pxToMm(y);
              const pdfWidth = pxToMm(width);
              const pdfHeight = pxToMm(height);

              // Apply rotation for images if needed
              if (rotation !== 0) {
                try {
                  // Use original dimensions for rotation calculation
                  const rotatedImage = await rotateImage(imageData, rotation, scaledEl.width, scaledEl.height);
                  pdf.addImage(rotatedImage, "PNG", pdfX, pdfY, pdfWidth, pdfHeight);
                } catch (error) {
                  console.error('Error rotating image:', error);
                  pdf.addImage(imageData, "PNG", pdfX, pdfY, pdfWidth, pdfHeight);
                }
              } else {
                pdf.addImage(imageData, "PNG", pdfX, pdfY, pdfWidth, pdfHeight);
              }
            }
          } catch (error) {
            console.error('Error processing image:', error);
            // Fallback: draw a placeholder rectangle
            pdf.setFillColor(200, 200, 200);
            pdf.rect(pxToMm(scaledEl.x), pxToMm(scaledEl.y), pxToMm(scaledEl.width), pxToMm(scaledEl.height), "F");
          }
        }
      }

      // PDF blob oluştur
      const pdfBlob = pdf.output("blob");
      const pdfUrl = URL.createObjectURL(pdfBlob);


      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "none";
      iframe.src = pdfUrl;
      document.body.appendChild(iframe);


      iframe.onload = () => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      };

    } catch (error) {
      console.error("Error generating printable PDF:", error);
    } finally {
      setIsGenerating(false);
    }
  };


  const dialogFooter = (
    <div className="flex justify-content-between align-items-center">
      {/* Sol taraftaki butonlar */}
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

      {/* Sağ taraftaki butonlar */}
      <div className="flex align-items-center gap-2">
        <Button
          label={isGenerating ? "Generating..." : "Download PDF"}
          icon={isGenerating ? "pi pi-spin pi-spinner" : "pi pi-download"}
          onClick={handleDownload}
          disabled={isGenerating}
          className="p-button-success"
        />
        <Button
          label={isGenerating ? "Generating..." : "Print PDF"}
          icon={isGenerating ? "pi pi-spin pi-spinner" : "pi pi-print"}
          onClick={handlePrint}
          disabled={isGenerating}
          className="p-button-success"
        />
      </div>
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

                    {detectedVariables.some(v => v.key === 'qr') && detectedVariables.some(v => v.key === 'pid') && (
                      <>
                        <Divider />
                        <div className="text-center">
                          <Button
                            label="Regenerate QR Code"
                            icon="pi pi-qrcode"
                            onClick={() => {
                              if (inputValues.pid) {
                                QRCode.toDataURL(inputValues.pid, {
                                  errorCorrectionLevel: "H",
                                  color: { dark: "#000000", light: "#0000" }
                                }, (err, url) => {
                                  if (!err) {
                                    setInputValues(prev => ({ ...prev, qr: url }));
                                  }
                                });
                              }
                            }}
                            className="p-button-outlined p-button-sm"
                            disabled={!inputValues.pid}
                          />
                        </div>
                      </>
                    )}

                    {detectedVariables.some(v => v.key === 'barcode') && detectedVariables.some(v => v.key === 'pid') && (
                      <>
                        <Divider />
                        <div className="text-center">
                          <Button
                            label="Regenerate Barcode"
                            icon="pi pi-bars"
                            onClick={() => {
                              if (inputValues.pid) {
                                // Find barcode elements to get their settings
                                const barcodeElements = elements.filter(el => el.name && el.name.includes('{{barcode}}'));

                                if (barcodeElements.length > 0) {
                                  const barcodeElement = barcodeElements[0];
                                  const barcodeOptions = {
                                    width: barcodeElement.barcodeWidth || 1,
                                    height: barcodeElement.barcodeHeight || 50,
                                    fontSize: barcodeElement.barcodeFontSize || 10,
                                    margin: barcodeElement.barcodeMargin || 4
                                  };

                                  const barcodeUrl = generateEmployeeBarcode(inputValues.pid, barcodeOptions);
                                  setInputValues(prev => ({ ...prev, barcode: barcodeUrl }));
                                } else {
                                  const barcodeUrl = generateEmployeeBarcode(inputValues.pid);
                                  setInputValues(prev => ({ ...prev, barcode: barcodeUrl }));
                                }
                              }
                            }}
                            className="p-button-outlined p-button-sm"
                            disabled={!inputValues.pid}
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

                      // Check if element name contains "profil" and employeeData has image
                      if (el.name && el.name.toLowerCase().includes("profil") && employeeData?.imageOfEmployee?.[0]?.url) {
                        content = employeeData.imageOfEmployee[0].url;
                      } else if (variableName && elementsData[variableName]) {
                        content = elementsData[variableName];
                      }
                      return { ...el, content };
                    }
                    return el;
                  })}
                  pageSize={pageSize}
                  setSelectedElement={() => { }}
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
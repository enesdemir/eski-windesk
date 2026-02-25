import React, { useEffect, useState } from "react";
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { ProgressBar } from 'primereact/progressbar';
import { Card } from 'primereact/card';
import { SelectButton } from 'primereact/selectbutton';
import { useTranslation } from 'react-i18next';
import Canvas from "./Canvas";
import jsPDF from "jspdf";
import QRCode from "qrcode";
import { generateComponentBarcode } from '../utils/barcodeGenerator';
import { generateBatchComponentStickersZpl, downloadZpl } from '../utils/zplGenerator';
import { 
  VARIABLE_DEFINITIONS, 
  pxToMm,
  pxToPt,
  mmToPx
} from '../constants';

const BatchDownloadViewer = ({ visible, onHide, elements, pageSize, spaces }) => {
  const { t } = useTranslation(['common']);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentSpace, setCurrentSpace] = useState('');
  const [format, setFormat] = useState('PDF');

  const formatOptions = [
    { label: 'PDF', value: 'PDF', icon: 'pi pi-file-pdf' },
    { label: 'ZPL', value: 'ZPL', icon: 'pi pi-file' }
  ];

  const generatePDFForAllSpaces = async () => {
    setIsGenerating(true);
    setProgress(0);

    try {
      // Create PDF with first page dimensions
      const pdf = new jsPDF({
        unit: "mm",
        format: [pageSize.width, pageSize.height],
        orientation: pageSize.width > pageSize.height ? "landscape" : "portrait",
      });

      let isFirstPage = true;

      for (let i = 0; i < spaces.length; i++) {
        const space = spaces[i];
        setCurrentSpace(space.name || '');
        setProgress(Math.round(((i + 1) / spaces.length) * 100));

        // Prepare space/component data - use ALL properties from the object directly
        // This allows both space and component data to work
        const spaceData = {
          // First, include ALL properties from the space/component object as-is
          ...space,
          
          // Then add space-specific aliases for backward compatibility
          spaceName: space.name || '',
          spaceCode: space.code || '',
          spaceKey: space.key || '',
          architecturalCode: space.architecturalCode || '',
          architecturalName: space.architecturalName || '',
          description: space.description || '',
          
          // Areas and dimensions
          grossArea: space.grossArea ? space.grossArea.toString() : '',
          netArea: space.netArea ? space.netArea.toString() : '',
          usableHeight: space.usableHeight ? space.usableHeight.toString() : '',
          
          // Location hierarchy (for spaces)
          floor: space.floorOfSpace?.[0]?.name || '',
          floorCode: space.floorOfSpace?.[0]?.key || '',
          block: space.floorOfSpace?.[0]?.blockOfFloor?.[0]?.name || '',
          blockCode: space.floorOfSpace?.[0]?.blockOfFloor?.[0]?.key || '',
          building: space.floorOfSpace?.[0]?.blockOfFloor?.[0]?.buildingOfBlock?.[0]?.name || '',
          buildingCode: space.floorOfSpace?.[0]?.blockOfFloor?.[0]?.buildingOfBlock?.[0]?.key || '',
          
          // Additional space properties
          roomTag: space.roomTag?.join(', ') || '',
          phoneNumbers: space.phoneNumbers?.join(', ') || '',
          usage: space.usageBySpaceUsageTypes?.[0]?.name || '',
          status: space.statusByFacilityStatuses?.[0]?.name || '',
          
          // Legacy compatibility
          spaceType: space.usageBySpaceUsageTypes?.[0]?.name || '',
          capacity: space.capacity || '',
          area: space.netArea ? space.netArea.toString() : (space.area || ''),
          department: space.department || '',
          
          // Component-specific aliases (for components using this viewer)
          locationCode: space.locationKey || space.code || '',
        };

        console.log('Processing item:', space.name);
        console.log('Data for variables:', spaceData);

        // Generate QR code for this item (space or component)
        const qrElements = elements.filter(el => el.name && el.name.includes('{{qr}}'));
        if (qrElements.length > 0) {
          const qrElement = qrElements[0];
          // Default to appropriate field based on what's available
          const defaultQrSource = spaceData.assetIdentifier ? 'assetIdentifier' : (spaceData.code || 'key');
          const sourceKey = qrElement.qrSource || defaultQrSource;
          const sourceValue = spaceData[sourceKey];
          
          if (sourceValue) {
            const qrSize = qrElement.qrSize || 128;
            const qrMargin = qrElement.qrMargin || 4;
            
            try {
              const qrUrl = await QRCode.toDataURL(sourceValue, {
                errorCorrectionLevel: "H",
                width: qrSize,
                margin: qrMargin,
                color: { dark: "#000000", light: "#0000" }
              });
              spaceData.qr = qrUrl;
            } catch (err) {
              console.error('Error generating QR code:', err);
            }
          }
        }

        // Generate Barcode for this item (space or component)
        const barcodeElements = elements.filter(el => el.name && el.name.includes('{{barcode}}'));
        if (barcodeElements.length > 0) {
          const barcodeElement = barcodeElements[0];
          // Default to appropriate field based on what's available
          const defaultBarcodeSource = spaceData.barCode ? 'barCode' : (spaceData.assetIdentifier ? 'assetIdentifier' : (spaceData.code || 'key'));
          const sourceKey = barcodeElement.barcodeSource || defaultBarcodeSource;
          const sourceValue = spaceData[sourceKey];
          
          if (sourceValue) {
            const barcodeOptions = {
              width: barcodeElement.barcodeWidth || 1,
              height: barcodeElement.barcodeHeight || 50,
              fontSize: barcodeElement.barcodeFontSize || 10,
              margin: barcodeElement.barcodeMargin || 4
            };
            
            spaceData.barcode = generateComponentBarcode(sourceValue, barcodeOptions);
          }
        }

        // Add new page for each space except the first one
        if (!isFirstPage) {
          pdf.addPage([pageSize.width, pageSize.height], pageSize.width > pageSize.height ? "landscape" : "portrait");
        }
        isFirstPage = false;

        // Add background if exists (BEFORE rendering elements)
        if (pageSize.bgImage) {
          try {
            pdf.addImage(
              pageSize.bgImage,
              "PNG",
              0,
              0,
              pageSize.width,
              pageSize.height
            );
          } catch (error) {
            console.error("Error adding background image:", error);
          }
        }

        // Render all elements to PDF for this space (ON TOP of background)
        for (const element of elements) {
          await renderElementToPDF(pdf, element, spaceData);
        }
      }

      // Download the PDF
      pdf.save(`component-stickers-batch-${Date.now()}.pdf`);
      
      setProgress(100);
      setTimeout(() => {
        onHide();
        setIsGenerating(false);
        setProgress(0);
        setCurrentSpace('');
      }, 1000);

    } catch (error) {
      console.error("Error generating PDF:", error);
      setIsGenerating(false);
    }
  };

  const renderElementToPDF = async (pdf, element, spaceData) => {
    const x = pxToMm(element.x);
    const y = pxToMm(element.y);

    if (element.type === "text") {
      // Replace variables in text content
      let content = element.content || "";
      Object.keys(spaceData).forEach(key => {
        const placeholder = `{{${key}}}`;
        if (content.includes(placeholder)) {
          content = content.replace(new RegExp(placeholder, 'g'), spaceData[key] || '');
        }
      });

      // Set text properties
      pdf.setFont(element.fontFamily || "helvetica", element.fontWeight || "normal");
      pdf.setFontSize(pxToPt(element.fontSize));

      // Set text color if available
      if (element.fill) {
        const color = element.fill;
        if (color.startsWith('#')) {
          const r = parseInt(color.slice(1, 3), 16);
          const g = parseInt(color.slice(3, 5), 16);
          const b = parseInt(color.slice(5, 7), 16);
          pdf.setTextColor(r, g, b);
        }
      } else {
        pdf.setTextColor(0, 0, 0); // Default to black
      }

      // Calculate the maximum width for text wrapping in mm
      const maxWidth = element.width ? pxToMm(element.width) : 100;
      const maxHeight = element.height ? pxToMm(element.height) : undefined;
      
      // Split text into lines that fit within the container
      const lines = pdf.splitTextToSize(content, maxWidth);
      
      // Calculate text dimensions
      const lineHeight = pxToMm(element.fontSize) * 1.4; // Line height multiplier
      const totalTextHeight = lines.length * lineHeight;
      
      // Calculate starting Y position based on vertical alignment
      let startY = y;
      const textAlign = element.textAlign || 'left';
      const verticalAlign = element.verticalAlign || 'top';
      
      if (maxHeight) {
        if (verticalAlign === 'middle') {
          startY += (maxHeight - totalTextHeight) / 2;
        } else if (verticalAlign === 'bottom') {
          startY += maxHeight - totalTextHeight;
        }
      }
      
      // Add each line with proper alignment
      lines.forEach((line, index) => {
        const lineY = startY + (index * lineHeight) + pxToMm(element.fontSize);
        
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

    } else if (element.type === "image") {
      let imageUrl = element.content;

      // Replace variables in image name/URL
      if (element.name) {
        Object.keys(spaceData).forEach(key => {
          const placeholder = `{{${key}}}`;
          if (element.name.includes(placeholder) && spaceData[key]) {
            console.log('Replacing image placeholder:', { placeholder, key, hasValue: !!spaceData[key], elementName: element.name });
            imageUrl = spaceData[key];
          }
        });
      }

      console.log('Image rendering:', { 
        hasImageUrl: !!imageUrl, 
        imageUrlType: imageUrl ? (imageUrl.startsWith('data:image') ? 'data:image' : imageUrl.startsWith('http') ? 'http' : 'other') : 'none',
        elementName: element.name 
      });

      if (imageUrl && (imageUrl.startsWith('data:image') || imageUrl.startsWith('http'))) {
        try {
          const imgWidth = pxToMm(element.width);
          const imgHeight = pxToMm(element.height);
          
          pdf.addImage(imageUrl, "PNG", x, y, imgWidth, imgHeight);
          console.log('Image added to PDF successfully:', element.name);
        } catch (error) {
          console.error("Error adding image:", error, element.name);
        }
      } else {
        console.warn('Image skipped - no valid URL:', { imageUrl, elementName: element.name });
      }
    }
  };

  const generateZPLForAllComponents = () => {
    setIsGenerating(true);
    setProgress(0);

    try {
      // Generate ZPL for all components
      const zplContent = generateBatchComponentStickersZpl(elements, pageSize, spaces);
      
      // Download the ZPL file
      downloadZpl(zplContent, `component-stickers-batch-${Date.now()}.zpl`);
      
      setProgress(100);
      setTimeout(() => {
        onHide();
        setIsGenerating(false);
        setProgress(0);
        setCurrentSpace('');
      }, 1000);

    } catch (error) {
      console.error("Error generating ZPL:", error);
      setIsGenerating(false);
    }
  };

  const handleGenerate = () => {
    if (format === 'PDF') {
      generatePDFForAllSpaces();
    } else if (format === 'ZPL') {
      generateZPLForAllComponents();
    }
  };

  const dialogFooter = (
    <div className="flex justify-content-end gap-2">
      <Button
        label={t('Cancel')}
        icon="pi pi-times"
        onClick={() => {
          if (!isGenerating) {
            onHide();
          }
        }}
        disabled={isGenerating}
        className="p-button-text"
      />
      <Button
        label={isGenerating ? t('Generating...') : `${t('Generate All Stickers')} (${format})`}
        icon={isGenerating ? "pi pi-spin pi-spinner" : "pi pi-download"}
        onClick={handleGenerate}
        disabled={isGenerating}
        className="p-button-success"
      />
    </div>
  );

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header={`${t('Batch Generate Stickers')} (${spaces.length} ${t('components')})`}
      style={{ width: '60vw', maxWidth: '800px' }}
      footer={dialogFooter}
      modal
      closable={!isGenerating}
    >
      <div className="flex flex-column gap-4">
        {/* Format Selection */}
        <Card title={t('Export Format')} className="mb-3">
          <div className="flex flex-column gap-3">
            <SelectButton 
              value={format} 
              onChange={(e) => setFormat(e.value)} 
              options={formatOptions}
              disabled={isGenerating}
              optionLabel="label"
              className="w-full"
            />
            <div className="text-sm text-600">
              {format === 'PDF' && (
                <div className="flex align-items-start gap-2">
                  <i className="pi pi-info-circle mt-1"></i>
                  <div>
                    <strong>PDF Format:</strong> Generates a multi-page PDF document with full color support, images, and formatting. Suitable for printing on standard printers.
                  </div>
                </div>
              )}
              {format === 'ZPL' && (
                <div className="flex align-items-start gap-2">
                  <i className="pi pi-info-circle mt-1"></i>
                  <div>
                    <strong>ZPL Format:</strong> Generates Zebra Programming Language commands for direct printing on Zebra label printers. Supports text, barcodes, and QR codes. Note: Images are not included in ZPL export.
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Preview Section */}
        <Card title={t('Preview')} className="mb-3">
          <div className="text-center">
            <p className="text-600">
              {format === 'PDF' 
                ? `${t('A')} ${spaces.length}-${t('page PDF will be generated with one sticker per component')}`
                : `${t('A ZPL file will be generated with')} ${spaces.length} ${t('label commands')}`
              }
            </p>
            <div className="flex justify-content-center mb-3">
              <Canvas
                elements={elements}
                setElements={() => {}}
                pageSize={pageSize}
                setSelectedElement={() => {}}
                selectedElement={null}
                zoom={0.5}
                showGuidelines={false}
                showGrid={false}
                draggable={false}
              />
            </div>
          </div>
        </Card>

        {/* Components List */}
        <Card title={t('Components to Print')}>
          <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
            {spaces.map((space, index) => (
              <div 
                key={index}
                className="flex align-items-center justify-content-between p-2 border-bottom-1 border-200"
              >
                <div className="flex align-items-center gap-2">
                  <i className="pi pi-box text-600"></i>
                  <span>{space.name}</span>
                  {space.assetIdentifier && <span className="text-500 text-sm">({space.assetIdentifier})</span>}
                </div>
                {isGenerating && currentSpace === space.name && (
                  <i className="pi pi-spin pi-spinner text-blue-500"></i>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Progress */}
        {isGenerating && (
          <Card>
            <div className="flex flex-column gap-2">
              <div className="flex justify-content-between align-items-center">
                <span className="font-medium">{t('Generating stickers...')}</span>
                <span className="text-600">{progress}%</span>
              </div>
              <ProgressBar value={progress} showValue={false} />
              <small className="text-600">
                {t('Currently processing')}: {currentSpace}
              </small>
            </div>
          </Card>
        )}
      </div>
    </Dialog>
  );
};

export default BatchDownloadViewer;

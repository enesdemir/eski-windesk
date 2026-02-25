
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Dialog } from 'primereact/dialog';
import { Divider } from 'primereact/divider';
import { FileUpload } from 'primereact/fileupload';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import { ToggleButton } from 'primereact/togglebutton';
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { UploadAnyFile } from '../../functions/FileFunctions';
import { useCreateEmployeeCardTemplatesMutation, useUpdateEmployeeCardTemplatesMutation } from '../../graphql/mutations/employee/employeeCardTemplate.mutation.general.hooks';
import Canvas from "../components/Canvas";
import Controls from "../components/Controls";
import DownloadViewer from "../components/DownloadViewer";
import Sidebar from "../components/Sidebar";
import ToolBar from "../components/ToolBar";
import { generateEmployeeBarcode } from '../utils/barcodeGenerator';


function Editor() {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const location = useLocation();
  const [elements, setElements] = useState([]); // Elements
  const [pageSize, setPageSize] = useState({
    width: 200,
    height: 200,
    orientation: "portrait",
    bgColor: "#ffffff",
    bgImage: "",
  }); // Page size
  const [selectedElement, setSelectedElement] = useState(null);
  const [zoom, setZoom] = useState(1); // Zoom level
  const [showGuidelines, setShowGuidelines] = useState(true); // Guidelines visibility
  const [showGrid, setShowGrid] = useState(false); // Grid visibility
  const [showDownloadViewer, setShowDownloadViewer] = useState(false); // Download viewer visibility
  const [showSaveDialog, setShowSaveDialog] = useState(false); // Save dialog visibility
  const [templateName, setTemplateName] = useState(""); // Template name for saving
  const [isSaving, setIsSaving] = useState(false); // Save loading state
  const [templateUid, setTemplateUid] = useState(null); // Template UID for updates
  const toastRef = React.useRef(null);

  // GraphQL mutation hooks for creating and updating card templates
  const [createEmployeeCardTemplates] = useCreateEmployeeCardTemplatesMutation();
  const [updateEmployeeCardTemplates] = useUpdateEmployeeCardTemplatesMutation();

  const updateElement = (id, updatedProperties) => {
    setElements((prev) =>
      prev.map((el) => {
        if (el.id === id) {
          const updatedElement = { ...el, ...updatedProperties };
          
          // If this is a barcode element and barcode properties changed, regenerate the barcode
          if (updatedElement.name && updatedElement.name.includes("{{barcode}}") && 
              (updatedProperties.barcodeWidth !== undefined || 
               updatedProperties.barcodeHeight !== undefined || 
               updatedProperties.barcodeFontSize !== undefined || 
               updatedProperties.barcodeMargin !== undefined)) {
            
            const barcodeOptions = {
              width: updatedElement.barcodeWidth || 1,
              height: updatedElement.barcodeHeight || 50,
              fontSize: updatedElement.barcodeFontSize || 10,
              margin: updatedElement.barcodeMargin || 4
            };
            
            updatedElement.content = generateEmployeeBarcode('SAMPLE123', barcodeOptions);
          }
          
          return updatedElement;
        }
        return el;
      })
    );
    setSelectedElement((prev) =>
      prev && prev.id === id ? { ...prev, ...updatedProperties } : prev
    );
  };

  const deleteElement = (id) => {
    setElements((prev) => prev.filter((el) => el.id !== id));
    setSelectedElement(null);
  };

  // Keyboard shortcuts handler
  const handleKeyDown = useCallback((e) => {
    // Don't trigger shortcuts if user is typing in an input field
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
      return;
    }

    // Prevent default behavior for our shortcuts
    const shortcuts = ['+', '=', '-', '_', 'Delete', 'Backspace', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    if (shortcuts.includes(e.key) || (e.ctrlKey && ['c', 'v', 'd'].includes(e.key.toLowerCase()))) {
      e.preventDefault();
    }

    if (!selectedElement) return;

    switch (e.key) {
      case '+':
      case '=':
        // Increase font size for text or size for images
        if (selectedElement.type === 'text') {
          updateElement(selectedElement.id, { 
            fontSize: Math.min((selectedElement.fontSize || 12) + 1, 72) 
          });
        } else if (selectedElement.type === 'image') {
          updateElement(selectedElement.id, { 
            width: (selectedElement.width || 100) + 5,
            height: (selectedElement.height || 100) + 5
          });
        }
        break;
        
      case '-':
      case '_':
        // Decrease font size for text or size for images
        if (selectedElement.type === 'text') {
          updateElement(selectedElement.id, { 
            fontSize: Math.max((selectedElement.fontSize || 12) - 1, 8) 
          });
        } else if (selectedElement.type === 'image') {
          updateElement(selectedElement.id, { 
            width: Math.max((selectedElement.width || 100) - 5, 10),
            height: Math.max((selectedElement.height || 100) - 5, 10)
          });
        }
        break;
        
      case 'Delete':
      case 'Backspace':
        // Delete selected element
        deleteElement(selectedElement.id);
        break;
        
      case 'ArrowUp':
        // Move element up
        if (e.shiftKey) {
          // Move up by 10px with Shift
          updateElement(selectedElement.id, { y: (selectedElement.y || 0) - 10 });
        } else {
          // Move up by 1px
          updateElement(selectedElement.id, { y: (selectedElement.y || 0) - 1 });
        }
        break;
        
      case 'ArrowDown':
        // Move element down
        if (e.shiftKey) {
          // Move down by 10px with Shift
          updateElement(selectedElement.id, { y: (selectedElement.y || 0) + 10 });
        } else {
          // Move down by 1px
          updateElement(selectedElement.id, { y: (selectedElement.y || 0) + 1 });
        }
        break;
        
      case 'ArrowLeft':
        // Move element left
        if (e.shiftKey) {
          // Move left by 10px with Shift
          updateElement(selectedElement.id, { x: (selectedElement.x || 0) - 10 });
        } else {
          // Move left by 1px
          updateElement(selectedElement.id, { x: (selectedElement.x || 0) - 1 });
        }
        break;
        
      case 'ArrowRight':
        // Move element right
        if (e.shiftKey) {
          // Move right by 10px with Shift
          updateElement(selectedElement.id, { x: (selectedElement.x || 0) + 10 });
        } else {
          // Move right by 1px
          updateElement(selectedElement.id, { x: (selectedElement.x || 0) + 1 });
        }
        break;
    }

    // Handle Ctrl key combinations
    if (e.ctrlKey) {
      switch (e.key.toLowerCase()) {
        case 'c':
          // Copy element (store in localStorage for simplicity)
          if (selectedElement) {
            localStorage.setItem('copiedElement', JSON.stringify(selectedElement));
          }
          break;
          
        case 'v':
          // Paste element
          const copiedElement = localStorage.getItem('copiedElement');
          if (copiedElement) {
            const element = JSON.parse(copiedElement);
            const newElement = {
              ...element,
              id: Date.now(),
              x: (element.x || 0) + 20,
              y: (element.y || 0) + 20,
              zIndex: elements.length + 1
            };
            setElements(prev => [...prev, newElement]);
            setSelectedElement(newElement);
          }
          break;
          
        case 'd':
          // Duplicate element
          if (selectedElement) {
            const newElement = {
              ...selectedElement,
              id: Date.now(),
              x: (selectedElement.x || 0) + 20,
              y: (selectedElement.y || 0) + 20,
              zIndex: elements.length + 1
            };
            setElements(prev => [...prev, newElement]);
            setSelectedElement(newElement);
          }
          break;
      }
    }
  }, [selectedElement, elements, updateElement, deleteElement]);

  // Add event listener for keyboard shortcuts
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // Load template schema when editing
  useEffect(() => {
    const loadTemplateSchema = async () => {
      if (location.state?.templateSchema) {
        try {
          const schema = typeof location.state.templateSchema === 'string' 
            ? JSON.parse(location.state.templateSchema)
            : location.state.templateSchema;

          // Set template name
          if (schema.name) {
            setTemplateName(schema.name);
          }

          // Set template UID if available
          if (location.state.templateUid) {
            setTemplateUid(location.state.templateUid);
          }

          // Set elements
          if (schema.elements && Array.isArray(schema.elements)) {
            setElements(schema.elements);
          }

          // Set page size
          if (schema.pageSize) {
            const loadedPageSize = { ...schema.pageSize };
            
            // Handle background image URL - convert to base64 if needed
            if (loadedPageSize.bgImageUrl && !loadedPageSize.bgImage) {
              try {
                // Try to load the image and convert to base64
                const response = await fetch(loadedPageSize.bgImageUrl);
                const blob = await response.blob();
                const reader = new FileReader();
                reader.onloadend = () => {
                  setPageSize(prev => ({
                    ...prev,
                    ...loadedPageSize,
                    bgImage: reader.result
                  }));
                };
                reader.readAsDataURL(blob);
              } catch (error) {
                console.error('Error loading background image:', error);
                // If loading fails, just use the URL directly
                setPageSize(prev => ({
                  ...prev,
                  ...loadedPageSize,
                  bgImage: loadedPageSize.bgImageUrl
                }));
              }
            } else {
              setPageSize(prev => ({
                ...prev,
                ...loadedPageSize
              }));
            }
          }
        } catch (error) {
          console.error('Error loading template schema:', error);
          toastRef.current?.show({
            severity: 'error',
            summary: t('Error'),
            detail: t('Failed to load template') + ': ' + (error.message || t('Unknown error')),
            life: 3000
          });
        }
      }
    };

    loadTemplateSchema();
  }, [location.state, t]);

  const showToast = (severity, summary, detail) => {
    toastRef.current?.show({
      severity,
      summary,
      detail,
      life: severity === 'info' ? 5000 : 2000
    });
  };

  const getShortcutsHelp = () => {
    return `
• +/= : ${t('Increase font size or image size')}
• -/_ : ${t('Decrease font size or image size')}
• Delete/Backspace : ${t('Delete selected element')}
• Arrow Keys : ${t('Move element (1px)')}
• Shift + Arrow Keys : ${t('Move element (10px)')}
• Ctrl + C : ${t('Copy element')}
• Ctrl + V : ${t('Paste element')}
• Ctrl + D : ${t('Duplicate element')}
    `.trim();
  };


  const addVariableText = (variable) => {
    setElements((prev) => [
      ...prev,
      {
        id: Date.now(),
        type: "text",
        content: `{{${variable.key}}}`,
        x: 50,
        y: 50,
        width: 150, // Default text container width
        height: 30, // Default text container height
        fontSize: 12,
        zIndex: elements.length + 1,
        fontFamily: "Helvetica",
        fontWeight: "normal",
        rotation: 0,
        textAlign: "left", // Text alignment
        verticalAlign: "top", // Vertical alignment
      },
    ]);
  };

  const addVariableImage = (variable) => {
    // Special handling for barcode elements
    const isBarcodeElement = variable.key === 'barcode';
    
    setElements((prev) => [
      ...prev,
      {
        id: Date.now(),
        type: "image",
        content: isBarcodeElement ? generateEmployeeBarcode('SAMPLE123') : "/api/placeholder/100/100", // Generate real barcode or placeholder
        name: `{{${variable.key}}}`,
        x: 50,
        y: 50,
        width: isBarcodeElement ? 150 : 100, // Wider for barcodes
        height: isBarcodeElement ? 70 : 100, // Shorter for barcodes
        zIndex: elements.length + 1,
        borderRadius: variable.key === 'profil' ? 50 : 0, // Round profile photos by default
        borderWidth: 0,
        borderColor: "#000000",
        borderStyle: "solid",
        rotation: 0,
        // Barcode-specific properties
        ...(isBarcodeElement && {
          barcodeWidth: 1,
          barcodeHeight: 50,
          barcodeFontSize: 10,
          barcodeMargin: 4,
        }),
      },
    ]);
  };

  const addText = () => {
    setElements((prev) => [
      ...prev,
      {
        id: Date.now(),
        type: "text",
        content: t('New Text'),
        x: 50,
        y: 50,
        width: 150, // Default text container width
        height: 30, // Default text container height
        fontSize: 12,
        zIndex: 1,
        fontFamily: "Helvetica", // Default font family
        fontWeight: "normal", // Default font weight
        rotation: 0,
        textAlign: "left", // Text alignment
        verticalAlign: "top", // Vertical alignment
      },
    ]);
  };

  const addImage = (imageSrc) => {
    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      setElements((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: "image",
          content: imageSrc,
          x: 50,
          y: 50,
          width: img.width,
          height: img.height,
          zIndex: 1,
          name: "", // Add name property
          borderRadius: 0, // Add borderRadius property
          borderWidth: 0, // Add borderWidth property
          borderColor: "#000000", // Add borderColor property
          borderStyle: "solid", // Add borderStyle property
          rotation: 0,
        },
      ]);
    };
  };

  const downloadElements = (pageSize) => {
    const data = {
      elements,
      pageSize,
    };
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(data));
    const downloadAnchorNode = document.createElement("a");
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "elements.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // Utility function to convert base64 to File
  const base64ToFile = (base64, fileName, mimeType) => {
    const byteString = atob(base64.split(",")[1]); // Base64 içeriğini çöz
    const arrayBuffer = new ArrayBuffer(byteString.length);
    const uint8Array = new Uint8Array(arrayBuffer);

    for (let i = 0; i < byteString.length; i++) {
      uint8Array[i] = byteString.charCodeAt(i);
    }

    return new File([uint8Array], fileName, { type: mimeType });
  };

  // Save template function
  const handleSaveTemplate = async () => {
    if (elements.length === 0) {
      showToast('warn', t('Warning'), t('Please add some elements to the template'));
      return;
    }
    if (!templateName || templateName.trim() === "") {
      showToast('warn', t('Warning'), t('Please enter a template name'));
      return;
    }

    setIsSaving(true);

    try {
      let backgroundImageUrl = null;

      // Upload background image if exists using the Minio service
      if (pageSize.bgImage && pageSize.bgImage.startsWith('data:image')) {
        try {
          const file = base64ToFile(pageSize.bgImage, "background-image.jpg", "image/jpeg");
          // Use the existing UploadAnyFile utility function
          const uploadResponse = await UploadAnyFile("card-templates", file);
          if (uploadResponse.data && uploadResponse.data.image_url) {
            backgroundImageUrl = uploadResponse.data.image_url;
            showToast('success', t('Success'), t('Background image uploaded successfully'));
          }
        } catch (error) {
          console.error('Error uploading background image:', error);
          showToast('error', t('Error'), t('Failed to upload background image') + ': ' + (error.response?.data?.message || error.message));
          setIsSaving(false);
          return;
        }
      }

      // Prepare template data
      const templateSchemaData = {
        name: templateName.trim(),
        elements,
        pageSize: {
          ...pageSize,
          // Remove bgImage to avoid storing large base64, keep bgImageUrl if uploaded
          bgImage: backgroundImageUrl ? "" : pageSize.bgImage,
          bgImageUrl: backgroundImageUrl
        }
      };

      let result;

      if (templateUid) {
        // Update existing template
        const updateData = {
          templateSchema: JSON.stringify(templateSchemaData)
        };

        // If background image was uploaded, create Image node and connect it
        if (backgroundImageUrl) {
          updateData.BackgroundImage = {
            create: {
              edge: {
                isDeleted: false
              },
              node: {
                labels: ["Image", "CardTemplateBackground"],
                canDelete: true,
                canDisplay: true,
                isActive: true,
                isDeleted: false,
                name: "background-image.jpg",
                url: backgroundImageUrl,
                key: `card-template-bg-${Date.now()}`
              }
            }
          };
        }

        result = await updateEmployeeCardTemplates({
          variables: {
            where: { uid: templateUid },
            update: updateData
          }
        });

        if (result.data?.updateEmployeeCardTemplates?.employeeCardTemplates) {
          showToast('success', t('Success'), t('Template updated successfully'));
          setShowSaveDialog(false);
          console.log('Template updated with UID:', templateUid);
          if (backgroundImageUrl) {
            console.log('Background image URL:', backgroundImageUrl);
          }
          // Navigate to template list after successful update
          navigate('/id-card-template-management');
        }
      } else {
        // Create new template
        const templateData = {
          templateSchema: JSON.stringify(templateSchemaData)
        };

        // If background image was uploaded, create Image node and connect it
        if (backgroundImageUrl) {
          templateData.BackgroundImage = {
            create: {
              edge: {
                isDeleted: false
              },
              node: {
                labels: ["Image", "CardTemplateBackground"],
                canDelete: true,
                canDisplay: true,
                isActive: true,
                isDeleted: false,
                name: "background-image.jpg",
                url: backgroundImageUrl,
                key: `card-template-bg-${Date.now()}`
              }
            }
          };
        }

        result = await createEmployeeCardTemplates({
          variables: {
            input: [templateData]
          }
        });

        if (result.data?.createEmployeeCardTemplates?.employeeCardTemplates) {
          const newTemplateUid = result.data.createEmployeeCardTemplates.employeeCardTemplates[0].uid;
          showToast('success', t('Success'), t('Template saved successfully'));
          setShowSaveDialog(false);
          setTemplateName("");
          console.log('Template created with UID:', newTemplateUid);
          if (backgroundImageUrl) {
            console.log('Background image URL:', backgroundImageUrl);
          }
          // Navigate to template list after successful creation
          navigate('/id-card-template-management');
        }
      }
    } catch (error) {
      console.error('Error saving template:', error);
  showToast('error', t('Error'), t('Failed to save template') + ': ' + (error.message || t('Unknown error')));
    } finally {
      setIsSaving(false);
    }
  };



  return (
    <div className="min-h-screen bg-gray-50" style={{ display: 'flex' }}>
      <Toast ref={toastRef} />
      
      {/* Main Content Area */}
      <div style={{ flex: 1, marginRight: '320px' }}>
        <Card className="m-3">
          <div className="flex flex-column" style={{ minHeight: 'calc(100vh - 200px)' }}>
            <div className="flex-shrink-0">
              <ToolBar
                setPageSize={setPageSize}
                addText={addText}
                addImage={addImage}
                downloadElements={downloadElements}
                pageSize={pageSize}
                addVariableText={addVariableText}
                addVariableImage={addVariableImage}
                elements={elements}
                showGuidelines={showGuidelines}
                setShowGuidelines={setShowGuidelines}
                showGrid={showGrid}
                setShowGrid={setShowGrid}
              />
            </div>
            <div className="flex-1 overflow-auto">
              <Canvas
                elements={elements}
                setElements={setElements}
                pageSize={pageSize}
                setSelectedElement={setSelectedElement}
                selectedElement={selectedElement}
                zoom={zoom}
                showGuidelines={showGuidelines}
                showGrid={showGrid}
              />
            </div>
          </div>
        </Card>
        
        <Card className="m-3">
          <div className="flex align-items-center justify-content-between flex-wrap gap-3">
            <div className="flex align-items-center gap-2">
              <Controls elements={elements} pageSize={pageSize} />
              <Divider layout="vertical" />
              
              
              
              <Button
                label={t('Download PDF')}
                icon="pi pi-download"
                onClick={() => setShowDownloadViewer(true)}
                className="p-button-outlined p-button-info"
                tooltip={t('Download card as PDF with custom data')}
                disabled={elements.length === 0}
              />
              
              <Button
                label={t('Save Template')}
                icon="pi pi-save"
                onClick={() => setShowSaveDialog(true)}
                className="p-button-outlined p-button-success"
                tooltip={t('Save card template to database')}
                disabled={elements.length === 0}
              />
              
              <Divider layout="vertical" />
              
              <FileUpload
                mode="basic"
                name="fileUpload"
                accept=".json"
                maxFileSize={1000000}
                chooseLabel={t('Upload Elements.json')}
                className="p-button-outlined"
                customUpload
                uploadHandler={(e) => {
                  const file = e.files[0];
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    const loadedData = JSON.parse(event.target.result);
                    setElements(loadedData.elements);
                    setPageSize(loadedData.pageSize);
                  };
                  reader.readAsText(file);
                }}
              />
            </div>
            
            <div className="flex align-items-center gap-2">
              <Button 
                icon="pi pi-search-minus" 
                className="p-button-outlined"
                onClick={() => setZoom((prev) => Math.max(prev - 0.1, 0.1))}
                tooltip={t('Zoom Out')}
              />
              <span className="font-semibold">
                {(zoom * 100).toFixed(0)}%
              </span>
              <Button 
                icon="pi pi-search-plus" 
                className="p-button-outlined"
                onClick={() => setZoom((prev) => prev + 0.1)}
                tooltip={t('Zoom In')}
              />
              
              <Divider layout="vertical" />
              
              <ToggleButton
                checked={showGuidelines}
                onChange={() => setShowGuidelines((prev) => !prev)}
                onLabel={t('Hide Guidelines')}
                offLabel={t('Show Guidelines')}
                onIcon="pi pi-eye-slash"
                offIcon="pi pi-eye"
                className="p-button-text"
              />
              
              <Button 
                icon="pi pi-question-circle" 
                className="p-button-text"
                onClick={() => showToast('info', t('Keyboard Shortcuts'), getShortcutsHelp())}
                tooltip={t('Show keyboard shortcuts')}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Sticky Sidebar */}
      <div 
        style={{
          position: 'fixed',
          right: '12px',
          top: '12px',
          width: '300px',
          height: 'calc(100vh - 24px)',
          zIndex: 1000
        }}
      >
        <Card style={{ height: '85%', marginTop: "30%" }}>
          <div style={{ height: '100%', overflowY: 'auto',overflowX: 'hidden' }}>
            <Sidebar
              selectedElement={selectedElement}
              updateElement={updateElement}
              deleteElement={deleteElement}
            />
          </div>
        </Card>
      </div>
      
      
      {/* Download Viewer Dialog */}
      <DownloadViewer
        visible={showDownloadViewer}
        onHide={() => setShowDownloadViewer(false)}
        elements={elements}
        pageSize={pageSize}
      />

      {/* Save Template Dialog */}
      <Dialog
        visible={showSaveDialog}
        onHide={() => {
          setShowSaveDialog(false);
          setTemplateName("");
        }}
        header={t('Save Card Template')}
        style={{ width: '450px' }}
        footer={
          <div className="flex justify-content-end gap-2">
            <Button 
              label={t('Cancel')} 
              icon="pi pi-times"
              onClick={() => {
                setShowSaveDialog(false);
                setTemplateName("");
              }}
              className="p-button-text"
              disabled={isSaving}
            />
            <Button 
              label={isSaving ? t('Saving...') : t('Save Template')}
              icon={isSaving ? "pi pi-spin pi-spinner" : "pi pi-save"}
              onClick={handleSaveTemplate}
              disabled={isSaving || !templateName.trim()}
              className="p-button-success"
            />
          </div>
        }
        modal
      >
        <div className="flex flex-column gap-3">
          <div className="field">
            <label htmlFor="templateName" className="block text-sm font-medium mb-2">
              {t('Template Name')} <span className="text-red-500">*</span>
            </label>
            <InputText
              id="templateName"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder={t('Enter template name (e.g., Employee ID Card)')}
              className="w-full"
              autoFocus
              disabled={isSaving}
            />
            <small className="text-500">
              {t('Give your template a descriptive name for easy identification')}
            </small>
          </div>

          <Divider />

          <div className="text-sm text-600">
            <div className="mb-2">
              <strong>{t('Template will include:')}</strong>
            </div>
            <ul className="list-none p-0 m-0">
              <li className="flex align-items-center gap-2 mb-1">
                <i className="pi pi-check text-green-500"></i>
                {elements.length} {t('design element(s)')}
              </li>
              <li className="flex align-items-center gap-2 mb-1">
                <i className="pi pi-check text-green-500"></i>
                {t('Page size')}: {pageSize.width} × {pageSize.height} mm
              </li>
              {pageSize.bgImage && (
                <li className="flex align-items-center gap-2 mb-1">
                  <i className="pi pi-check text-green-500"></i>
                  {t('Background image (will be uploaded)')}
                </li>
              )}
              {pageSize.bgColor !== '#ffffff' && (
                <li className="flex align-items-center gap-2 mb-1">
                  <i className="pi pi-check text-green-500"></i>
                  {t('Background color')}: {pageSize.bgColor}
                </li>
              )}
            </ul>
          </div>
          
          <div className="p-3 bg-blue-50 border-round">
            <p className="text-sm text-blue-700 m-0">
              <i className="pi pi-info-circle mr-2"></i>
              {t('This will save your current card design as a template in the database.')}
            </p>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export default Editor;
import React, { useState, useEffect } from "react";
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { ColorPicker } from 'primereact/colorpicker';
import { FileUpload } from 'primereact/fileupload';
import { Divider } from 'primereact/divider';
import { Tag } from 'primereact/tag';
import { ToggleButton } from 'primereact/togglebutton';
import Dropzone from "react-dropzone";
import { getTextVariables, getImageVariables } from '../constants';

const ToolBar = ({ 
  setPageSize, 
  addText, 
  addImage, 
  downloadElements, 
  pageSize, 
  addVariableText, 
  addVariableImage, 
  elements,
  showGuidelines,
  setShowGuidelines,
  showGrid,
  setShowGrid
}) => {
  const [width, setWidth] = useState(pageSize.width);
  const [height, setHeight] = useState(pageSize.height);
  const [orientation, setOrientation] = useState(pageSize.orientation);
  const [bgColor, setBgColor] = useState(pageSize.bgColor || "#ffffff");
  const [bgImage, setBgImage] = useState(pageSize.bgImage || "");

  // Get variable definitions from shared constants
  const textVariables = getTextVariables();
  const imageVariables = getImageVariables();

  useEffect(() => {
    setWidth(pageSize.width);
    setHeight(pageSize.height);
    setOrientation(pageSize.orientation);
    setBgColor(pageSize.bgColor || "#ffffff");
    setBgImage(pageSize.bgImage || "");
  }, [pageSize]);

  // Auto-apply changes when width changes
  useEffect(() => {
    if (width !== pageSize.width) {
      setPageSize(prev => ({ ...prev, width }));
    }
  }, [width, pageSize.width, setPageSize]);

  // Auto-apply changes when height changes
  useEffect(() => {
    if (height !== pageSize.height) {
      setPageSize(prev => ({ ...prev, height }));
    }
  }, [height, pageSize.height, setPageSize]);

  // Auto-apply changes when orientation changes
  useEffect(() => {
    if (orientation !== pageSize.orientation) {
      setPageSize(prev => ({ ...prev, orientation }));
    }
  }, [orientation, pageSize.orientation, setPageSize]);

  // Auto-apply changes when background color changes
  useEffect(() => {
    if (bgColor !== pageSize.bgColor) {
      setPageSize(prev => ({ ...prev, bgColor }));
    }
  }, [bgColor, pageSize.bgColor, setPageSize]);

  // Auto-apply changes when background image changes
  useEffect(() => {
    if (bgImage !== pageSize.bgImage) {
      setPageSize(prev => ({ ...prev, bgImage }));
    }
  }, [bgImage, pageSize.bgImage, setPageSize]);

  const orientationOptions = [
    { label: 'Dikey', value: 'portrait' },
    { label: 'Yatay', value: 'landscape' }
  ];

  const handleImageUpload = (acceptedFiles) => {
    const reader = new FileReader();
    reader.onload = () => addImage(reader.result); // Base64 olarak resim ekleme
    reader.readAsDataURL(acceptedFiles[0]);
  };

  const handleBgImageUpload = (acceptedFiles) => {
    const reader = new FileReader();
    reader.onload = () => {
      const newBgImage = reader.result;
      
      // Create an image object to get dimensions
      const img = new Image();
      img.onload = () => {
        // Convert pixels to mm (assuming 96 DPI)
        const pxToMm = (px) => px * 0.264583;
        const newWidth = Math.round(pxToMm(img.width));
        const newHeight = Math.round(pxToMm(img.height));
        
        // Update local state
        setWidth(newWidth);
        setHeight(newHeight);
        setBgImage(newBgImage);
        
        // Immediately apply all changes including dimensions
        setPageSize(prev => ({ 
          ...prev, 
          width: newWidth,
          height: newHeight,
          bgImage: newBgImage 
        }));
      };
      img.src = newBgImage;
    };
    reader.readAsDataURL(acceptedFiles[0]);
  };

  const handleDownload = () => {
    downloadElements(pageSize);
  };

  return (
    <Card className="mb-3">
      <div className="grid">
        {/* Page Settings */}
        <div className="col-12">
          <h5 className="mt-0 mb-3 text-primary">
            <i className="pi pi-cog mr-2"></i>
            Sayfa Ayarları
          </h5>
          <div className="grid">
            <div className="col-6 md:col-3">
              <label className="block text-sm font-medium mb-2">Genişlik (mm)</label>
              <InputNumber
                value={width}
                onValueChange={(e) => setWidth(e.value)}
                mode="decimal"
                showButtons
                min={1}
                max={500}
                className="w-full"
              />
            </div>
            <div className="col-6 md:col-3">
              <label className="block text-sm font-medium mb-2">Yükseklik (mm)</label>
              <InputNumber
                value={height}
                onValueChange={(e) => setHeight(e.value)}
                mode="decimal"
                showButtons
                min={1}
                max={500}
                className="w-full"
              />
            </div>
            <div className="col-6 md:col-3">
              <label className="block text-sm font-medium mb-2">Yön</label>
              <Dropdown
                value={orientation}
                options={orientationOptions}
                onChange={(e) => setOrientation(e.value)}
                className="w-full"
              />
            </div>
            <div className="col-6 md:col-3">
              <label className="block text-sm font-medium mb-2">Arka Plan Rengi</label>
              <div className="flex align-items-center gap-2">
                <ColorPicker
                  value={bgColor}
                  onChange={(e) => setBgColor(`#${e.value}`)}
                  format="hex"
                />
                <Tag value={bgColor} className="text-xs" />
              </div>
            </div>
          </div>
          
          <div className="mt-3 mb-3">
            <label className="block text-sm font-medium mb-2">Arka Plan Resmi</label>
            <Dropzone onDrop={handleBgImageUpload}>
              {({ getRootProps, getInputProps }) => (
                <div
                  {...getRootProps()}
                  className="border-2 border-dashed border-300 border-round p-4 text-center cursor-pointer hover:border-primary transition-colors"
                >
                  <input {...getInputProps()} />
                  <i className="pi pi-cloud-upload text-3xl text-400 mb-2"></i>
                  <p className="text-600">Arka Plan Resmi Yükle</p>
                  <small className="text-500">Resmi buraya sürükleyin veya tıklayın</small>
                </div>
              )}
            </Dropzone>
          </div>
        </div>

        <div className="col-12">
          <Divider />
        </div>

        {/* View Controls */}
        <div className="col-12">
          <h5 className="mt-0 mb-3 text-primary">
            <i className="pi pi-eye mr-2"></i>
            Görünüm Ayarları
          </h5>
          <div className="flex flex-wrap gap-3 align-items-center">
            <ToggleButton
              checked={showGuidelines}
              onChange={(e) => setShowGuidelines(e.value)}
              onLabel="Kılavuzlar Açık"
              offLabel="Kılavuzlar Kapalı"
              onIcon="pi pi-eye"
              offIcon="pi pi-eye-slash"
              className="p-button-outlined"
              tooltip="Sürükleme kılavuzlarını göster/gizle"
              tooltipOptions={{ position: 'top' }}
            />
            
            <ToggleButton
              checked={showGrid}
              onChange={(e) => setShowGrid(e.value)}
              onLabel="Izgara Açık"
              offLabel="Izgara Kapalı"
              onIcon="pi pi-th"
              offIcon="pi pi-th"
              className="p-button-outlined p-button-secondary"
              tooltip="Izgara çizgilerini göster/gizle"
              tooltipOptions={{ position: 'top' }}
            />
          </div>
        </div>

        <div className="col-12">
          <Divider />
        </div>

        {/* Element Tools */}
        <div className="col-12">
          <h5 className="mt-0 mb-3 text-primary">
            <i className="pi pi-plus mr-2"></i>
            Element Ekle
          </h5>
          <div className="flex flex-wrap gap-3 align-items-center">
            <Button
              label="Metin Ekle"
              icon="pi pi-font"
              onClick={addText}
              className="p-button-outlined"
            />
            
            <Dropzone onDrop={handleImageUpload}>
              {({ getRootProps, getInputProps }) => (
                <div
                  {...getRootProps()}
                  className="inline-block"
                >
                  <input {...getInputProps()} />
                  <Button
                    label="Resim Yükle"
                    icon="pi pi-image"
                    className="p-button-outlined p-button-secondary"
                  />
                </div>
              )}
            </Dropzone>
            
            <Divider layout="vertical" />
            
            <Button
              label="Verileri İndir"
              icon="pi pi-download"
              onClick={handleDownload}
              className="p-button-outlined p-button-info"
            />
          </div>
        </div>

        <div className="col-12">
          <Divider />
        </div>

        {/* Employee Variables */}
        <div className="col-12">
          <h5 className="mt-0 mb-3 text-primary">
            <i className="pi pi-database mr-2"></i>
          </h5>
          
          <div className="grid">
            {/* Text Variables */}
            <div className="col-12 md:col-6">
              <h6 className="text-600 mb-2">
                <i className="pi pi-font mr-1"></i>
                Text Fields
              </h6>
              <div className="flex flex-wrap gap-2">
                {textVariables.map((variable) => (
                  <Button
                    key={variable.key}
                    label={variable.label}
                    icon={variable.icon}
                    onClick={() => addVariableText(variable)}
                    className="p-button-outlined p-button-sm"
                    tooltip={variable.description}
                    tooltipOptions={{ position: 'top' }}
                  />
                ))}
              </div>
            </div>

            {/* Image Variables */}
            <div className="col-12 md:col-6">
              <h6 className="text-600 mb-2">
                <i className="pi pi-images mr-1"></i>
                Image Fields
              </h6>
              <div className="flex flex-wrap gap-2">
                {imageVariables.map((variable) => (
                  <Button
                    key={variable.key}
                    label={variable.label}
                    icon={variable.icon}
                    onClick={() => addVariableImage(variable)}
                    className="p-button-outlined p-button-sm p-button-secondary"
                    tooltip={variable.description}
                    tooltipOptions={{ position: 'top' }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ToolBar;

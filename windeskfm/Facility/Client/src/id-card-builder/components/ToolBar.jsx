import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { ColorPicker } from 'primereact/colorpicker';
import { Divider } from 'primereact/divider';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { Tag } from 'primereact/tag';
import { ToggleButton } from 'primereact/togglebutton';
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from 'react-i18next';
import Dropzone from "react-dropzone";
import { getImageVariables, getTextVariables } from '../constants';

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
  const { t, i18n } = useTranslation('common');
  const [width, setWidth] = useState(pageSize.width);
  const [height, setHeight] = useState(pageSize.height);
  const [orientation, setOrientation] = useState(pageSize.orientation);
  const [bgColor, setBgColor] = useState(pageSize.bgColor || "#ffffff");
  const [bgImage, setBgImage] = useState(pageSize.bgImage || "");

  // Use refs to track the last synced values to prevent circular updates
  const lastSyncedWidth = useRef(pageSize.width);
  const lastSyncedHeight = useRef(pageSize.height);
  const lastSyncedOrientation = useRef(pageSize.orientation);
  const lastSyncedBgColor = useRef(pageSize.bgColor || "#ffffff");
  const lastSyncedBgImage = useRef(pageSize.bgImage || "");
  const isUpdatingFromLocal = useRef(false);

  // Get variable definitions from shared constants with translations
  const textVariables = getTextVariables(t);
  const imageVariables = getImageVariables(t);

  // Sync local state from props only when props actually change (not from our own updates)
  useEffect(() => {
    // Only sync if the change came from outside (parent component)
    if (!isUpdatingFromLocal.current) {
      const hasChanged = 
        lastSyncedWidth.current !== pageSize.width ||
        lastSyncedHeight.current !== pageSize.height ||
        lastSyncedOrientation.current !== pageSize.orientation ||
        lastSyncedBgColor.current !== (pageSize.bgColor || "#ffffff") ||
        lastSyncedBgImage.current !== (pageSize.bgImage || "");
      
      if (hasChanged) {
        setWidth(pageSize.width);
        setHeight(pageSize.height);
        setOrientation(pageSize.orientation);
        setBgColor(pageSize.bgColor || "#ffffff");
        setBgImage(pageSize.bgImage || "");
        
        // Update refs
        lastSyncedWidth.current = pageSize.width;
        lastSyncedHeight.current = pageSize.height;
        lastSyncedOrientation.current = pageSize.orientation;
        lastSyncedBgColor.current = pageSize.bgColor || "#ffffff";
        lastSyncedBgImage.current = pageSize.bgImage || "";
      }
    } else {
      // Reset flag after our update and sync refs
      isUpdatingFromLocal.current = false;
      lastSyncedWidth.current = pageSize.width;
      lastSyncedHeight.current = pageSize.height;
      lastSyncedOrientation.current = pageSize.orientation;
      lastSyncedBgColor.current = pageSize.bgColor || "#ffffff";
      lastSyncedBgImage.current = pageSize.bgImage || "";
    }
  }, [pageSize]);

  // Auto-apply changes when width changes
  useEffect(() => {
    if (width !== lastSyncedWidth.current) {
      isUpdatingFromLocal.current = true;
      lastSyncedWidth.current = width;
      setPageSize(prev => ({ ...prev, width }));
    }
  }, [width, setPageSize]);

  // Auto-apply changes when height changes
  useEffect(() => {
    if (height !== lastSyncedHeight.current) {
      isUpdatingFromLocal.current = true;
      lastSyncedHeight.current = height;
      setPageSize(prev => ({ ...prev, height }));
    }
  }, [height, setPageSize]);

  // Auto-apply changes when orientation changes
  useEffect(() => {
    if (orientation !== lastSyncedOrientation.current) {
      isUpdatingFromLocal.current = true;
      lastSyncedOrientation.current = orientation;
      setPageSize(prev => ({ ...prev, orientation }));
    }
  }, [orientation, setPageSize]);

  // Auto-apply changes when background color changes
  useEffect(() => {
    if (bgColor !== lastSyncedBgColor.current) {
      isUpdatingFromLocal.current = true;
      lastSyncedBgColor.current = bgColor;
      setPageSize(prev => ({ ...prev, bgColor }));
    }
  }, [bgColor, setPageSize]);

  // Auto-apply changes when background image changes
  useEffect(() => {
    if (bgImage !== lastSyncedBgImage.current) {
      isUpdatingFromLocal.current = true;
      lastSyncedBgImage.current = bgImage;
      setPageSize(prev => ({ ...prev, bgImage }));
    }
  }, [bgImage, setPageSize]);

  const orientationOptions = useMemo(() => [
    { label: t('Portrait'), value: 'portrait' },
    { label: t('Landscape'), value: 'landscape' }
  ], [t, i18n.language]);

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
        
        // Update local state - the effects will handle updating pageSize
        // Set flag to prevent sync effect from interfering
        isUpdatingFromLocal.current = true;
        setWidth(newWidth);
        setHeight(newHeight);
        setBgImage(newBgImage);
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
            {t('Page Settings')}
          </h5>
          <div className="grid">
            <div className="col-6 md:col-3">
              <label className="block text-sm font-medium mb-2">{t('Width (mm)')}</label>
              <InputNumber
                value={width}
                onValueChange={(e) => setWidth(e.value)}
                mode="decimal"
                showButtons
                min={50}
                max={500}
                className="w-full"
              />
            </div>
            <div className="col-6 md:col-3">
              <label className="block text-sm font-medium mb-2">{t('Height (mm)')}</label>
              <InputNumber
                value={height}
                onValueChange={(e) => setHeight(e.value)}
                mode="decimal"
                showButtons
                min={50}
                max={500}
                className="w-full"
              />
            </div>
            <div className="col-6 md:col-3">
              <label className="block text-sm font-medium mb-2">{t('Orientation')}</label>
              <Dropdown
                value={orientation}
                options={orientationOptions}
                onChange={(e) => setOrientation(e.value)}
                className="w-full"
              />
            </div>
            <div className="col-6 md:col-3">
              <label className="block text-sm font-medium mb-2">{t('Background Color')}</label>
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
            <label className="block text-sm font-medium mb-2">{t('Background Image')}</label>
            <Dropzone onDrop={handleBgImageUpload}>
              {({ getRootProps, getInputProps }) => (
                <div
                  {...getRootProps()}
                  className="border-2 border-dashed border-300 border-round p-4 text-center cursor-pointer hover:border-primary transition-colors"
                >
                  <input {...getInputProps()} />
                  <i className="pi pi-cloud-upload text-3xl text-400 mb-2"></i>
                  <p className="text-600">{t('Upload Background Image')}</p>
                  <small className="text-500">{t('Drag or click image here')}</small>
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
            {t('View Settings')}
          </h5>
          <div className="flex flex-wrap gap-3 align-items-center">
            <ToggleButton
              checked={showGuidelines}
              onChange={(e) => setShowGuidelines(e.value)}
              onLabel={t('Guidelines On')}
              offLabel={t('Guidelines Off')}
              onIcon="pi pi-eye"
              offIcon="pi pi-eye-slash"
              className="p-button-outlined"
              tooltip={t('Show/hide drag guidelines')}
              tooltipOptions={{ position: 'top' }}
            />
            
            <ToggleButton
              checked={showGrid}
              onChange={(e) => setShowGrid(e.value)}
              onLabel={t('Grid On')}
              offLabel={t('Grid Off')}
              onIcon="pi pi-th"
              offIcon="pi pi-th"
              className="p-button-outlined p-button-secondary"
              tooltip={t('Show/hide grid lines')}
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
            {t('Add Element')}
          </h5>
          <div className="flex flex-wrap gap-3 align-items-center">
            <Button
              label={t('Add Text')}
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
                    label={t('Upload Image')}
                    icon="pi pi-image"
                    className="p-button-outlined p-button-secondary"
                  />
                </div>
              )}
            </Dropzone>
            
            <Divider layout="vertical" />
            
            <Button
              label={t('Download Data')}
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
          <div className="grid">
            {/* Text Variables */}
            <div className="col-12 md:col-6">
              <h6 className="text-600 mb-2">
                <i className="pi pi-font mr-1"></i>
                {t('Text Fields')}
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
                {t('Image Fields')}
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

import React from "react";
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { ColorPicker } from 'primereact/colorpicker';
import { Button } from 'primereact/button';
import { Divider } from 'primereact/divider';
import { Tag } from 'primereact/tag';
import { getTextVariables } from '../constants/variables';

const Sidebar = ({ selectedElement, updateElement, deleteElement }) => {
  const fontFamilyOptions = [
    { label: 'Helvetica', value: 'Helvetica' },
    { label: 'Arial', value: 'Arial' },
    { label: 'Times New Roman', value: 'Times New Roman' },
    { label: 'Courier New', value: 'Courier New' },
    { label: 'Adobe Arabic Bold', value: 'Adobe Arabic Bold' },
    { label: 'Gotham XNarrow Bold', value: 'Gotham XNarrow Bold' },
    { label: 'Gotham Narrow Medium', value: 'Gotham Narrow Medium' }
  ];

  const fontWeightOptions = [
    { label: 'Normal', value: 'normal' },
    { label: 'Bold', value: 'bold' },
    { label: 'Bolder', value: 'bolder' },
    { label: 'Lighter', value: 'lighter' }
  ];

  const borderStyleOptions = [
    { label: 'Solid', value: 'solid' },
    { label: 'Dashed', value: 'dashed' },
    { label: 'Dotted', value: 'dotted' }
  ];

  const textAlignOptions = [
    { label: 'Sol', value: 'left', icon: 'pi pi-align-left' },
    { label: 'Orta', value: 'center', icon: 'pi pi-align-center' },
    { label: 'Sağ', value: 'right', icon: 'pi pi-align-right' }
  ];

  const verticalAlignOptions = [
    { label: 'Üst', value: 'top', icon: 'pi pi-arrow-up' },
    { label: 'Orta', value: 'middle', icon: 'pi pi-minus' },
    { label: 'Alt', value: 'bottom', icon: 'pi pi-arrow-down' }
  ];

  // Get all text variables for QR/Barcode source selection
  const textVariables = getTextVariables();
  const variableOptions = textVariables.map(v => ({
    label: v.label,
    value: v.key
  }));

  if (!selectedElement) {
    return (
      <Card>
        <div className="text-center text-500">
          <i className="pi pi-info-circle text-6xl mb-3"></i>
          <h4>No Element Selected</h4>
          <p>Bir element seçin düzenlemek için</p>
        </div>
      </Card>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    updateElement(selectedElement.id, {
      [name]:
        name === "fontSize" || name === "zIndex" ? parseInt(value, 10) : value,
    });
  };

  const handleNumberChange = (name, value) => {
    updateElement(selectedElement.id, { [name]: value });
  };

  const handleDropdownChange = (name, value) => {
    updateElement(selectedElement.id, { [name]: value });
  };

  return (
    <>
      <div className="mb-3">
        <h5 className="mt-0 mb-2 text-primary flex align-items-center">
          <i className={`pi ${selectedElement.type === 'text' ? 'pi-font' : 'pi-image'} mr-2`}></i>
          {selectedElement.type === 'text' ? 'Metin Özellikleri' : 'Resim Özellikleri'}
        </h5>
        <Tag value={selectedElement.type.toUpperCase()} className="text-xs" />
      </div>

      <div className="flex flex-column gap-3">
        {selectedElement.type === "text" && (
          <>
            <div className="field">
              <label className="block text-sm font-medium mb-2">İçerik</label>
              <InputText
                name="content"
                value={selectedElement.content}
                onChange={handleChange}
                className="w-full"
              />
            </div>

            <div className="field">
              <label className="block text-sm font-medium mb-2">Font Boyutu</label>
              <InputNumber
                value={selectedElement.fontSize}
                onValueChange={(e) => handleNumberChange("fontSize", e.value)}
                mode="decimal"
                showButtons
                min={8}
                max={72}
                className="w-full"
              />
            </div>

            <div className="field">
              <label className="block text-sm font-medium mb-2">Font Ailesi</label>
              <Dropdown
                value={selectedElement.fontFamily || "Helvetica"}
                options={fontFamilyOptions}
                onChange={(e) => handleDropdownChange("fontFamily", e.value)}
                className="w-full"
              />
            </div>

            <div className="field">
              <label className="block text-sm font-medium mb-2">Font Kalınlığı</label>
              <Dropdown
                value={selectedElement.fontWeight || "normal"}
                options={fontWeightOptions}
                onChange={(e) => handleDropdownChange("fontWeight", e.value)}
                className="w-full"
              />
            </div>

            <Divider />

            <div className="grid">
              <div className="col-6">
                <label className="block text-sm font-medium mb-2">Genişlik</label>
                <InputNumber
                  value={selectedElement.width || 150}
                  onValueChange={(e) => handleNumberChange("width", e.value)}
                  mode="decimal"
                  showButtons
                  min={20}
                  className="w-full"
                />
              </div>
              <div className="col-6">
                <label className="block text-sm font-medium mb-2">Yükseklik</label>
                <InputNumber
                  value={selectedElement.height || 30}
                  onValueChange={(e) => handleNumberChange("height", e.value)}
                  mode="decimal"
                  showButtons
                  min={10}
                  className="w-full"
                />
              </div>
            </div>

            <div className="field">
              <label className="block text-sm font-medium mb-2">Yatay Hizalama</label>
              <div className="flex gap-2">
                {textAlignOptions.map(option => (
                  <Button
                    key={option.value}
                    icon={option.icon}
                    className={`flex-1 ${(selectedElement.textAlign || 'left') === option.value ? 'p-button-primary' : 'p-button-outlined'}`}
                    onClick={() => handleDropdownChange("textAlign", option.value)}
                    tooltip={option.label}
                    tooltipOptions={{ position: 'top' }}
                  />
                ))}
              </div>
            </div>

            <div className="field">
              <label className="block text-sm font-medium mb-2">Dikey Hizalama</label>
              <div className="flex gap-2">
                {verticalAlignOptions.map(option => (
                  <Button
                    key={option.value}
                    icon={option.icon}
                    className={`flex-1 ${(selectedElement.verticalAlign || 'top') === option.value ? 'p-button-primary' : 'p-button-outlined'}`}
                    onClick={() => handleDropdownChange("verticalAlign", option.value)}
                    tooltip={option.label}
                    tooltipOptions={{ position: 'top' }}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {selectedElement.type === "image" && (
          <>
            <div className="grid">
              <div className="col-6">
                <label className="block text-sm font-medium mb-2">Genişlik</label>
                <InputNumber
                  value={selectedElement.width}
                  onValueChange={(e) => handleNumberChange("width", e.value)}
                  mode="decimal"
                  showButtons
                  min={10}
                  className="w-full"
                />
              </div>
              <div className="col-6">
                <label className="block text-sm font-medium mb-2">Yükseklik</label>
                <InputNumber
                  value={selectedElement.height}
                  onValueChange={(e) => handleNumberChange("height", e.value)}
                  mode="decimal"
                  showButtons
                  min={10}
                  className="w-full"
                />
              </div>
            </div>

            <div className="field">
              <label className="block text-sm font-medium mb-2">Resim Adı</label>
              <InputText
                name="name"
                value={selectedElement.name || ""}
                onChange={handleChange}
                className="w-full"
                placeholder="Resim adı girin..."
              />
            </div>

            {/* QR Code specific controls */}
            {selectedElement.name && selectedElement.name.includes("{{qr}}") && (
              <>
                <Divider />
                <h6 className="mt-0 mb-2 text-600">
                  <i className="pi pi-qrcode mr-2"></i>
                  QR Code Ayarları
                </h6>
                
                <div className="field">
                  <label className="block text-sm font-medium mb-2">Veri Kaynağı</label>
                  <Dropdown
                    value={selectedElement.qrSource || 'spaceCode'}
                    options={variableOptions}
                    onChange={(e) => handleDropdownChange("qrSource", e.value)}
                    className="w-full"
                    placeholder="QR kod verisi için değişken seçin"
                  />
                  <small className="text-500 mt-1 block">
                    QR kod hangi değişkenden oluşturulacak?
                  </small>
                </div>

                <div className="grid">
                  <div className="col-6">
                    <label className="block text-sm font-medium mb-2">QR Boyutu</label>
                    <InputNumber
                      value={selectedElement.qrSize || 128}
                      onValueChange={(e) => handleNumberChange("qrSize", e.value)}
                      mode="decimal"
                      showButtons
                      min={64}
                      max={512}
                      className="w-full"
                    />
                  </div>
                  <div className="col-6">
                    <label className="block text-sm font-medium mb-2">Margin</label>
                    <InputNumber
                      value={selectedElement.qrMargin || 4}
                      onValueChange={(e) => handleNumberChange("qrMargin", e.value)}
                      mode="decimal"
                      showButtons
                      min={0}
                      max={20}
                      className="w-full"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Barcode-specific controls */}
            {selectedElement.name && selectedElement.name.includes("{{barcode}}") && (
              <>
                <Divider />
                <h6 className="mt-0 mb-2 text-600">
                  <i className="pi pi-bars mr-2"></i>
                  Barcode Ayarları
                </h6>
                
                <div className="field">
                  <label className="block text-sm font-medium mb-2">Veri Kaynağı</label>
                  <Dropdown
                    value={selectedElement.barcodeSource || 'spaceCode'}
                    options={variableOptions}
                    onChange={(e) => handleDropdownChange("barcodeSource", e.value)}
                    className="w-full"
                    placeholder="Barcode verisi için değişken seçin"
                  />
                  <small className="text-500 mt-1 block">
                    Barcode hangi değişkenden oluşturulacak?
                  </small>
                </div>
                
                <div className="grid">
                  <div className="col-6">
                    <label className="block text-sm font-medium mb-2">Bar Genişliği</label>
                    <InputNumber
                      value={selectedElement.barcodeWidth || 1}
                      onValueChange={(e) => handleNumberChange("barcodeWidth", e.value)}
                      mode="decimal"
                      showButtons
                      min={0.5}
                      max={5}
                      step={0.1}
                      className="w-full"
                    />
                  </div>
                  <div className="col-6">
                    <label className="block text-sm font-medium mb-2">Bar Yüksekliği</label>
                    <InputNumber
                      value={selectedElement.barcodeHeight || 50}
                      onValueChange={(e) => handleNumberChange("barcodeHeight", e.value)}
                      mode="decimal"
                      showButtons
                      min={20}
                      max={150}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="grid">
                  <div className="col-6">
                    <label className="block text-sm font-medium mb-2">Font Boyutu</label>
                    <InputNumber
                      value={selectedElement.barcodeFontSize || 10}
                      onValueChange={(e) => handleNumberChange("barcodeFontSize", e.value)}
                      mode="decimal"
                      showButtons
                      min={6}
                      max={20}
                      className="w-full"
                    />
                  </div>
                  <div className="col-6">
                    <label className="block text-sm font-medium mb-2">Margin</label>
                    <InputNumber
                      value={selectedElement.barcodeMargin || 4}
                      onValueChange={(e) => handleNumberChange("barcodeMargin", e.value)}
                      mode="decimal"
                      showButtons
                      min={0}
                      max={20}
                      className="w-full"
                    />
                  </div>
                </div>
              </>
            )}

         
          </>
        )}

        <Divider />
        
        <div className="field">
          <label className="block text-sm font-medium mb-2">Z-Index</label>
          <InputNumber
            value={selectedElement.zIndex}
            onValueChange={(e) => handleNumberChange("zIndex", e.value)}
            mode="decimal"
            showButtons
            className="w-full"
          />
        </div>

        <div className="field">
          <label className="block text-sm font-medium mb-2">Rotation (degrees)</label>
          <div className="flex align-items-center gap-2">
            <InputNumber
              value={selectedElement.rotation || 0}
              onValueChange={(e) => handleNumberChange("rotation", e.value)}
              mode="decimal"
              showButtons
              min={-360}
              max={360}
              className="flex-1"
              suffix="°"
            />
            <Button
              icon="pi pi-undo"
              onClick={() => handleNumberChange("rotation", 0)}
              className="p-button-outlined p-button-sm"
              tooltip="Reset rotation"
              tooltipOptions={{ position: 'top' }}
            />
          </div>
          <div className="flex gap-1 mt-2">
            <Button
              label="↺ 90°"
              onClick={() => handleNumberChange("rotation", (selectedElement.rotation || 0) + 90)}
              className="p-button-outlined p-button-sm flex-1"
              size="small"
            />
            <Button
              label="↻ 90°"
              onClick={() => handleNumberChange("rotation", (selectedElement.rotation || 0) - 90)}
              className="p-button-outlined p-button-sm flex-1"
              size="small"
            />
          </div>
        </div>

        <Divider />
        
        <Button
          label="Sil"
          icon="pi pi-trash"
          onClick={() => deleteElement(selectedElement.id)}
          className="p-button-danger"
          severity="danger"
        />
      </div>
    </>
  );
};

export default Sidebar;

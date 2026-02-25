import React, { useState } from "react";
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { MultiSelect } from 'primereact/multiselect';
import { Dropdown } from 'primereact/dropdown';
import { Dialog } from 'primereact/dialog';
import { Toast } from 'primereact/toast';
import { Divider } from 'primereact/divider';
import { ProgressSpinner } from 'primereact/progressspinner';
import { useTranslation } from 'react-i18next';
import { useSpacesForStickersQuery, useSpaceDetailsForStickerLazyQuery } from '../../graphql/queries/facility/spacesForStickers.queries.general.hooks';
import { useStickerTemplatesQuery } from '../../graphql/queries/facility/facilityStickers.queries.general.hooks';
import BatchDownloadViewer from '../components/BatchDownloadViewer.jsx';

const BatchPrintStickers = () => {
  const { t } = useTranslation(['common']);
  const [selectedSpaces, setSelectedSpaces] = useState<any[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [parsedTemplate, setParsedTemplate] = useState<any | null>(null);
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(false);
  const [detailedSpaces, setDetailedSpaces] = useState<any[]>([]);
  const toastRef = React.useRef<Toast>(null);

  // Fetch all spaces (simple query with id and name only)
  const { data: spacesData, loading: spacesLoading, error: spacesError } = useSpacesForStickersQuery();

  // Lazy query for detailed space information
  const [fetchSpaceDetails, { loading: detailsLoading }] = useSpaceDetailsForStickerLazyQuery();

  // Fetch all sticker templates
  const { data: templatesData, loading: templatesLoading, error: templatesError } = useStickerTemplatesQuery();

  const showToast = (severity: 'success' | 'info' | 'warn' | 'error', summary: string, detail: string) => {
    toastRef.current?.show({ severity, summary, detail, life: 3000 });
  };

  // Helper function to convert URL to base64
  const convertUrlToBase64 = (url: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      img.onload = function() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = img.width;
        canvas.height = img.height;
        
        ctx?.drawImage(img, 0, 0);
        
        try {
          const dataURL = canvas.toDataURL('image/png');
          resolve(dataURL);
        } catch (error) {
          reject(error);
        }
      };
      
      img.onerror = function() {
        reject(new Error('Failed to load image'));
      };
      
      img.src = url;
    });
  };

  const handleTemplateSelect = async (template: any) => {
    setIsLoadingTemplate(true);
    setSelectedTemplate(template);
    
    try {
      // Parse the template schema to get elements and pageSize
      const parsedSchema = template.templateSchema ? JSON.parse(template.templateSchema) : null;
      
      if (parsedSchema && parsedSchema.elements && parsedSchema.pageSize) {
        let backgroundImage = parsedSchema.pageSize.bgImage || "";
        
        // If we have a background image URL from the GraphQL response, convert it to base64
        if (template.BackgroundImage?.url) {
          try {
            const base64Image = await convertUrlToBase64(template.BackgroundImage.url);
            backgroundImage = base64Image;
          } catch (error) {
            console.error("Failed to convert background image to base64:", error);
            backgroundImage = template.BackgroundImage.url;
          }
        }
        
        // Set the parsed template with converted data
        setParsedTemplate({
          elements: parsedSchema.elements,
          pageSize: {
            ...parsedSchema.pageSize,
            bgImage: backgroundImage,
          }
        });
      } else {
        showToast('error', t('Error'), t('Invalid template schema'));
        console.error("Invalid template schema:", template.templateSchema);
      }
    } catch (error) {
      console.error("Error parsing template schema:", error);
      showToast('error', t('Error'), t('Failed to parse template'));
    } finally {
      setIsLoadingTemplate(false);
    }
  };

  const handleGenerateStickers = async () => {
    if (!selectedSpaces || selectedSpaces.length === 0) {
      showToast('warn', t('Warning'), t('Please select at least one space'));
      return;
    }

    if (!selectedTemplate) {
      showToast('warn', t('Warning'), t('Please select a template'));
      return;
    }

    if (!parsedTemplate) {
      showToast('error', t('Error'), t('Template not loaded properly'));
      return;
    }

    // Fetch detailed information for selected spaces
    try {
      const spaceIds = selectedSpaces.map(space => space.id);
      const { data } = await fetchSpaceDetails({
        variables: {
          where: {
            id_IN: spaceIds
          }
        }
      });

      if (data?.spaces) {
        setDetailedSpaces(data.spaces);
        setShowPreview(true);
      } else {
        showToast('error', t('Error'), t('Failed to fetch space details'));
      }
    } catch (error) {
      console.error('Error fetching space details:', error);
      showToast('error', t('Error'), t('Failed to fetch space details'));
    }
  };

  // Prepare space options for MultiSelect
  const spaceOptions = spacesData?.spaces.map(space => ({
    optionLabel: (space.architecturalCode && (space.architecturalCode + ' - ')) + space.name,
    label: space.name,
    value: space,
    name: space.name,
    id: space.id
  })) || [];

  // Prepare template options for Dropdown
  const templateOptions = templatesData?.stickerTemplates.map(template => ({
    label: template.name || t('Unnamed Template'),
    value: template
  })) || [];

  return (
    <div className="p-4">
      <Toast ref={toastRef} />
      
      <Card title={t('Batch Print Space Stickers')} className="mb-4">
        <div className="flex flex-column gap-4">
          {/* Spaces Selection */}
          <div className="field">
            <label htmlFor="spaces" className="block text-sm font-medium mb-2">
              <i className="pi pi-home mr-2"></i>
              {t('Select Spaces')}
            </label>
            <MultiSelect
              id="spaces"
              value={selectedSpaces}
              options={spaceOptions}
              onChange={(e) => setSelectedSpaces(e.value)}
              placeholder={t('Select spaces to print stickers')}
              filter
              optionLabel="optionLabel"
              showSelectAll
              display="chip"
              className="w-full"
              maxSelectedLabels={5}
              // disabled={spacesLoading || !!spacesError}
              virtualScrollerOptions={{ itemSize: 38 }}
              showClear
            />
            {selectedSpaces.length > 0 && (
              <small className="text-600 mt-1 block">
                {selectedSpaces.length} {t('space(s) selected')}
              </small>
            )}
            {spacesError && (
              <small className="text-red-500 mt-1 block">
                {t('Error loading spaces')}: {spacesError.message}
              </small>
            )}
          </div>

          <Divider />

          {/* Template Selection */}
          <div className="field">
            <label htmlFor="template" className="block text-sm font-medium mb-2">
              <i className="pi pi-file mr-2"></i>
              {t('Select Sticker Template')}
            </label>
            <Dropdown
              id="template"
              value={selectedTemplate}
              options={templateOptions}
              onChange={(e) => handleTemplateSelect(e.value)}
              placeholder={t('Select a sticker template')}
              className="w-full"
              disabled={templatesLoading || isLoadingTemplate || !!templatesError}
              virtualScrollerOptions={{ itemSize: 38 }}
              filter
              showClear
            />
            {selectedTemplate && (
              <small className="text-600 mt-1 block">
                <i className="pi pi-check-circle text-green-500 mr-1"></i>
                {t('Template')}: {selectedTemplate.name}
              </small>
            )}
            {isLoadingTemplate && (
              <small className="text-blue-500 mt-1 block">
                <ProgressSpinner style={{width: '20px', height: '20px'}} strokeWidth="4" className="mr-2" />
                {t('Loading template...')}
              </small>
            )}
            {templatesError && (
              <small className="text-red-500 mt-1 block">
                {t('Error loading templates')}: {templatesError.message}
              </small>
            )}
          </div>

          <Divider />

          {/* Summary */}
          {(selectedSpaces.length > 0 || selectedTemplate) && (
            <div className="p-3 bg-blue-50 border-round">
              <h4 className="mt-0 mb-2 text-blue-900">
                <i className="pi pi-info-circle mr-2"></i>
                {t('Batch Print Summary')}
              </h4>
              <ul className="list-none p-0 m-0">
                <li className="flex align-items-center gap-2 mb-2">
                  <i className="pi pi-home text-blue-600"></i>
                  <strong>{t('Spaces')}:</strong> {selectedSpaces.length} {t('selected')}
                </li>
                <li className="flex align-items-center gap-2 mb-2">
                  <i className="pi pi-file text-blue-600"></i>
                  <strong>{t('Template')}:</strong> {selectedTemplate ? selectedTemplate.name : t('Not selected')}
                </li>
                <li className="flex align-items-center gap-2">
                  <i className="pi pi-file-pdf text-blue-600"></i>
                  <strong>{t('Output')}:</strong> {selectedSpaces.length} {t('page(s) in one PDF')}
                </li>
              </ul>
            </div>
          )}

          {/* Generate Button */}
          <div className="flex justify-content-end gap-2">
            <Button
              label={t('Generate Stickers')}
              icon="pi pi-print"
              onClick={handleGenerateStickers}
              disabled={selectedSpaces.length === 0 || !selectedTemplate || !parsedTemplate || isLoadingTemplate || detailsLoading}
              className="p-button-success"
            />
          </div>
        </div>
      </Card>

      {/* Batch Download Viewer Dialog */}
      {parsedTemplate && showPreview && detailedSpaces.length > 0 && (
        <BatchDownloadViewer
          visible={showPreview}
          onHide={() => setShowPreview(false)}
          elements={parsedTemplate.elements}
          pageSize={parsedTemplate.pageSize}
          spaces={detailedSpaces}
        />
      )}
    </div>
  );
};

export default BatchPrintStickers;

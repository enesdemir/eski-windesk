import React, { useState } from "react";
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { MultiSelect } from 'primereact/multiselect';
import { Dropdown } from 'primereact/dropdown';
import { Toast } from 'primereact/toast';
import { Divider } from 'primereact/divider';
import { ProgressSpinner } from 'primereact/progressspinner';
import { useTranslation } from 'react-i18next';
import { useComponentsForStickersQuery, useComponentDetailsForStickerLazyQuery } from '../../graphql/queries/asset/componentsForStickers.queries.general.hooks';
import { useComponentStickerTemplatesQuery } from '@/graphql/queries/asset/componentStickerTemplates.queries.general.hooks';
import BatchDownloadViewer from '../components/BatchDownloadViewer.jsx';

const BatchPrintStickers = () => {
  const { t } = useTranslation(['common']);
  const [selectedComponents, setSelectedComponents] = useState<any[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [parsedTemplate, setParsedTemplate] = useState<any | null>(null);
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(false);
  const [detailedComponents, setDetailedComponents] = useState<any[]>([]);
  const toastRef = React.useRef<Toast>(null);

  // Fetch all components (simple query with id and name only)
  const { data: componentsData, loading: componentsLoading, error: componentsError } = useComponentsForStickersQuery();

  // Lazy query for detailed component information
  const [fetchComponentDetails, { loading: detailsLoading }] = useComponentDetailsForStickerLazyQuery();

  // Fetch all component sticker templates
  const { data: templatesData, loading: templatesLoading, error: templatesError } = useComponentStickerTemplatesQuery();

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
    if (!selectedComponents || selectedComponents.length === 0) {
      showToast('warn', t('Warning'), t('Please select at least one component'));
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

    // Fetch detailed information for selected components
    try {
      const componentIds = selectedComponents.map(component => component.id);
      const { data } = await fetchComponentDetails({
        variables: {
          where: {
            id_IN: componentIds
          }
        }
      });

      if (data?.assetServerComponents) {
        // Map component data to the format expected by BatchDownloadViewer
        const mappedComponents = data.assetServerComponents.map((component: any) => ({
          // Use component name as the primary identifier
          name: component.name || '',
          code: component.assetIdentifier || '',
          key: component.key || '',
          
          // Basic component fields
          id: component.id ? component.id.toString() : '',
          assetIdentifier: component.assetIdentifier || '',
          barCode: component.barCode || '',
          serialNo: component.serialNo || '',
          tagNumber: component.tagNumber || '',
          description: component.description || '',
          type: component.type || '',
          className: component.className || '',
          trId: component.trId || '',
          parentId: component.parentId || '',
          
          // Dates
          installationDate: component.installationDate || '',
          warrantyStartDate: component.warrantyStartDate || '',
          createdAt: component.createdAt || '',
          updatedAt: component.updatedAt || '',
          
          // Warranty information
          warrantyDurationLabor: component.warrantyDurationLabor ? component.warrantyDurationLabor.toString() : '',
          warrantyDurationParts: component.warrantyDurationParts ? component.warrantyDurationParts.toString() : '',
          
          // Status flags
          isActive: component.isActive ? 'Yes' : 'No',
          isDeleted: component.isDeleted ? 'Yes' : 'No',
          canDelete: component.canDelete ? 'Yes' : 'No',
          canDisplay: component.canDisplay ? 'Yes' : 'No',
          externalNode: component.externalNode ? 'Yes' : 'No',
          
          // Tags (array to string)
          tags: Array.isArray(component.tag) ? component.tag.join(', ') : '',
          
          // Location information (primary location)
          locationName: component.locatedInFacilityStructures?.[0]?.name || '',
          locationKey: component.locatedInFacilityStructures?.[0]?.key || '',
          locationType: component.locatedInFacilityStructures?.[0]?.type || '',
          locationClass: component.locatedInFacilityStructures?.[0]?.class || '',
          locationReferenceId: component.locatedInFacilityStructures?.[0]?.referenceId || '',
          locationReferenceLabel: Array.isArray(component.locatedInFacilityStructures?.[0]?.referenceLabel) 
            ? component.locatedInFacilityStructures[0].referenceLabel.join(', ') 
            : '',
          locationTrId: component.locatedInFacilityStructures?.[0]?.trId || '',
          locationUrl: component.locatedInFacilityStructures?.[0]?.url || '',
          
          // All locations (if component is in multiple locations)
          allLocations: component.locatedInFacilityStructures?.map((loc: any) => loc.name).join(', ') || '',
          allLocationKeys: component.locatedInFacilityStructures?.map((loc: any) => loc.key).join(', ') || '',
          
          // System information (primary system)
          systemName: component.systemsSystemOf?.[0]?.name || '',
          systemKey: component.systemsSystemOf?.[0]?.key || '',
          systemDescription: component.systemsSystemOf?.[0]?.description || '',
          systemClassName: component.systemsSystemOf?.[0]?.className || '',
          systemExternalId: component.systemsSystemOf?.[0]?.externalIdentifier || '',
          systemExternalObject: component.systemsSystemOf?.[0]?.externalObject || '',
          systemExternalSystem: component.systemsSystemOf?.[0]?.externalSystem || '',
          systemTrId: component.systemsSystemOf?.[0]?.trId || '',
          systemIsActive: component.systemsSystemOf?.[0]?.isActive ? 'Yes' : 'No',
          
          // All systems (if component belongs to multiple systems)
          allSystems: component.systemsSystemOf?.map((sys: any) => sys.name).join(', ') || '',
          allSystemKeys: component.systemsSystemOf?.map((sys: any) => sys.key).join(', ') || '',
          
          // Duration units
          durationUnit: component.classifiedByDurationUnits?.[0]?.name || '',
          durationUnitKey: component.classifiedByDurationUnits?.[0]?.key || '',
          warrantyDurationUnit: component.warrantyDurationUnitByDurationUnits?.[0]?.name || '',
          warrantyDurationUnitKey: component.warrantyDurationUnitByDurationUnits?.[0]?.key || '',
          
          // Contact information - Created By
          createdByName: component.createdByContacts?.[0]?.name || '',
          createdByKey: component.createdByContacts?.[0]?.key || '',
          createdByReferenceId: component.createdByContacts?.[0]?.referenceId || '',
          createdByType: component.createdByContacts?.[0]?.type || '',
          
          // Contact information - Warranty Labor Guarantor
          warrantyLaborContactName: component.warrantyGuarantorLaborByContacts?.[0]?.name || '',
          warrantyLaborContactKey: component.warrantyGuarantorLaborByContacts?.[0]?.key || '',
          warrantyLaborContactReferenceId: component.warrantyGuarantorLaborByContacts?.[0]?.referenceId || '',
          warrantyLaborContactType: component.warrantyGuarantorLaborByContacts?.[0]?.type || '',
          
          // Contact information - Warranty Parts Guarantor
          warrantyPartsContactName: component.warrantyGuarantorPartsByContacts?.[0]?.name || '',
          warrantyPartsContactKey: component.warrantyGuarantorPartsByContacts?.[0]?.key || '',
          warrantyPartsContactReferenceId: component.warrantyGuarantorPartsByContacts?.[0]?.referenceId || '',
          warrantyPartsContactType: component.warrantyGuarantorPartsByContacts?.[0]?.type || '',
          
          // Additional contacts (virtual relation)
          additionalContactsNames: component.hasVirtualRelationContacts?.map((c: any) => c.name).join(', ') || '',
          additionalContactsKeys: component.hasVirtualRelationContacts?.map((c: any) => c.key).join(', ') || '',
          
          // Images
          imageUrl: component.images?.find((img: any) => img.main)?.url || component.images?.[0]?.url || '',
          imageName: component.images?.find((img: any) => img.main)?.name || component.images?.[0]?.name || '',
          imageKey: component.images?.find((img: any) => img.main)?.key || component.images?.[0]?.key || '',
          allImageUrls: component.images?.map((img: any) => img.url).join(', ') || '',
          allImageNames: component.images?.map((img: any) => img.name).join(', ') || '',
          imageCount: component.images?.length ? component.images.length.toString() : '0',
          
          // Documents
          documentUrl: component.documents?.[0]?.url || '',
          documentName: component.documents?.[0]?.name || '',
          documentKey: component.documents?.[0]?.key || '',
          allDocumentUrls: component.documents?.map((doc: any) => doc.url).join(', ') || '',
          allDocumentNames: component.documents?.map((doc: any) => doc.name).join(', ') || '',
          documentCount: component.documents?.length ? component.documents.length.toString() : '0',
        }));

        setDetailedComponents(mappedComponents);
        setShowPreview(true);
      } else {
        showToast('error', t('Error'), t('Failed to fetch component details'));
      }
    } catch (error) {
      console.error('Error fetching component details:', error);
      showToast('error', t('Error'), t('Failed to fetch component details'));
    }
  };

  // Prepare component options for MultiSelect
  const componentOptions = componentsData?.assetServerComponents.map((component: any) => ({
    optionLabel: (component.tagNumber ? component.tagNumber + ' - ' : '') + component.name + (component.serialNo ? ' (' + component.serialNo + ')' : ''),
    label: component.name,
    value: component,
    name: component.name,
    id: component.id
  })) || [];

  // Prepare template options for Dropdown
  const templateOptions = templatesData?.stickerTemplates?.map((template: any) => ({
    label: template.name || t('Unnamed Template'),
    value: template
  })) || [];

  return (
    <div className="p-4">
      <Toast ref={toastRef} />
      
      <Card title={t('Batch Print Component Stickers')} className="mb-4">
        <div className="flex flex-column gap-4">
          {/* Components Selection */}
          <div className="field">
            <label htmlFor="components" className="block text-sm font-medium mb-2">
              <i className="pi pi-box mr-2"></i>
              {t('Select Components')}
            </label>
            <MultiSelect
              id="components"
              value={selectedComponents}
              options={componentOptions}
              onChange={(e) => setSelectedComponents(e.value)}
              placeholder={t('Select components to print stickers')}
              filter
              optionLabel="optionLabel"
              showSelectAll
              display="chip"
              className="w-full"
              maxSelectedLabels={5}
              // disabled={componentsLoading || !!componentsError}
              virtualScrollerOptions={{ itemSize: 38 }}
              showClear
            />
            {selectedComponents.length > 0 && (
              <small className="text-600 mt-1 block">
                {selectedComponents.length} {t('component(s) selected')}
              </small>
            )}
            {componentsError && (
              <small className="text-red-500 mt-1 block">
                {t('Error loading components')}: {componentsError.message}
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
          {(selectedComponents.length > 0 || selectedTemplate) && (
            <div className="p-3 bg-blue-50 border-round">
              <h4 className="mt-0 mb-2 text-blue-900">
                <i className="pi pi-info-circle mr-2"></i>
                {t('Batch Print Summary')}
              </h4>
              <ul className="list-none p-0 m-0">
                <li className="flex align-items-center gap-2 mb-2">
                  <i className="pi pi-box text-blue-600"></i>
                  <strong>{t('Components')}:</strong> {selectedComponents.length} {t('selected')}
                </li>
                <li className="flex align-items-center gap-2 mb-2">
                  <i className="pi pi-file text-blue-600"></i>
                  <strong>{t('Template')}:</strong> {selectedTemplate ? selectedTemplate.name : t('Not selected')}
                </li>
                <li className="flex align-items-center gap-2">
                  <i className="pi pi-file-pdf text-blue-600"></i>
                  <strong>{t('Output')}:</strong> {selectedComponents.length} {t('page(s) in one PDF')}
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
              disabled={selectedComponents.length === 0 || !selectedTemplate || !parsedTemplate || isLoadingTemplate || detailsLoading}
              className="p-button-success"
            />
          </div>
        </div>
      </Card>

      {/* Batch Download Viewer Dialog */}
      {parsedTemplate && showPreview && detailedComponents.length > 0 && (
        <BatchDownloadViewer
          visible={showPreview}
          onHide={() => setShowPreview(false)}
          elements={parsedTemplate.elements}
          pageSize={parsedTemplate.pageSize}
          spaces={detailedComponents}
        />
      )}
    </div>
  );
};

export default BatchPrintStickers;

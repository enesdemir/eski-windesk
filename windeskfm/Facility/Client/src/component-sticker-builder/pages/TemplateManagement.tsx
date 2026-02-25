import React, { useState, useMemo } from 'react';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import { confirmDialog } from 'primereact/confirmdialog';
import { useTranslation } from 'react-i18next';
import { useComponentStickerTemplatesQuery } from '../../graphql/queries/asset/componentStickerTemplates.queries.general.hooks';
import { useDeleteStickerTemplatesMutation } from '../../graphql/mutations/asset/componentStickerTemplate.mutation.general.hooks';
import { useNavigate } from 'react-router-dom';

const TemplateManagement = () => {
  const { t } = useTranslation(['common']);
  const navigate = useNavigate();
  const toastRef = React.useRef<Toast>(null);
  const [globalFilter, setGlobalFilter] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);

  // Fetch templates
  const { data: templatesData, loading, error, refetch } = useComponentStickerTemplatesQuery();

  // Filter out deleted templates
  const activeTemplates = useMemo(() => {
    return templatesData?.stickerTemplates?.filter((template: any) => !template.isDeleted) || [];
  }, [templatesData]);

  // Delete mutation
  const [deleteStickerTemplates] = useDeleteStickerTemplatesMutation();

  const showToast = (severity: 'success' | 'info' | 'warn' | 'error', summary: string, detail: string) => {
    toastRef.current?.show({ severity, summary, detail, life: 3000 });
  };

  const handleEdit = (template: any) => {
    // Navigate to editor with template ID
    navigate(`/component-sticker-builder?templateId=${template.uid}`);
  };

  const handlePreview = (template: any) => {
    setSelectedTemplate(template);
    setShowPreviewDialog(true);
  };

  const handleCreateNew = () => {
    navigate('/component-sticker-builder');
  };

  const handleDelete = async (template: any) => {
    confirmDialog({
      message: t('Are you sure you want to delete this template?'),
      header: t('Delete Confirmation'),
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await deleteStickerTemplates({
            variables: {
              where: { uid: String(template.uid) }
            }
          });
          showToast('success', t('Success'), t('Template deleted successfully'));
          refetch(); // Refresh the list
        } catch (error: any) {
          showToast('error', t('Error'), t('Failed to delete template: ') + error.message);
        }
      },
      reject: () => {
        // User cancelled
      }
    });
  };

  const actionBodyTemplate = (rowData: any) => {
    return (
      <div className="flex gap-2">
        <Button
          icon="pi pi-eye"
          className="p-button-rounded p-button-info p-button-text"
          onClick={() => handlePreview(rowData)}
          tooltip={t('Preview')}
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon="pi pi-pencil"
          className="p-button-rounded p-button-success p-button-text"
          onClick={() => handleEdit(rowData)}
          tooltip={t('Edit')}
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon="pi pi-trash"
          className="p-button-rounded p-button-danger p-button-text"
          onClick={() => handleDelete(rowData)}
          tooltip={t('Delete')}
          tooltipOptions={{ position: 'top' }}
        />
      </div>
    );
  };

  const dateBodyTemplate = (rowData: any) => {
    if (!rowData.createdAt) return '-';
    return new Date(rowData.createdAt).toLocaleDateString();
  };

  const backgroundImageBodyTemplate = (rowData: any) => {
    if (!rowData.BackgroundImage?.url) return '-';
    return (
      <img 
        src={rowData.BackgroundImage.url} 
        alt="Background" 
        style={{ width: '100px', height: '60px', objectFit: 'cover', borderRadius: '4px' }}
      />
    );
  };

  const header = (
    <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
      <h4 className="m-0">{t('Component Sticker Templates')}</h4>
      <div className="flex gap-2">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder={t('Search templates...')}
          />
        </span>
        <Button
          label={t('Create New Template')}
          icon="pi pi-plus"
          onClick={handleCreateNew}
          className="p-button-success"
        />
      </div>
    </div>
  );

  const previewDialogFooter = (
    <div>
      <Button
        label={t('Close')}
        icon="pi pi-times"
        onClick={() => setShowPreviewDialog(false)}
        className="p-button-text"
      />
      <Button
        label={t('Edit')}
        icon="pi pi-pencil"
        onClick={() => {
          setShowPreviewDialog(false);
          handleEdit(selectedTemplate);
        }}
        className="p-button-success"
      />
    </div>
  );

  return (
    <div className="p-4">
      <Toast ref={toastRef} />

      <Card>
        <DataTable
          value={activeTemplates}
          loading={loading}
          paginator
          rows={10}
          rowsPerPageOptions={[5, 10, 25, 50]}
          dataKey="uid"
          globalFilter={globalFilter}
          header={header}
          emptyMessage={t('No templates found')}
          responsiveLayout="scroll"
        >
          <Column
            field="name"
            header={t('Template Name')}
            sortable
            filter
            filterPlaceholder={t('Search by name')}
            style={{ minWidth: '200px' }}
          />
          <Column
            field="BackgroundImage"
            header={t('Background Image')}
            body={backgroundImageBodyTemplate}
            style={{ minWidth: '150px' }}
          />
          <Column
            field="createdAt"
            header={t('Created Date')}
            body={dateBodyTemplate}
            sortable
            style={{ minWidth: '150px' }}
          />
          <Column
            body={actionBodyTemplate}
            header={t('Actions')}
            exportable={false}
            style={{ minWidth: '150px', textAlign: 'center' }}
          />
        </DataTable>
      </Card>

      {/* Preview Dialog */}
      <Dialog
        visible={showPreviewDialog}
        onHide={() => setShowPreviewDialog(false)}
        header={t('Template Preview')}
        footer={previewDialogFooter}
        style={{ width: '70vw' }}
        modal
      >
        {selectedTemplate && (
          <div className="flex flex-column gap-3">
            <div className="flex flex-column gap-2">
              <div className="flex gap-2">
                <strong>{t('Template Name')}:</strong>
                <span>{selectedTemplate.name}</span>
              </div>
              {selectedTemplate.createdAt && (
                <div className="flex gap-2">
                  <strong>{t('Created Date')}:</strong>
                  <span>{new Date(selectedTemplate.createdAt).toLocaleString()}</span>
                </div>
              )}
            </div>
            
            {selectedTemplate.BackgroundImage?.url && (
              <div className="flex flex-column gap-2">
                <strong>{t('Background Image')}:</strong>
                <img
                  src={selectedTemplate.BackgroundImage.url}
                  alt="Template Background"
                  style={{ maxWidth: '100%', maxHeight: '500px', objectFit: 'contain', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
            )}

            {selectedTemplate.templateSchema && (
              <div className="flex flex-column gap-2">
                <strong>{t('Template Details')}:</strong>
                <div className="p-3 bg-gray-100 border-round">
                  {(() => {
                    try {
                      const schema = JSON.parse(selectedTemplate.templateSchema);
                      return (
                        <div>
                          <p><strong>{t('Elements')}:</strong> {schema.elements?.length || 0}</p>
                          {schema.pageSize && (
                            <p><strong>{t('Page Size')}:</strong> {schema.pageSize.width} x {schema.pageSize.height} mm</p>
                          )}
                        </div>
                      );
                    } catch (e) {
                      return <p className="text-red-500">{t('Invalid template data')}</p>;
                    }
                  })()}
                </div>
              </div>
            )}
          </div>
        )}
      </Dialog>

      {error && (
        <div className="mt-3 p-3 bg-red-100 text-red-900 border-round">
          <i className="pi pi-exclamation-triangle mr-2"></i>
          {t('Error loading templates')}: {error.message}
        </div>
      )}
    </div>
  );
};

export default TemplateManagement;

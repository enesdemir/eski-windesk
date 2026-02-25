import React, { useState, useMemo, useCallback } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import { ConfirmDialog } from 'primereact/confirmdialog';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useEmployeeCardTemplatesQuery } from '@/graphql/queries/employee/employee.queries.general.hooks';
import { useUpdateEmployeeCardTemplatesMutation } from '@/graphql/mutations/employee/employeeCardTemplate.mutation.general.hooks';

const TemplateManagement = () => {
  const { t } = useTranslation(['common']);
  const navigate = useNavigate();
  const toastRef = React.useRef<Toast>(null);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<any | null>(null);
  const [templateToDeleteIndex, setTemplateToDeleteIndex] = useState<number>(-1);
  const [updateEmployeeCardTemplates, { loading: deleteLoading }] = useUpdateEmployeeCardTemplatesMutation();

  // Fetch templates using GraphQL query
  const { data: templatesData, loading, error, refetch } = useEmployeeCardTemplatesQuery();

  const showToast = (severity: 'success' | 'info' | 'warn' | 'error', summary: string, detail: string) => {
    toastRef.current?.show({ severity, summary, detail, life: 3000 });
  };

  // Filter templates to show only non-deleted ones
  const filteredTemplates = useMemo(() => {
    if (!templatesData?.employeeCardTemplates) return [];

    return templatesData.employeeCardTemplates.filter(
      (template: any) => !template?.isDeleted
    );
  }, [templatesData]);

  const getTemplateUid = (template: any): string | null => {
    if (template?.uid) return template.uid;
    try {
      if (template?.templateSchema) {
        const schema = JSON.parse(template.templateSchema);
        if (schema.uid) return schema.uid;
      }
    } catch (e) {
      // Ignore parse errors
    }
    return null;
  };

  const handleEdit = (template: any, index: number) => {
    if (template?.templateSchema) {
      navigate('/id-card-editor', {
        state: { templateSchema: template.templateSchema, templateUid: getTemplateUid(template) || undefined },
      });
      return;
    }
    navigate('/id-card-editor');
  };

  const handleCreateNew = () => {
    navigate('/id-card-editor');
  };

  const handleDelete = useCallback((template: any, index: number) => {
    setTemplateToDelete(template);
    setTemplateToDeleteIndex(index);
    setDeleteDialogVisible(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!templateToDelete) return;

    try {
      const uid = getTemplateUid(templateToDelete);
      if (!uid) {
        showToast('warn', t('Info'), t('Unable to delete template because UID is missing.'));
        setDeleteDialogVisible(false);
        setTemplateToDelete(null);
        return;
      }

      await updateEmployeeCardTemplates({
        variables: {
          where: { uid: String(uid) },
          update: { isDeleted: true },
        },
      });
      showToast('success', t('Success'), t('Template deleted successfully'));
      refetch(); // Refresh the list
    } catch (error: any) {
      showToast('error', t('Error'), t('Failed to delete template: ') + (error.message || 'Unknown error'));
    } finally {
      setDeleteDialogVisible(false);
      setTemplateToDelete(null);
    }
  }, [templateToDelete, t, updateEmployeeCardTemplates, refetch]);

  // Get template name from schema if available
  const getTemplateName = (template: any, index: number): string => {
    if (template?.name) return template.name;
    try {
      if (template.templateSchema) {
        const schema = JSON.parse(template.templateSchema);
        if (schema.name) {
          return schema.name;
        }
      }
    } catch (e) {
      // Ignore parse errors
    }
    return `${t('Template')} ${index + 1}`;
  };

  return (
    <div className="p-4">
      <style>{`
        .card-template-container {
          position: relative;
          display: inline-block;
          margin: 10px;
          border: 1px solid #ccc;
          border-radius: 8px;
          padding: 10px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          transition: box-shadow 0.2s ease, border-color 0.2s ease;
          background: white;
        }
        .card-template-container:hover {
          box-shadow: 0 4px 8px rgba(0,0,0,0.15);
          border-color: #007bff;
        }
        .card-template-img {
          border: 1px solid #ddd;
          max-width: 300px;
          max-height: 300px;
          height: auto;
          display: block;
          border-radius: 4px;
        }
        .card-template-actions {
          display: flex;
          gap: 5px;
          margin-top: 10px;
          justify-content: center;
        }
        .card-template-name {
          text-align: center;
          margin-top: 8px;
          font-weight: 500;
          color: #333;
        }
      `}</style>
      <Toast ref={toastRef} />
      <ConfirmDialog
        visible={deleteDialogVisible}
        onHide={() => {
          setDeleteDialogVisible(false);
          setTemplateToDelete(null);
        }}
        message={t('Are you sure you want to delete this template?')}
        header={t('Delete Confirmation')}
        icon="pi pi-exclamation-triangle"
        accept={confirmDelete}
        reject={() => {
          setDeleteDialogVisible(false);
          setTemplateToDelete(null);
        }}
      />

      <Card>
        <div className="flex flex-wrap gap-2 align-items-center justify-content-between mb-4">
          <h4 className="m-0">{t('ID Card Template Management')}</h4>
          <Button
            label={t('Create New Template')}
            icon="pi pi-plus"
            onClick={handleCreateNew}
            className="p-button-success"
          />
        </div>

        {loading && <p>{t('Loading card templates...')}</p>}
        {deleteLoading && <p>{t('Processing...')}</p>}
        
        {!loading && filteredTemplates.length === 0 && (
          <p>{t('No templates found')}</p>
        )}

        <div className="d-flex flex-wrap">
          {!loading && filteredTemplates.map((template: any, index: number) => (
            template?.BackgroundImage?.url && (
              <div key={index} className="card-template-container">
                <img
                  src={template.BackgroundImage.url}
                  alt={`Card Template ${index + 1}`}
                  className="card-template-img"
                />
                <div className="card-template-name">
                  {getTemplateName(template, index)}
                </div>
                <div className="card-template-actions">
                  <Button
                    icon="pi pi-pencil"
                    className="p-button-rounded p-button-success p-button-text"
                    onClick={() => handleEdit(template, index)}
                    tooltip={t('Edit')}
                    tooltipOptions={{ position: 'top' }}
                  />
                  <Button
                    icon="pi pi-trash"
                    className="p-button-rounded p-button-danger p-button-text"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleDelete(template, index);
                    }}
                    tooltip={t('Delete')}
                    tooltipOptions={{ position: 'top' }}
                  />
                </div>
              </div>
            )
          ))}
        </div>
      </Card>

      {error && (
        <div className="mt-3 p-3 bg-red-100 text-red-900 border-round">
          <i className="pi pi-exclamation-triangle mr-2"></i>
          {t('Error loading templates')}: {typeof error === 'string'
            ? error
            : error && typeof error === 'object' && 'message' in error && typeof (error as any).message === 'string'
              ? (error as any).message
              : 'Unknown error'}
        </div>
      )}
    </div>
  );
};

export default TemplateManagement;


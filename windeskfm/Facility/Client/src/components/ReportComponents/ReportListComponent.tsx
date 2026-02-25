import React from 'react';
import { Button } from 'primereact/button';
import { useTranslation } from 'react-i18next';

interface ReportItem {
  id: string | number;
  name: string;
  department: string;
  description?: string;
}

interface ReportListComponentProps {
  reports: ReportItem[];
  onNavigate?: (report: ReportItem) => void;
  title?: string;
}

const ReportListComponent: React.FC<ReportListComponentProps> = ({
  reports,
  onNavigate,
  title = 'Reports'
}) => {
  const { t } = useTranslation(['common']);

  const handleNavigate = (report: ReportItem) => {
    if (onNavigate) {
      onNavigate(report);
    }
  };

  return (
    <div className="card">
      <h4 style={{ color: '#495057', marginBottom: '1rem' }}>{title}</h4>
      
      <div className="report-list">
        {reports.map((report, index) => (
          <div 
            key={report.id} 
            className="report-item"
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '1rem',
              borderBottom: '1px solid #e9ecef',
              gap: '1rem'
            }}
          >
            {/* Number Circle */}
            <div
              style={{
                backgroundColor: '#6c757d',
                borderRadius: '50%',
                display: 'flex',
                width: '40px',
                height: '40px',
                justifyContent: 'center',
                alignItems: 'center',
                color: 'white',
                fontSize: '16px',
                fontWeight: 'bold',
                flexShrink: 0
              }}
            >
              {index + 1}
            </div>

            {/* Report Info */}
            <div style={{ flex: 1 }}>
              <div style={{ 
                fontSize: '16px', 
                fontWeight: '600', 
                color: '#495057',
                marginBottom: '0.25rem'
              }}>
                {report.name}
              </div>
              <div style={{ 
                fontSize: '14px', 
                color: '#6c757d'
              }}>
                {report.department}
              </div>
              {report.description && (
                <div style={{ 
                  fontSize: '12px', 
                  color: '#adb5bd',
                  marginTop: '0.25rem'
                }}>
                  {report.description}
                </div>
              )}
            </div>

            {/* Navigation Button */}
            <Button
              icon="pi pi-arrow-right"
              className="p-button-rounded p-button-text"
              onClick={() => handleNavigate(report)}
              style={{
                backgroundColor: '#007bff',
                borderColor: '#007bff',
                color: 'white'
              }}
              tooltip={t('Navigate to Report')}
              tooltipOptions={{ position: 'top' }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportListComponent; 
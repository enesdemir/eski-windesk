import React from 'react';
import TabSystemComponent from '../../components/TabSystem/TabSystemComponent';
import { t } from 'i18next';

// Import report components
import CategoryProtocolReport01 from './CategoryProtocolReports/reports/CategoryProtocolReport01';
import MymCallCenterReport01 from './MymCallCenterReports/tables/MymCallCenterReport01';
import { MymEk22AnalizReport01 } from './MymEk22AnalizReports/tables/MymEk22AnalizReport01';
import MymResponseEscalationReport01 from './MymResponseEscalationReports/tables/MymResponseEscalationReport01';


interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const MymManagementReportsPage = () => {
  const mymManagementReports: Report[] = [
    {
      id: 1,
      name: t('Kategori Protokolü Raporu'),
      code: 'CATEGORY_REPORT.01',
      description: t('Kategori protokolü raporu a detailed list of requests filtered by variable ranges'),
    },
    {
      id: 2,
      name: t('Çağrı Merkezi Raporu'),
      code: 'CALL_CENTER_REPORT.01',
      description: t('Çağrı merkezi raporu a detailed list of requests filtered by variable ranges'),
    },
    {
      id: 3,
      name: t('Hizmet Kullanıcıları Raporu'),
      code: 'SERVICE_USER_REPORT.01',
      description: t('Hizmet kullanıcıları raporu a detailed list of requests filtered by variable ranges'),
    },
    {
      id: 4,
      name: t('Saha Talep iptal Raporu'),
      code: 'SERVICE_CANCEL_REPORT.01',
      description: t('Saha talep iptal raporu a detailed list of requests filtered by variable ranges'),
    },
    {
      id: 5,
      name: t('Saha Talep iptal Analizi '),
      code: 'SERVICE_CANCEL_ANALYSIS.01',
      description: t('Saha talep iptal analizi raporu a detailed list of requests filtered by variable ranges'),
    },
    {
      id: 6,
      name: t('Yanıtlama Eskelasyon Analizi '),
      code: 'RESPONSE_DELAY.01',
      description: t('Yanıtlama eskelasyon analizi raporu a detailed list of requests filtered by variable ranges'),
    },
    {
      id: 7,
      name: t('EK22 Analiz   '),
      code: 'EK22.01',
      description: t('EK22 analiz raporu a detailed list of requests filtered by variable ranges'),
    },
    {
      id: 8,
      name: t('Ek Süreç Analiz '),
      code: 'PROCESS_ANALYSIS.01',
      description: t('Ek süreç analizi raporu a detailed list of requests filtered by variable ranges'),
    },
    {
      id: 9,
      name: t('Ek Hizmet Gerektirir Analiz '),
      code: 'AST_ANALYSIS.01',
      description: t('Ek hizmet gerektirir analizi raporu a detailed list of requests filtered by variable ranges'),
    },
    {
      id: 10,
      name: t('Mefruşat Taşıma Analizi '),
      code: 'MFRUSAT_TRANSFER_ANALYSIS.01',
      description: t('Mefruşat taşıma analizi raporu a detailed list of requests filtered by variable ranges'),
    },
    {
      id: 11,
      name: t('Randevu Talepler Analizi '),
      code: 'APPOINTMENT_REQUEST_ANALYSIS.01',
      description: t('Randevu talepler analizi raporu a detailed list of requests filtered by variable ranges'),
    },
  ];

  const mymManagementReportComponents = [
    { id: 1, component: CategoryProtocolReport01 },
    { id: 2, component: MymCallCenterReport01 },
    { id: 6, component: MymResponseEscalationReport01 },
    { id: 7, component: MymEk22AnalizReport01 },
  ];

  return (
    <TabSystemComponent
      title={t('MYM Management Reports')}
      reports={mymManagementReports}
      reportComponents={mymManagementReportComponents}
    />
  );
};

export default MymManagementReportsPage;



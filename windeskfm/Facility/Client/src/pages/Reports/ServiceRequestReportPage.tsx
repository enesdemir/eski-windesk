import React from 'react';
import TabSystemComponent from '../../components/TabSystem/TabSystemComponent';
import { t } from 'i18next';

// Import report components
import RequestDataReport01 from './RequestDataReports/reports/RequestDataReport01';
import SpaceReport01 from './SpaceReports/reports/SpaceReport01';
import SlaMonitoring02 from './SlaMonitoring Reports/reports/SlaMonitoring02';
import PenalizedRequestsReport01 from './PenalizedRequestsReports/reports/PenalizedRequestsReport01';


interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const ServiceRequestReportPage = () => {
  const requestDataReports: Report[] = [
    {
      id: 1,
      name: t('Request Data Report'),
      code: 'OPERATION.01.01',
      description: t('Request dataset reports a detailed list of requests filtered by variable ranges'),
    }, 
     {
      id: 2,
      name: t('Cezalı Talepler Raporu'),
      code: 'PENALIZED.01',
      description: t('Cezalı talepler raporu a detailed list of penalized requests filtered by variable ranges'),
    },
 
    {
      id: 3,
      name: t('Açık Talepler SLA Raporu'),
      code: 'SLA.01',
      description: t('Açık talepler sla raporu a detailed list of requests filtered by variable ranges'),
    },
    {
      id: 4,
      name: t('Tüm Talepler SLA Raporu'),
      code: 'SLA.02',
      description: t('Tüm talepler sla raporu a detailed list of requests filtered by variable ranges'),
    },
    {
      id: 5,
      name: t('Alan Sınıflandırılması Raporu'),
      code: 'SPACE.01',
      description: t('Alan sınıflandırılması raporu a detailed list of requests filtered by variable ranges'),
    },
    {
      id: 6,
      name: t('Talep İtiraz Raporu'),
      code: 'ISSUE.01',
      description: t('Talep itiraz raporu a detailed list of requests filtered by variable ranges'),
    },
    {
      id: 7,
      name: t('Kök Neden Analizi Raporu'),
      code: 'ROOT_CAUSE.01',
      description: t('Kök neden analizi raporu a detailed list of requests filtered by variable ranges'),
    },
    {
      id: 8,
      name: t('Mahal Bazında Talepler Raporu'),
      code: 'LOCATION.01',
      description: t('Mahal bazında talepler raporu a detailed list of requests filtered by variable ranges'),
    },
  
  ];


  const reportComponents = [
    { id: 1, component: RequestDataReport01 },
    { id: 2, component: PenalizedRequestsReport01 },
    { id: 3, component: SlaMonitoring02 },
    { id: 4, component: SlaMonitoring02 },
    { id: 5, component: SpaceReport01 },
  ];

  return (
    <TabSystemComponent
      title={t('Service Request Reports')}
      reports={requestDataReports}
      reportComponents={reportComponents}
    />
  );
};

export default ServiceRequestReportPage;



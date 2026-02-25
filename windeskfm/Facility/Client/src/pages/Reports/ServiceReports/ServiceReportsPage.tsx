import React from 'react';
import TabSystemComponent from '../../../components/TabSystem/TabSystemComponent';
import { t } from 'i18next';

// Import report components
import ServiceReport01 from './reports/ServiceReport01';
import ServiceReport02 from './reports/ServiceReport02';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const ServiceReportsPage = () => {
  const serviceReports: Report[] = [
    {
      id: 1,
      name: t('Root Cause Analysis'),
      code: 'SERVICE.01',
      description: t('Root Cause Analysis Report provides detailed analysis of root causes for incidents'),
    },
    {
      id: 2,
      name: t('Incident Title Analysis'),
      code: 'SERVICE.02',
      description: t('Incident Title Analysis Report provides analysis of incidents by title'),
    },
  ];

  const reportComponents = [
    { id: 1, component: ServiceReport01 },
    { id: 2, component: ServiceReport02 },
  ];

  return (
    <TabSystemComponent
      title={t('Service Reports')}
      reports={serviceReports}
      reportComponents={reportComponents}
    />
  );
};

export default ServiceReportsPage;


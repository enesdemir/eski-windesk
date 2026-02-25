import React from 'react';
import TabSystemComponent from '../../../components/TabSystem/TabSystemComponent';
import { t } from 'i18next';

// Import report components
import RequestDataReport01 from './reports/RequestDataReport01';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const RequestDataReportsPage = () => {
  const requestDataReports: Report[] = [
    {
      id: 1,
      name: t('Request Data Report'),
      code: 'OPERATION.01.01',
      description: t('Request dataset reports a detailed list of requests filtered by variable ranges'),
    },
  ];


  const reportComponents = [
    { id: 1, component: RequestDataReport01 },
  ];

  return (
    <TabSystemComponent
      title={t('Request Data Reports')}
      reports={requestDataReports}
      reportComponents={reportComponents}
    />
  );
};

export default RequestDataReportsPage;



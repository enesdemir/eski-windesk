import React from 'react';
import TabSystemComponent from '../../components/TabSystem/TabSystemComponent';
import { t } from 'i18next';

// Import report components
import CategoryProtocolReport01 from './CategoryProtocolReports/reports/CategoryProtocolReport01';


interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const MymActivityReportsPage = () => {
  const mymActivityReports: Report[] = [
    {
      id: 1,
      name: t('Summary of All Service Requests'),
      code: 'F01',
      description: t('Comprehensive overview of all service requests with detailed statistics and filtering options'),
    },
    {
      id: 2,
      name: t('Summary of Failures and Quality Defects'),
      code: 'F02',
      description: t('Report showing breakdown of failures and quality issues with categorization and analysis'),
    },
    {
      id: 3,
      name: t('Affected Functional Areas in the Field'),
      code: 'F03',
      description: t('Analysis of functional areas impacted by service requests and maintenance activities'),
    },
    {
      id: 4,
      name: t('Requests Not Corrected on Time'),
      code: 'F04',
      description: t('List of service requests that were not resolved within the specified time frame with delay analysis'),
    },
    {
      id: 5,
      name: t('Deductions from Service Payment'),
      code: 'F05',
      description: t('Report detailing financial deductions applied to service payments based on performance metrics'),
    },
    {
      id: 6,
      name: t('Number of Error Points'),
      code: 'F06',
      description: t('Statistical report showing error point calculations and scoring for service quality assessment'),
    },
  ];

  const mymActivityReportComponents = [
    { id: 1, component: CategoryProtocolReport01 },
  ];

  return (
    <TabSystemComponent
      title={t('MYM Management Reports')}
      reports={mymActivityReports}
      reportComponents={mymActivityReportComponents}
    />
  );
};

export default MymActivityReportsPage;



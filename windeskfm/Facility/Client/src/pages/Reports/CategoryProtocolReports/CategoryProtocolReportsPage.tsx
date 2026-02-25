import React from 'react';
import TabSystemComponent from '../../../components/TabSystem/TabSystemComponent';
import { useTranslation } from 'react-i18next';

// Import report components
import CategoryProtocolReport01 from './reports/CategoryProtocolReport01';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const CategoryProtocolReportsPage = () => {
  const { t } = useTranslation(['common']);
  
  const categoryProtocolReports: Report[] = [
    {
      id: 1,
      name: t("Category Protocol Reports"),
      code: 'CP.01',
      description: t("Displays category protocol performance metrics and parameters.")
    },
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: CategoryProtocolReport01 },
  ];

  return (
    <TabSystemComponent
      title={t("Category Protocol Reports")}
      reports={categoryProtocolReports}
      reportComponents={reportComponents}
    />
  );
};

export default CategoryProtocolReportsPage;


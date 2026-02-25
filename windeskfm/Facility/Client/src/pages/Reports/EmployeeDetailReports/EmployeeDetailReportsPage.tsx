import React from 'react';
import TabSystemComponent from '../../../components/TabSystem/TabSystemComponent';
import { useTranslation } from 'react-i18next';

// Import report components
import EmployeeDetailReport01 from './reports/EmployeeDetailReport01';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const EmployeeDetailReportsPage = () => {
  const { t } = useTranslation(['common']);
  
  const employeeDetailReports: Report[] = [
    {
      id: 1,
      name: t("Employee Detail Reports"),
      code: 'ED.01',
      description: t("Displays detailed employee information and status.")
    },
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: EmployeeDetailReport01 },
  ];

  return (
    <TabSystemComponent
      title={t("Employee Detail Reports")}
      reports={employeeDetailReports}
      reportComponents={reportComponents}
    />
  );
};

export default EmployeeDetailReportsPage;


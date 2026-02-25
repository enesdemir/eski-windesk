import React from 'react';
import TabSystemComponent from '../../../components/TabSystem/TabSystemComponent';
import { useTranslation } from 'react-i18next';

// Import report components
import RequestTypeReport01 from './reports/RequestTypeReport01';
import RequestTypeReport02 from './reports/RequestTypeReport02';
import RequestTypeReport03 from './reports/RequestTypeReport03';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const RequestTypeReportsPage = () => {
  const { t } = useTranslation(['common']);
  
  const requestTypeReports: Report[] = [
    {
      id: 1,
      name: t("User Service Authorizations"),
      code: 'RT.01',
      description: t("Comprehensive report showing all services authorized for users with detailed user information, workspace details, and authorization status")
    },
    {
      id: 2,
      name: t("User Service Permissions"),
      code: 'RT.02',
      description: t("Detailed report displaying all users assigned to specific services with user codes, names, workspace information, and permission status")
    },
    {
      id: 3,
      name: t("User Authorization Report"),
      code: 'RT.03',
      description: t("Comprehensive report showing user authorizations with employee information, services, roles, groups, and company details")
    },
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: RequestTypeReport01 },
    { id: 2, component: RequestTypeReport02 },
    { id: 3, component: RequestTypeReport03 },
  ];

  return (
    <TabSystemComponent
      title={t("Service User List")}
      reports={requestTypeReports}
      reportComponents={reportComponents}
    />
  );
};

export default RequestTypeReportsPage;


import React from 'react';
import TabSystemComponent from '../../../components/TabSystem/TabSystemComponent';
import { t } from 'i18next';

// Import report components
import SlaMonitoring01 from './reports/SlaMonitoring01';
import SlaMonitoring02 from './reports/SlaMonitoring02';
import SlaMonitoring03 from './reports/SlaMonitoring03';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const SlaMonitoringReportsPage = () => {
  
  const slaMonitoringReports: Report[] = [
    // {
    //   id: 1,
    //   name: t("Tüm SLA Talepleri"),
    //   code: 'SLA.01',
    //   description: t("Tüm SLA taleplerinin listesi"),
    // },
    {
      id: 2,
      name: t("Açık SLA Talepleri"),
      code: 'SLA.02',   
      description: t("Açık SLA taleplerinin listesi")
    },
    // {
    //   id: 3,
    //   name: t("SLA Monitoring Report - Closed SLA Requests"),
    //   code: 'SLA.03',
    //   description: t("List of all closed SLA requests")
    // },
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: SlaMonitoring01 },
    { id: 2, component: SlaMonitoring02 },
    { id: 3, component: SlaMonitoring03 },
  ];

  return (
    <TabSystemComponent
      title={t("SLA Gözlem Raporları")}
      reports={slaMonitoringReports}
      reportComponents={reportComponents}
    />
  );
};

export default SlaMonitoringReportsPage;

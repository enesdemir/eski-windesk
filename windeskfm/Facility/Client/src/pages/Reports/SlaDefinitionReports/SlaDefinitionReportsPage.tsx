import React from 'react';
import TabSystemComponent from '../../../components/TabSystem/TabSystemComponent';
import { useTranslation } from 'react-i18next';

// Import report components
import SlaDefinitionReport01 from './reports/SlaDefinitionReport01';
import SlaEk18CalculationValues from './reports/SlaEk18CalculationValues';
import SlaTriggeringConditions from './reports/SlaTriggeringConditions';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const SlaDefinitionReportsPage = () => {
  const { t } = useTranslation(['common']);
  
  const slaDefinitionReports: Report[] = [
    {
      id: 1,
      name: t("SLA Definition Reports"),
      code: 'SLA.DEF.01',
      description: t("Displays SLA definition details and parameters.")
    },
    {
      id: 2,
      name: t("SLA EK18 Calculation Values"),
      code: 'SLA.DEF.02',
      description: t("Displays SLA EK18 calculation values and parameters.")
    },
    {
      id: 3,
      name: t("SLA Triggering Conditions"),
      code: 'SLA.DEF.03',
      description: t("Displays SLA triggering conditions and parameters.")
    },
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: SlaDefinitionReport01 },
    { id: 2, component: SlaEk18CalculationValues },
    { id: 3, component: SlaTriggeringConditions },
  ];

  return (
    <TabSystemComponent
      title={t("SLA Definition Reports")}
      reports={slaDefinitionReports}
      reportComponents={reportComponents}
    />
  );
};

export default SlaDefinitionReportsPage;


import React from "react";
import TabSystemComponent from "../../../components/TabSystem/TabSystemComponent";
import { useTranslation } from "react-i18next";

import MymCallCenterReport01 from "./reports/MymCallCenterReport01";

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const MymCallCenterReportsPage = () => {
  const { t } = useTranslation(["common"]);

  const mymCallCenterReports: Report[] = [
    {
      id: 1,
      name: t("MYM Call Center Report"),
      code: "MCC.01",
      description: t("Displays MYM call center report data."),
    },
  ];

  const reportComponents = [{ id: 1, component: MymCallCenterReport01 }];

  return (
    <TabSystemComponent
      title={t("MYM Call Center Reports")}
      reports={mymCallCenterReports}
      reportComponents={reportComponents}
    />
  );
};

export default MymCallCenterReportsPage;

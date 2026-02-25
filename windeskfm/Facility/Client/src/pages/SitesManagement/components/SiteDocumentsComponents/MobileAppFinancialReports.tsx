import React from "react";
import { CommonDocumentTab } from "./components/CommonDocumentTab";
import { DocumentTypes } from "./types/DocumentTypes";

export const MobileAppFinancialReports = () => {
  return <CommonDocumentTab documentType={DocumentTypes.MOBILE_APP_FINANCIAL_REPORTS} />;
};

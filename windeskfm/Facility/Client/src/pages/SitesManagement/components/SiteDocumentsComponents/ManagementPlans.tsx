import React from "react";
import { CommonDocumentTab } from "./components/CommonDocumentTab";
import { DocumentTypes } from "./types/DocumentTypes";

export const ManagementPlans = () => {
  return <CommonDocumentTab documentType={DocumentTypes.MANAGEMENT_PLANS} />;
};

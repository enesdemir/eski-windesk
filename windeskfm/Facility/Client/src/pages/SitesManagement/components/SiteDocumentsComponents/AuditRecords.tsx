import React from "react";
import { CommonDocumentTab } from "./components/CommonDocumentTab";
import { DocumentTypes } from "./types/DocumentTypes";

export const AuditRecords = () => {
  return <CommonDocumentTab documentType={DocumentTypes.AUDIT_RECORDS} />;
};

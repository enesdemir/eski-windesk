import React from "react";
import { CommonDocumentTab } from "./components/CommonDocumentTab";
import { DocumentTypes } from "./types/DocumentTypes";

export const ResolutionBooks = () => {
  return <CommonDocumentTab documentType={DocumentTypes.RESOLUTION_BOOKS} />;
};

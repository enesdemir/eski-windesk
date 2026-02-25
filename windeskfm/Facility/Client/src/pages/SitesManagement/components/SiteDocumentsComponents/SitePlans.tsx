import React from "react";
import { CommonDocumentTab } from "./components/CommonDocumentTab";
import { DocumentTypes } from "./types/DocumentTypes";

export const SitePlans = () => {
  return <CommonDocumentTab documentType={DocumentTypes.SITE_PLANS} />;
};

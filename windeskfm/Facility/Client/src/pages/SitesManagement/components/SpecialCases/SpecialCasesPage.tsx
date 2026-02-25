import React from "react";
import { useParams } from "react-router-dom";
import { SpecialCasesTable } from "./components/SpecialCasesTable";

interface Params {
  siteListData: any;
}

export const SpecialCasesPage = () => {
  const params = useParams();
  const siteId = params.id || "";

  return <>
  <SpecialCasesTable />
  </>;
};

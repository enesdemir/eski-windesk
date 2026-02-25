import React from "react";
import { useParams } from "react-router-dom";

interface Params {
  siteListData: any;
}

export const ContractedCompaniesPage = ({ siteListData }: Params) => {
  const params = useParams();
  const siteId = params.id || "";

  return <>Anlaşmalı Firmalar CRUD</>;
};

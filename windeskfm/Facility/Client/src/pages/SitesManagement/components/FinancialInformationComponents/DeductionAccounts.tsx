import { ProgressSpinner } from "primereact/progressspinner";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import useToast from "@/hooks/useToast";

interface Params {
  siteListData: any;
}

export const DeductionAccounts = ({ siteListData }: Params) => {
  const params = useParams();
  const [data, setData] = useState<any>();
  const { t } = useTranslation(["common"]);

  return <>Kesinti hesapları</>;
};

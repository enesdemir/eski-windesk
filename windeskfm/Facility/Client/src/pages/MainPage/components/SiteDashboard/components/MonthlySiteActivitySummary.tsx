import { Chart } from "primereact/chart";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

export const MonthlySiteActivitySummary = () => {
  const { t } = useTranslation(["common"]);

  const activityData = [
    {
      name: "Tahsilat Toplamı",
      amount: "1,000,000",
    },
    {
      name: "Ödeme Toplamı",
      amount: "500,000",
    },
    {
      name: "Yeni İcra",
      amount: "150",
    },
    {
      name: "Şikayet Sayısı",
      amount: "75",
    },
    {
      name: "Arıza Sayısı",
      amount: "30",
    },
    {
      name: "Personel Girişi",
      amount: "20",
    },
    {
      name: "İşten Ayrılan Personel",
      amount: "5",
    },
  ];

  return (
    <>
      <div className="card" style={{minHeight:"40rem"}}>
        <h4>{t("Monthly Site Activity Summary")}</h4>

        <DataTable value={activityData} paginator rows={7}>
          <Column field="name" header={t("Activity Name")}></Column>
          <Column field="amount" header={t("Amount")}></Column>
        </DataTable>
      </div>
    </>
  );
};

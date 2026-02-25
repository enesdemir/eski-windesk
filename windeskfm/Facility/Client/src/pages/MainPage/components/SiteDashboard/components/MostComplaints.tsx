import { Chart } from "primereact/chart";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

export const MostComplaints = () => {
  const { t } = useTranslation(["common"]);

  const complaintsData = [
    {
      name: "Site A",
      image: "https://via.placeholder.com/150",
      piece: 250,
      key: 1,
    },
    {
      name: "Site B",
      image: "https://via.placeholder.com/150",
      piece: 300,
      key: 2,
    },
    {
      name: "Site C",
      image: "https://via.placeholder.com/150",
      piece: 150,
      key: 3,
    },
    {
      name: "Site D",
      image: "https://via.placeholder.com/150",
      piece: 200,
      key: 4,
    },
    {
      name: "Site E",
      image: "https://via.placeholder.com/150",
      piece: 100,
      key: 5,
    },
    {
      name: "Site F",
      image: "https://via.placeholder.com/150",
      piece: 180,
      key: 6,
    },

  ];

  const imageBodyTemplate = (data: any) => {
    console.log(data);
    return (
      <span
        style={{
          backgroundColor: "pink",
          borderRadius: "50%",
          display: "inline-flex",
          width: "32px",
          height: "32px",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "14px",
        }}
      >
        {data.key}
      </span>
    );
  };

  return (
    <>
      <div className="card" style={{minHeight:"40rem"}}>
        <h4>{t("Sites with the Most Complaints")}</h4>

        <DataTable value={complaintsData} paginator rows={5}>
          <Column body={imageBodyTemplate}></Column>
          <Column field="name" header={t("Name")}></Column>
          <Column field="piece" header={t("Piece")}></Column>
        </DataTable>
      </div>
    </>
  );
};

import React, { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import useTable from "@/hooks/useTable";
import { FilterType } from "@/Enums/Common/common.enum";
import { SortDirection } from "@/Enums/Common/common.enum";
import SignumTable from "@/components/SignumTable/SignumTable";
import { useVirtualSpacesQuery } from "@/graphql/queries/site/spacesByWsId.queries.general.hooks";
import { IColumn } from "@/interfaces/signumTable";

import { useLazyParams } from "@/hooks/useLazyParams";
import {
  useGetLimeSurveyAnswersAsExcelMutation,
  useGetLimeSurveysMutation,
  useGetLimeSurveyUrlMutation,
} from "@/graphql/mutations/site/limeSurvey.mutation.hooks";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { get } from "http";
import { ProgressSpinner } from "primereact/progressspinner";
import { Dialog } from "primereact/dialog";
import { Menu } from "primereact/menu";
import { Button } from "primereact/button";
import { SignumTableOverlayPanel } from "@/components/SignumComponents";
import SurveySiteConnectDialog from "./SurveySiteConnectDialog";

export default function LimeSurveyTable() {
  const { t } = useTranslation();
  const [selectedItem, setSelectedItem] = React.useState<any>(null);
  const [URL, setURL] = React.useState<any>({});

  const [siteDialog, setSiteDialog] = React.useState<boolean>(false);
  const op = useRef<any>(null);

  const [getLimeSurveysMutation, { data: limeSurveyData, loading: limeSurveyLoading, error: limeSurveyError }] =
    useGetLimeSurveysMutation({});
  const [getLimeSurveyUrlMutation, { data: limeSurveyURL, loading: limeSurveyURLLoading, error: limeSurveyURLError }] =
    useGetLimeSurveyUrlMutation();
  const [
    getLimeSurveyAnswersAsExcelMutation,
    { data: limeAnswersData, loading: limeAnswersLoading, error: limeAnswersError },
  ] = useGetLimeSurveyAnswersAsExcelMutation({});

  useEffect(() => {
    getLimeSurveysMutation();
  }, []);

  const activeBodyTemplate = (rowData: any) => {
    return rowData.active === "Y" ? (
      <i className="pi pi-check text-green-500"></i>
    ) : (
      <i className="pi pi-times text-red-400"></i>
    );
  };
  const downloadAnswers = (rowData: any) => {
    getLimeSurveyAnswersAsExcelMutation({ variables: { input: { surveyId: rowData.sid } } }).then((res) => {
      const base64 = res.data?.getLimeSurveyAnswersAsExcel?.data?.excelBase64;
      if (base64) {
        const linkSource = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64}`;
        const downloadLink = document.createElement("a");
        const fileName = `${rowData.surveyls_title}_Answers.xlsx`;

        downloadLink.href = linkSource;
        downloadLink.download = fileName;
        downloadLink.click();
      }
    });
  };
  const handleRowClick = (rowData: any) => {
    setSelectedItem(rowData);
    getLimeSurveyUrlMutation({ variables: { input: { surveyId: rowData.data.sid } } }).then((res) => {
      const url = res.data?.getLimeSurveyUrl?.data?.url;
      if (url) {
        setURL(url);
        window.open(url, "_blank")?.focus();
      }
    });
  };
  const connectToSite = (rowData: any) => {
    getLimeSurveyUrlMutation({ variables: { input: { surveyId: rowData.sid } } }).then((res) => {
      rowData.url = res.data?.getLimeSurveyUrl?.data?.url;
    });
    setSelectedItem(rowData);
    setSiteDialog(true);
  };

  const optionsBodyTemplate = (rowData: any) => {
    const items = [
      {
        label: t("Add the survey to the site"),
        icon: "pi pi-link",
        command: () => connectToSite(rowData),
      },
      {
        label: t("Download Answers as Excel"),
        icon: "pi pi-download",
        command: () => downloadAnswers(rowData),
      },
      {
        label: t("Open Survey"),
        icon: "pi pi-external-link",
        command: () => handleRowClick({ data: rowData }),
      },
    ];
    let menu: Menu | null = null;
    return (
      <>
        <Menu model={items} popup ref={(el) => (menu = el)} />
        <SignumTableOverlayPanel
          op={op}
          rowData={rowData}
          onClick={(e) => menu?.toggle(e)}
          menuItems={items}
        ></SignumTableOverlayPanel>
      </>
    );
  };
  return (
    <div className="relative card">
      <DataTable
        value={limeSurveyData?.getLimeSurveys?.data?.surveys ?? []}
        tableStyle={{ minWidth: "60rem" }}
        scrollable
        scrollHeight="40rem"
        loading={limeSurveyLoading || limeSurveyURLLoading || limeAnswersLoading}
        emptyMessage={t("No sessions found")}
        // onRowClick={handleRowClick}
        // className="cursor-pointer"
      >
        <Column field="sid" header="ID" />
        <Column field="surveyls_title" header={t("Survey Name")} sortable />
        <Column field="startdate" header={t("Start Date")} sortable />
        <Column field="expires" header={t("End Date")} sortable />
        <Column field="active" header={t("Active")} body={activeBodyTemplate} />
        <Column header="" body={optionsBodyTemplate} style={{ width: "4rem", textAlign: "center" }} />
      </DataTable>
      {siteDialog && <SurveySiteConnectDialog selectedItem={selectedItem} setSiteDialog={setSiteDialog} />}
    </div>
  );
}

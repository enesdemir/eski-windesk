import React, { useState, useEffect, useRef, useMemo } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { usePenaltyParametersQuery } from "@/graphql/queries/workorder/sla.queries.general.hooks";
import { ProgressSpinner } from "primereact/progressspinner";
import { Card } from "primereact/card";
import { FileUpload } from "primereact/fileupload";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { useAppSelector } from "@/app/hook";
import { useTranslation } from "react-i18next";
import axios from "axios";
import moment from "moment";
import env from "@env";
import FormulaBuilder from "./FormulaBuilder";

interface DataItem {
  [key: string]: any;
}

const PenaltyParametersTable = () => {
  const { data: initialApiData, loading: loading, error: queryError, refetch } = usePenaltyParametersQuery({});

  const [parsedData1, setParsedData1] = useState<DataItem[]>([]);
  const [columnsData1, setColumnsData1] = useState<string[]>([]);

  const [parsedData2, setParsedData2] = useState<DataItem[]>([]);
  const [columnsData2, setColumnsData2] = useState<string[]>([]);

  const [parsedData3, setParsedData3] = useState<DataItem[]>([]);
  const [columnsData3, setColumnsData3] = useState<string[]>([]);

  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const toast = useRef<Toast>(null);
  const fileUploadRef = useRef<any>(null);
  const auth = useAppSelector((state) => state.auth);
  const [token, setToken] = useState(auth.auth.token);
  const { t } = useTranslation(["common"]);
  const [loadingFile, setLoadingFile] = useState(false);

  const useMemoFormulaBuilderVariables = useMemo(() => {
    if(!parsedData2) return [];
    console.log(parsedData1)
    console.log(parsedData1.map(col => col?.classType))
    console.log([...new Set(parsedData1.map(col => col?.classType))])
  
    return [...new Set(parsedData1.map(col => col?.classType))]
  },[parsedData2])


  const processPenaltyParameters = (params: any, source: "api" | "file") => {
    if (!params) {
      setParsedData1([]);
      setColumnsData1([]);
      setParsedData2([]);
      setColumnsData2([]);
      setLastUpdated(null);
      return;
    }

    let effectiveUpdatedAt = params.updatedAt;
    if (source === "file" && !effectiveUpdatedAt) {
      effectiveUpdatedAt = new Date().toISOString();
    }

    if (effectiveUpdatedAt) {
      try {
        const date = moment(effectiveUpdatedAt).format("DD-MM-YYYY HH:mm:ss");
        setLastUpdated(date);
      } catch (e) {
        setLastUpdated(effectiveUpdatedAt);
      }
    } else {
      setLastUpdated(null);
    }

    // 1.Tablo

    let data1ToParse = params.usageService;
    if (typeof params.usageService === "object" && params.usageService !== null) {
      data1ToParse = JSON.stringify(params.usageService);
    }

    if (data1ToParse && typeof data1ToParse === "string") {
      try {
        const jsonData1: DataItem[] = JSON.parse(data1ToParse);
        if (Array.isArray(jsonData1) && jsonData1.length > 0) {
          setParsedData1(jsonData1);
          setColumnsData1(Object.keys(jsonData1[0]));
        } else {
          setParsedData1([]);
          setColumnsData1([]);
        }
      } catch (e: any) {
        setParsedData1([]);
        setColumnsData1([]);
      }
    } else if (params.usageService === undefined && source === "file") {
      setParsedData1([]);
      setColumnsData1([]);
    } else if (params.hasOwnProperty("usageService")) {
      setParsedData1([]);
      setColumnsData1([]);
    }

    // 2.Tablo

    let data2ToParse = params.serviceHDK;
    if (typeof params.serviceHDK === "object" && params.serviceHDK !== null) {
      data2ToParse = JSON.stringify(params.serviceHDK);
    }
    if (data2ToParse && typeof data2ToParse === "string") {
      try {
        const jsonData2: DataItem[] = JSON.parse(data2ToParse);
        if (Array.isArray(jsonData2) && jsonData2.length > 0) {
          setParsedData2(jsonData2);
          setColumnsData2(Object.keys(jsonData2[0]));
        } else {
          setParsedData2([]);
          setColumnsData2([]);
        }
      } catch (e: any) {
        setParsedData2([]);
        setColumnsData2([]);
      }
    } else if (params.serviceHDK === undefined && source === "file") {
      setParsedData2([]);
      setColumnsData2([]);
    } else if (params.hasOwnProperty("serviceHDK")) {
      setParsedData2([]);
      setColumnsData2([]);
    }

    // 3.Tablo

    let data3ToParse = params.biza;
    if (typeof params.biza === "object" && params.biza !== null) {
      data3ToParse = JSON.stringify(params.biza);
    }
    if (data3ToParse && typeof data3ToParse === "string") {
      try {
        const jsonData3: DataItem[] = JSON.parse(data3ToParse);
        if (Array.isArray(jsonData3) && jsonData3.length > 0) {
          setParsedData3(jsonData3);
          setColumnsData3(Object.keys(jsonData3[0]));
        } else {
          setParsedData3([]);
          setColumnsData3([]);
        }
      } catch (e: any) {
        setParsedData3([]);
        setColumnsData3([]);
      }
    } else if (params.biza === undefined && source === "file") {
      setParsedData3([]);
      setColumnsData3([]);
    } else if (params.hasOwnProperty("biza")) {
      setParsedData3([]);
      setColumnsData3([]);
    }
  };

  useEffect(() => {
    if (initialApiData && initialApiData.penaltyParameters && initialApiData.penaltyParameters.length > 0) {
      const apiParams = initialApiData.penaltyParameters[0];
      processPenaltyParameters(apiParams, "api");
    } else if (!loading && !queryError) {
      processPenaltyParameters(null, "api");
    }
  }, [initialApiData, loading, queryError]);

  if (loading || loadingFile) {
    return (
      <div className="p-d-flex p-jc-center p-ai-center" style={{ height: "calc(100vh - 100px)", textAlign: "center" }}>
        <ProgressSpinner
          style={{ width: "50px", height: "50px" }}
          strokeWidth="8"
          fill="var(--surface-ground)"
          animationDuration=".5s"
        />
        <p style={{ marginLeft: "10px", fontSize: "1.2em" }}>{t("Loading...")}</p>
      </div>
    );
  }

  const renderColumns = (columnKeys: string[]) => {
    return columnKeys.map((colKey) => (
      <Column key={colKey} field={colKey} header={t(colKey)} style={{ minWidth: "150px" }} />
    ));
  };

  const updatedAtCardHeader = (
    <div className="p-d-flex p-jc-between p-ai-center">
      <span>{t("Last Updated")}:</span>
      {lastUpdated ? <span style={{ fontWeight: "normal" }}>{lastUpdated}</span> : <span>-</span>}
    </div>
  );

  const exampleExcelPath = "/documents/SLA_Kesinti_ve_Hata_Puani.xlsx";

  const uploadCSV = (e: any) => {
    const file = e.files[0];
    const url: any = env.VITE_API_WORKSPACE + "sla/uploadPenaltyParameters";
    const formData = new FormData();

    formData.append("file", file);
    formData.append("fileName", file.name);
    const config = {
      headers: {
        "content-type": "multipart/form-data",
        Authorization: "Bearer " + token,
      },
    };
    setLoadingFile(true);
    axios
      .post(url, formData, config)
      .then((response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("File uploaded"),
          life: 3000,
        });
        refetch();
        setLoadingFile(false);
      })

      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });

    fileUploadRef.current.clear();
  };
  // const forrmullaBuilderVariables = useMemo(() => {
  //   if(!columnsData2) return [];
  //   console.log(columnsData2)
  //   return new Set(...columnsData2.map(col => col?.code))
  // },[columnsData2])

  const handleTemplateDownload = async () => {
    try {
      const response = await fetch(exampleExcelPath);
      const clonedResponse = response.clone();
      if (response.ok) {
        const textContent = await clonedResponse.text();

        // Eğer gelen içerik bir HTML sayfası ise (yani yönlendirme yapıldıysa), hata ver.
        // Genellikle SPA'lar bulunamayan yollar için index.html döndürür.
        if (
          textContent.trim().toLowerCase().startsWith("<!doctype html") ||
          textContent.trim().toLowerCase().startsWith("<html")
        ) {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("Template file not found"),
            life: 3000,
          });
          return; 
        }

        // Eğer içerik HTML değilse, bu gerçek dosyadır
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;

        const originalFileName = exampleExcelPath.split("/").pop() || "template.xlsx";
        link.setAttribute("download", originalFileName);

        document.body.appendChild(link);
        link.click();

        link.remove();
        window.URL.revokeObjectURL(url);
      } else {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Template file not found!"),
          life: 3000,
        });
      }
    } catch (error) {
      console.error("Error during file download:", error);
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("An error occurred while checking the file."),
        life: 3000,
      });
    }
  };


  return (
    <div style={{ padding: "1rem" }}>
      <Toast ref={toast} />

      <Card style={{ marginBottom: "1rem" }}>
        <div>
          <FileUpload
            ref={fileUploadRef}
            name="excelFile"
            accept=".xlsx, .xls"
            maxFileSize={10000000}
            emptyTemplate={<p className="m-0">{t("Drag and drop an Excel file here or click to select.")}</p>}
            customUpload={true}
            uploadHandler={uploadCSV}
            chooseLabel={t("Choose File")}
            uploadLabel={t("Upload")}
            cancelLabel={t("Cancel")}
            disabled={loading}
          />

          <div className="w-1 mt-2" style={{ textAlign: "center" }}>
            <Button
              label={t("Download Template")}
              icon="pi pi-download"
              className="p-button-text p-button-outlined p-button-secondary"
              onClick={handleTemplateDownload}
            />
          </div>
        </div>
      </Card>

      <Card subTitle={updatedAtCardHeader} style={{ marginBottom: "2rem" }}></Card>

      <Card subTitle={t("Usage-Service Penalty Rate/Error Score")} style={{ marginBottom: "2rem" }}>
        <DataTable
          value={parsedData1}
          tableStyle={{ minWidth: "50rem" }}
          emptyMessage={t("items not found")}
          size="small"
        >
          {columnsData1.length > 0 ? (
            renderColumns(columnsData1)
          ) : (
            <Column body={() => t("No column information or empty data.")}></Column>
          )}
        </DataTable>
      </Card>

      <Card subTitle={t("Service Correction Coefficient")} style={{ marginBottom: "2rem" }}>
        <DataTable
          value={parsedData2}
          tableStyle={{ minWidth: "50rem" }}
          emptyMessage={t("items not found")}
          size="small"
        >
          {columnsData2.length > 0 ? (
            renderColumns(columnsData2)
          ) : (
            <Column body={() => t("No column information or empty data.")}></Column>
          )}
        </DataTable>
      </Card>

      <Card style={{ marginBottom: "2rem" }} subTitle={t("BIZA Coefficient")}>
        <DataTable
          value={parsedData3}
          tableStyle={{ minWidth: "50rem" }}
          emptyMessage={t("items not found")}
          size="small"
        >
          {columnsData3.length > 0 ? (
            renderColumns(columnsData3)
          ) : (
            <Column body={() => t("No column information or empty data.")}></Column>
          )}
        </DataTable>
      </Card>

      <Card subTitle={t("Penalty Equations")}>
          <FormulaBuilder variablesProp={useMemoFormulaBuilderVariables} />
      </Card>
    </div>
  );
};

export default PenaltyParametersTable;

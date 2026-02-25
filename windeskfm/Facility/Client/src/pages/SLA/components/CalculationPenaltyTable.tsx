import React, { useState, useEffect } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useTranslation } from "react-i18next";
import { usePenaltyParametersQuery } from "@/graphql/queries/workorder/sla.queries.general.hooks";
import { SLAType } from "@/Enums/Workorder/workorder.enum";

interface AllValuesType {
  slaType?: string;
  importanceLevel?: string;
  heClass?: string;
  hysClass?: string;
  hdsClass?: string;
  areaClass?: string;
  keClass?: string;
  kysClass?: string;
  kdsClass?: string;
  service?: string;
  [key: string]: any;
}

interface Params {
  allSlaValues: AllValuesType | null | undefined;
}

interface PenaltyParameterDataItem {
  "slaType": string;
  "classType": string;
  "value": string;
  "code": string;
  "penaltyRate": number;
  "errorScore": number;
}

interface FormattedPenaltyData {
  classType: string;
  value: string;
  code: string;
  penaltyRate: number;
  errorScore: number;
}

interface ServiceParameterDataItem {
  "serviceCode": string;
  "service": string;
  "serviceCorrectionCoefficient": number;
}

interface FormattedServiceData {
  service: string;
  code: string;
  serviceCorrectionFactor: number;
}

interface BIZAParameterDataItem {
  "BIZA": string;
  "m2": number;
}

interface FormattedBIZAData {
  biza: string;
  m2: number;
}

const CalculationPenaltyTable = ({ allSlaValues }: Params) => {
  const [penaltyTableData, setPenaltyTableData] = useState<FormattedPenaltyData[]>([]);
  const [serviceTableData, setServiceTableData] = useState<FormattedServiceData[]>([]);
  const [bizaTableData, setBizaTableData] = useState<FormattedBIZAData[]>([]);
  const { data, loading, error } = usePenaltyParametersQuery({});
  const { t } = useTranslation(["common"]);

  useEffect(() => {
    setPenaltyTableData([]);
    setServiceTableData([]);
    setBizaTableData([]);

    if (loading || error || !data || !data.penaltyParameters || data.penaltyParameters.length === 0 || !allSlaValues) {
      return;
    }

    const penaltyParamsSource = data.penaltyParameters[0];
    if (!penaltyParamsSource) {
      console.log("Ceza parametreleri bulunamadı.");
      return;
    }

    // 1.Tablo
    if (penaltyParamsSource.usageService) {
      try {
        if (typeof penaltyParamsSource.usageService !== "string") {
          console.log("Hata: penaltyParameters.data1 bir string değil.", penaltyParamsSource.usageService);
        } else {
          const parsedData1: PenaltyParameterDataItem[] = JSON.parse(penaltyParamsSource.usageService);
          if (!Array.isArray(parsedData1)) {
            console.log("Hata: Parse edilen penaltyParameters.data1 bir dizi değil.", parsedData1);
          } else {
            let targetCodes: string[] = [];
            const slaType = allSlaValues?.slaType;

            if (slaType === SLAType.ServiceDeficiency) {
              targetCodes = [
                allSlaValues.importanceLevel,
                allSlaValues.heClass,
                allSlaValues.hysClass,
                allSlaValues.hdsClass,
              ].filter((code): code is string => typeof code === "string" && code.trim() !== "");
            } else if (slaType === SLAType.UsageDeficiency) {
              targetCodes = [allSlaValues.areaClass, allSlaValues.keClass, allSlaValues.kysClass, allSlaValues.kdsClass].filter(
                (code): code is string => typeof code === "string" && code.trim() !== "",
              );
            }

            if (targetCodes.length > 0) {
              const filteredAndFormattedPenaltyData = parsedData1
                .filter(
                  (item: PenaltyParameterDataItem) =>
                    item && typeof item.code === "string" && targetCodes.includes(item.code),
                )
                .map(
                  (item: PenaltyParameterDataItem): FormattedPenaltyData => ({
                    classType: item["classType"],
                    value: item["value"],
                    code: item["code"],
                    penaltyRate: item["penaltyRate"],
                    errorScore: item["errorScore"],
                  }),
                );
              setPenaltyTableData(filteredAndFormattedPenaltyData);
            }
          }
        }
      } catch (e) {
        console.log("penaltyParameters.data1 işlenirken hata oluştu:", e);
      }
    } else {
      console.log("penaltyParameters.data1 mevcut değil.");
    }

    // 2.Tablo
    if (allSlaValues?.slaType === SLAType.ServiceDeficiency) {
      if (penaltyParamsSource.serviceHDK && allSlaValues.service) {
        try {
          if (typeof penaltyParamsSource.serviceHDK !== "string") {
            console.log("Hata: penaltyParameters.data2 bir string değil.", penaltyParamsSource.serviceHDK);
          } else {
            const parsedData2: ServiceParameterDataItem[] = JSON.parse(penaltyParamsSource.serviceHDK);
            if (!Array.isArray(parsedData2)) {
              console.log("Hata: Parse edilen penaltyParameters.data2 bir dizi değil.", parsedData2);
            } else {
              const targetServiceCode = allSlaValues.service;
              const foundServiceItems = parsedData2
                .filter(
                  (item: ServiceParameterDataItem) =>
                    item && typeof item["serviceCode"] === "string" && item["serviceCode"] === targetServiceCode,
                )
                .map(
                  (item: ServiceParameterDataItem): FormattedServiceData => ({
                    service: item["service"],
                    code: item["serviceCode"],
                    serviceCorrectionFactor: item["serviceCorrectionCoefficient"],
                  }),
                );
              setServiceTableData(foundServiceItems);
            }
          }
        } catch (e) {
          console.log("penaltyParameters.data2 işlenirken hata oluştu:", e);
        }
      } else {
        if (!allSlaValues.service) {
          console.log("allValues.service, serviceDeficiency tipi için eksik. Hizmet tablosu doldurulamıyor.");
        }
        if (!penaltyParamsSource.serviceHDK) {
          console.log("penaltyParameters.data2 eksik. Hizmet tablosu doldurulamıyor.");
        }
      }
    }

    // 3.Tablo
    if (allSlaValues?.slaType === SLAType.UsageDeficiency) {
      if (penaltyParamsSource.biza) {
        try {
          if (typeof penaltyParamsSource.biza !== "string") {
            console.log("Hata: penaltyParameters.data3 bir string değil.", penaltyParamsSource.biza);
          } else {
            const parsedData3: BIZAParameterDataItem[] = JSON.parse(penaltyParamsSource.biza);
            if (!Array.isArray(parsedData3)) {
              console.log("Hata: Parse edilen penaltyParameters.data3 bir dizi değil.", parsedData3);
            } else {
              const foundServiceItems = parsedData3.map(
                (item: BIZAParameterDataItem): FormattedBIZAData => ({
                  biza: item["BIZA"],
                  m2: item["m2"],
                }),
              );
              setBizaTableData(foundServiceItems);
            }
          }
        } catch (e) {
          console.log("penaltyParameters.data3 işlenirken hata oluştu:", e);
        }
      } else {
        if (!penaltyParamsSource.biza) {
          console.log("penaltyParameters.data3 eksik. Hizmet tablosu doldurulamıyor.");
        }
      }
    }
  }, [allSlaValues, data, loading, error]);

  if (loading) {
    return <p>{t("Loading...")}</p>;
  }

  return (
    <>
      <DataTable value={penaltyTableData} tableStyle={{ minWidth: "50rem" }} emptyMessage={t("items not found")}>
        <Column field="classType" header={t("Class Type")}></Column>
        <Column field="value" header={t("SLA Value")}></Column>
        <Column field="code" header={t("Code")}></Column>
        <Column field="penaltyRate" header={t("Penalty Rate")}></Column>
        <Column field="errorScore" header={t("Error Score")}></Column>
      </DataTable>

      {allSlaValues?.slaType === SLAType.ServiceDeficiency && (
        <div style={{ marginTop: "2rem" }}>
          <DataTable value={serviceTableData} tableStyle={{ minWidth: "50rem" }} emptyMessage={t("items not found")}>
            <Column field="service" header={t("Service")}></Column>
            <Column field="code" header={t("Service Code")}></Column>
            <Column field="serviceCorrectionFactor" header={t("Service Correction Coefficient")}></Column>
          </DataTable>
        </div>
      )}

      {allSlaValues?.slaType === SLAType.UsageDeficiency && (
        <div style={{ marginTop: "2rem" }}>
          <DataTable value={bizaTableData} tableStyle={{ minWidth: "50rem" }} emptyMessage={t("items not found")}>
            <Column field="biza" header={t("BIZA")}></Column>
            <Column field="m2" header={t("m2")}></Column>
          </DataTable>
        </div>
      )}
    </>
  );
};

export default CalculationPenaltyTable;

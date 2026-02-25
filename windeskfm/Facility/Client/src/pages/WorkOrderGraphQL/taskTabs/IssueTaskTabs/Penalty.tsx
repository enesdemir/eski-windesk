import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { usePenaltyParametersQuery } from "@/graphql/queries/workorder/sla.queries.general.hooks";
import { SLAType } from "@/Enums/Workorder/workorder.enum";
import moment from "moment";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { useAppSelector } from "@/app/hook";

interface Params {
  taskData: any;
  memorizedSubSlaData?: any;
}

interface PenaltyParameterDataItem {
  slaType: string;
  classType: string;
  value: string;
  code: string;
  penaltyRate: number;
  errorScore: number;
}

interface FormattedPenaltyData {
  classType: string;
  value: string;
  code: string;
  penaltyRate: number;
  errorScore: number;
}

interface ServiceParameterDataItem {
  serviceCode: string;
  service: string;
  serviceCorrectionCoefficient: number;
}

interface FormattedServiceData {
  service: string;
  code: string;
  serviceCorrectionFactor: number;
}

interface BIZAParameterDataItem {
  BIZA: string;
  m2: number;
}

interface FormattedBIZAData {
  biza: string;
  m2: number;
}

interface SubSlaTableData {
  type: string;
  subSlaType?: string;
  initialDuration: string;
  requestedExtension: string;
  approvedExtension: string;
  totalDuration: string;
  timeSpent: string;
  pendingDuration: string;
  startTime: string;
  endTime: string;
  penaltyPeriod: number;
}

export const Penalty = ({ taskData, memorizedSubSlaData }: Params) => {
  const [penaltyTableData, setPenaltyTableData] = useState<FormattedPenaltyData[]>([]);
  const [serviceTableData, setServiceTableData] = useState<FormattedServiceData[]>([]);
  const [bizaTableData, setBizaTableData] = useState<FormattedBIZAData[]>([]);
  const [slaTableData, setSlaTableData] = useState<any[]>([]);
  const [calculatedPenalty, setCalculatedPenalty] = useState<any[]>([]);
  const [subSlaTableData, setSubSlaTableData] = useState<SubSlaTableData[]>([]);
  const language = useAppSelector((state) => state.language.language);
  const { data, loading, error } = usePenaltyParametersQuery({});
  const { t } = useTranslation(["common"]);
  const timeFormat = language === "tr" ? "(g:s:d)" : "(d:hh:mm)";
  const timeFormatSeconds = language === "tr" ? "(g:s:d:sn)" : "(d:hh:mm:ss)";

  function sumTimeStrings(time1?: string, time2?: string): string {
    if (!time1) time1 = "000:00:00";
    if (!time2) time2 = "000:00:00";

    const [days1, hours1, minutes1] = time1.split(":").map(Number);
    const [days2, hours2, minutes2] = time2.split(":").map(Number);

    let totalMinutes = minutes1 + minutes2;
    let totalHours = hours1 + hours2 + Math.floor(totalMinutes / 60);
    let totalDays = days1 + days2 + Math.floor(totalHours / 24);

    totalMinutes %= 60;
    totalHours %= 24;

    const formattedDays = String(totalDays).padStart(3, "0");
    const formattedHours = String(totalHours).padStart(2, "0");
    const formattedMinutes = String(totalMinutes).padStart(2, "0");

    return `${formattedDays}:${formattedHours}:${formattedMinutes}`;
  }

  function convertSecondsToDuration(realTime: number) {
    // Negatif süreyi 0 olarak kabul et ve ondalık kısımları at
    const totalSeconds = Math.round(Math.max(0, realTime));

    // 1. Günleri Hesapla (86400 saniye = 1 gün)
    const days = Math.floor(totalSeconds / 86400);

    // 2. Kalan Saniyelerden Saatleri Hesapla (3600 saniye = 1 saat)
    // Önce toplam saniyeden günlere ayrılan kısmı çıkarıp kalanı al (totalSeconds % 86400)
    const hours = Math.floor((totalSeconds % 86400) / 3600);

    // 3. Kalan Saniyelerden Dakikaları Hesapla (60 saniye = 1 dakika)
    // Önce toplam saniyeden saatlere ayrılan kısmı çıkarıp kalanı al (totalSeconds % 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    // 4. Kalan Saniyeleri Hesapla
    const seconds = totalSeconds % 60;

    // İki haneli (00) format için yardımcı fonksiyon
    const pad = (num: number) => String(num).padStart(2, "0");

    return `${pad(days)}:${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  useEffect(() => {
    setPenaltyTableData([]);
    setServiceTableData([]);
    setBizaTableData([]);
    setSubSlaTableData([]);

    if (loading || error || !data || !data.penaltyParameters || data.penaltyParameters.length === 0 || !taskData) {
      return;
    }

    const penaltyParamsSource = data.penaltyParameters[0];
    if (!penaltyParamsSource) {
      console.log("Ceza parametreleri bulunamadı.");
      return;
    }

    // 1. penaltyTableData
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
            const slaType = taskData?.sla?.slaTypeConnection?.edges?.[0]?.node?.code;

            if (slaType === SLAType.ServiceDeficiency) {
              targetCodes = [
                taskData?.sla?.importanceLevelConnection?.edges?.[0]?.node?.code,
                taskData?.sla?.heClassConnection?.edges?.[0]?.node?.code,
                taskData?.sla?.hysClassConnection?.edges?.[0]?.node?.code,
                taskData?.sla?.hdsClassConnection?.edges?.[0]?.node?.code,
              ].filter((code): code is string => typeof code === "string" && code.trim() !== "");
            } else if (slaType === SLAType.UsageDeficiency) {
              targetCodes = [
                taskData?.sla?.areaClassConnection?.edges?.[0]?.node?.code,
                taskData?.sla?.keClassConnection?.edges?.[0]?.node?.code,
                taskData?.sla?.kysClassConnection?.edges?.[0]?.node?.code,
                taskData?.sla?.kdsClassConnection?.edges?.[0]?.node?.code,
              ].filter((code): code is string => typeof code === "string" && code.trim() !== "");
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

    // 2. serviceTableData
    if (taskData?.sla?.slaTypeConnection?.edges?.[0]?.node?.code === SLAType.ServiceDeficiency) {
      if (penaltyParamsSource.serviceHDK && taskData?.sla?.serviceConnection?.edges?.[0]?.node?.code) {
        try {
          if (typeof penaltyParamsSource.serviceHDK !== "string") {
            console.log("Hata: penaltyParameters.data2 bir string değil.", penaltyParamsSource.serviceHDK);
          } else {
            const parsedData2: ServiceParameterDataItem[] = JSON.parse(penaltyParamsSource.serviceHDK);
            if (!Array.isArray(parsedData2)) {
              console.log("Hata: Parse edilen penaltyParameters.data2 bir dizi değil.", parsedData2);
            } else {
              const targetServiceCode = taskData?.sla?.serviceConnection?.edges?.[0]?.node?.code;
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
        if (!taskData?.sla?.serviceConnection?.edges?.[0]?.node?.code) {
          console.log("allValues.service, serviceDeficiency tipi için eksik. Hizmet tablosu doldurulamıyor.");
        }
        if (!penaltyParamsSource.serviceHDK) {
          console.log("penaltyParameters.data2 eksik. Hizmet tablosu doldurulamıyor.");
        }
      }
    }

    // 3. bizaTableData
    if (taskData?.sla?.slaTypeConnection?.edges?.[0]?.node?.code === SLAType.UsageDeficiency) {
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

    // slaTableData
    if (taskData?.sla) {
      const slaData = taskData?.sla;
      setSlaTableData([
        { field: t("SLA Name"), value: slaData?.name },
        { field: t("Category Protocol"), value: slaData?.categoryProtocolCode },
        { field: t("Performance Parameter"), value: slaData?.performanceParameter },
        { field: t("SLA Type"), value: slaData?.slaTypeConnection?.edges?.[0]?.node?.name },
        { field: t("Service"), value: slaData?.serviceConnection?.edges?.[0]?.node?.name },
        { field: t("Parameter Title"), value: slaData?.performanceParameterTitle },
      ]);
    }

    // calculatedPenalty
    if (taskData?.sla) {
      const slaData = taskData?.sla;
      const calculatedData = [
        { field: t("Total Penalty Rate"), value: slaData?.slaCalculationPenaltyRate || "-" },
        { field: t("Total Error Score"), value: slaData?.slaCalculationErrorScore || "-" },
      ];
      setCalculatedPenalty(calculatedData);
    }

    // subSlaTableData - Process memorizedSubSlaData
    if (memorizedSubSlaData && Array.isArray(memorizedSubSlaData) && memorizedSubSlaData.length > 0) {
      const formattedSubSlaData: SubSlaTableData[] = memorizedSubSlaData
        .map((item: any) => {
          const type =
            item.subSlaType === "RSPP" ? t("Response") : item.subSlaType === "FXPP" ? t("Fix") : item.subSlaType;
          const initialDuration = item.startState?.time || "000:00:00";
          const requestedExtension = item.requestedExtensionTime || "000:00:00";
          const approvedExtension = item.approvedExtensionTime || "000:00:00";
          const totalDuration = sumTimeStrings(initialDuration, approvedExtension);
          const timeSpent = convertSecondsToDuration(item.realTime || 0);
          const pendingDuration = convertSecondsToDuration(item.blockStatesTime || 0);
          const startTime = convertToLocalDateTimeFromUTC(item.startState?.startDate, item?.timeZone) || "-";
          const endTime = convertToLocalDateTimeFromUTC(item.endState?.endDate, item?.timeZone) || "-";
          const penaltyPeriod = item.delayPeriod || 0;

          return {
            type,
            subSlaType: item.subSlaType,
            initialDuration,
            requestedExtension,
            approvedExtension,
            totalDuration,
            timeSpent,
            pendingDuration,
            startTime,
            endTime,
            penaltyPeriod,
          };
        })
        .sort((a, b) => {
          // RSPP (Response) önce, FXPP (Fix) sonra
          if (a.subSlaType === "RSPP" && b.subSlaType === "FXPP") return -1;
          if (a.subSlaType === "FXPP" && b.subSlaType === "RSPP") return 1;
          return 0;
        });

      setSubSlaTableData(formattedSubSlaData);
    }
  }, [taskData, data, loading, error, memorizedSubSlaData]);

  if (loading) {
    return <p>{t("Loading...")}</p>;
  }

  return (
    <>
      <h5> {t("Penalty")} </h5>
      <DataTable
        value={calculatedPenalty}
        tableStyle={{ minWidth: "40rem" }}
        emptyMessage={t("items not found")}
        showGridlines
      >
        <Column field="field" header={t("Calculation")}></Column>
        <Column field="value" header={t("Calculated")}></Column>
      </DataTable>

      <h5> {t("SLA Detail")} </h5>
      <DataTable
        value={subSlaTableData}
        tableStyle={{ minWidth: "40rem" }}
        emptyMessage={t("items not found")}
        showGridlines
      >
        <Column field="type" header=""></Column>
        <Column
          field="initialDuration"
          header={
            <>
              {t("Initial Duration")}
              <br />
              {timeFormat}
            </>
          }
        ></Column>
        <Column
          field="requestedExtension"
          header={
            <>
              {t("Requested Extension")}
              <br />
              {timeFormat}
            </>
          }
        ></Column>
        <Column
          field="approvedExtension"
          header={
            <>
              {t("Approved Extension")}
              <br />
              {timeFormat}
            </>
          }
        ></Column>
        <Column
          field="totalDuration"
          header={
            <>
              {t("Total Duration")}
              <br />
              {timeFormat}
            </>
          }
        ></Column>
        <Column
          field="timeSpent"
          header={
            <>
              {t("Time Spent")}
              <br />
              {timeFormatSeconds}
            </>
          }
        ></Column>
        <Column
          field="pendingDuration"
          header={
            <>
              {t("Pending Duration")}
              <br />
              {timeFormatSeconds}
            </>
          }
        ></Column>
        <Column field="startTime" header={t("Start Time")}></Column>
        <Column field="endTime" header={t("End Time")}></Column>
        <Column field="penaltyPeriod" header={t("Penalty Period")}></Column>
      </DataTable>

      <h5> {t("SLA Information")} </h5>
      <DataTable
        value={slaTableData}
        tableStyle={{ minWidth: "40rem" }}
        emptyMessage={t("items not found")}
        showHeaders={false}
        showGridlines
      >
        <Column field="field" header={t("Field")}></Column>
        <Column field="value" header={t("Value")}></Column>
      </DataTable>

      <h5> {t("Calculation Values")} </h5>
      <DataTable value={penaltyTableData} tableStyle={{ minWidth: "40rem" }} emptyMessage={t("items not found")}>
        <Column field="classType" header={t("Class Type")}></Column>
        <Column field="value" header={t("SLA Value")}></Column>
        <Column field="penaltyRate" header={t("Penalty Rate")}></Column>
        <Column field="errorScore" header={t("Error Score")}></Column>
      </DataTable>

      {taskData?.sla?.slaTypeConnection?.edges?.[0]?.node?.code === SLAType.ServiceDeficiency && (
        <div style={{ marginTop: "2rem" }}>
          <DataTable value={serviceTableData} tableStyle={{ minWidth: "40rem" }} emptyMessage={t("items not found")}>
            <Column field="service" header={t("Service")}></Column>
            <Column field="code" header={t("Service Code")}></Column>
            <Column field="serviceCorrectionFactor" header={t("Service Correction Coefficient")}></Column>
          </DataTable>
        </div>
      )}

      {taskData?.sla?.slaTypeConnection?.edges?.[0]?.node?.code === SLAType.UsageDeficiency && (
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

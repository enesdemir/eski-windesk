import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import moment from "moment";
import React from "react";
import { useTranslation } from "react-i18next";

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import { Divider } from "primereact/divider";
import "../styles/warehouse.scss";
import { useWarehouseOperationsQuery } from "@/graphql/queries/warehouse/warehouseOperations.queries.general.hooks";
import { useWarehousesQuery } from "@/graphql/queries/warehouse/warehouse.queries.general.hooks";
import { SortDirection } from "@/Enums/Common/common.enum";
import { format } from "date-fns";
import { useMemo, useEffect, useState } from "react";
import { useGetComponentsByKeysLazyQuery } from "@/graphql/queries/asset/components.queries.general.hooks";
import { useAssetSparesLazyQuery } from "@/graphql/queries/asset/spare.queries.general.hooks";
import { useResourcesLazyQuery } from "@/graphql/queries/asset/resource.queries.general.hooks";
import { useGetUsersByIdLazyQuery } from "@/graphql/queries/user/userGetAll.queries.general.hooks";
interface Params {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  operationData: any;
  warehouseId: any;
  operationTypes: string[];
}

export const CreatePDFComponenets = ({ show, setShow, operationData, warehouseId, operationTypes }: Params) => {
  const { t, i18n } = useTranslation(["common"]);
  const language = i18n.language;
  const [fileDownloadLoading, setFileDownloadLoading] = React.useState<any>(false);
  const [enrichedData, setEnrichedData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [getComponents] = useGetComponentsByKeysLazyQuery();
  const [getSpares] = useAssetSparesLazyQuery();
  const [getResources] = useResourcesLazyQuery();
  const [getUsers] = useGetUsersByIdLazyQuery();
  const [responsiblePerson, setResponsiblePerson] = useState<string>("-");
  const [responsiblePersonName, setResponsiblePersonName] = useState<string>("-");
  const [recipientPersonName, setRecipientPersonName] = useState<string>("-");
  const [delivererPersonName, setDelivererPersonName] = useState<string>("-");
  const [targetWarehouseName, setTargetWarehouseName] = useState<string>("-");
  const [sourceWarehouseName, setSourceWarehouseName] = useState<string>("-");

  const { data: warehouseData } = useWarehousesQuery({
    skip: !warehouseId,
    variables: {
      where: {
        uid: warehouseId,
      },
    },
  });

  const { data: targetWarehouseData } = useWarehousesQuery({
    skip: !operationData?.toWarehouseUid,
    variables: {
      where: {
        uid: operationData?.toWarehouseUid,
      },
    },
  });

  const { data: sourceWarehouseData } = useWarehousesQuery({
    skip: !operationData?.fromWarehouseUid,
    variables: {
      where: {
        uid: operationData?.fromWarehouseUid,
      },
    },
  });

  useEffect(() => {
    if (targetWarehouseData?.warehouses?.[0]?.name) {
      setTargetWarehouseName(targetWarehouseData.warehouses[0].name);
    } else {
      setTargetWarehouseName("-");
    }
  }, [targetWarehouseData]);

  useEffect(() => {
    if (sourceWarehouseData?.warehouses?.[0]?.name) {
      setSourceWarehouseName(sourceWarehouseData.warehouses[0].name);
    } else {
      setSourceWarehouseName("-");
    }
  }, [sourceWarehouseData]);

  const { data: operationsData, loading: operationsLoading } = useWarehouseOperationsQuery({
    skip: !operationTypes || operationTypes.length === 0 || !warehouseId || !operationData.documentNo,
    variables: {
      where: {
        isDeleted: false,
        warehouseUid: warehouseId,
        operationType_IN: operationTypes,
        documentNo: operationData.documentNo,
      },
      options: {
        sort: [
          {
            createdAt: SortDirection.Desc,
          },
        ],
      },
      warehouseOperationsConnectionWhere2: {
        isDeleted: false,
        warehouseUid: warehouseId,
        operationType_IN: operationTypes,
        documentNo: operationData.documentNo,
      },
    },
  });

  useEffect(() => {
    if (warehouseData?.warehouses?.[0]?.Users) {
      const users = warehouseData.warehouses[0].Users;
      if (users.length > 0) {
        // Purchase, counting_error, return from assignment, OUT assignment veya transfer işlemleri için responsiblePerson'ı set etme
        if (
          (operationData?.operationType === "IN" &&
            (operationData?.deliveryReason === "return_from_assignment" ||
              operationData?.deliveryReason === "purchase" ||
              operationData?.deliveryReason === "counting_error")) ||
          (operationData?.operationType === "OUT" && operationData?.deliveryReason === "assignment") ||
          operationData?.operationType === "TRANSFER/OUT" ||
          operationData?.operationType === "TRANSFER/IN"
        ) {
          return;
        }
        // Warehouse'un ilk kullanıcısını depo sorumlusu olarak kullan
        setResponsiblePerson(users[0].referenceId || "-");
      }
    }
  }, [warehouseData, operationData]);

  useEffect(() => {
    const fetchUserDetails = async () => {
      // Purchase, counting_error, return from assignment, OUT assignment veya transfer işlemleri için bu fonksiyonu çalıştırma
      if (
        (operationData?.operationType === "IN" &&
          (operationData?.deliveryReason === "return_from_assignment" ||
            operationData?.deliveryReason === "purchase" ||
            operationData?.deliveryReason === "counting_error")) ||
        (operationData?.operationType === "OUT" && operationData?.deliveryReason === "assignment") ||
        operationData?.operationType === "TRANSFER/OUT" ||
        operationData?.operationType === "TRANSFER/IN"
      ) {
        return;
      }

      if (!responsiblePerson || responsiblePerson === "-") return;

      try {
        const usersResult = await getUsers({
          variables: {
            parentOfUsersWhere2: { referenceId_IN: [responsiblePerson] },
            where: { isDeleted: false },
          },
        });

        const usersMap = new Map(
          usersResult.data?.users?.flatMap(
            (u: any) =>
              u.parentOfUsers?.map((parent: any) => [
                parent.referenceId,
                `${parent.firstName || ""} ${parent.lastName || ""}`.trim() || parent.username,
              ]) || [],
          ) || [],
        );

        const fullName = usersMap.get(responsiblePerson) as string;
        setResponsiblePersonName(fullName || "-");
      } catch (error) {
        console.error("Error fetching user details:", error);
        setResponsiblePersonName("-");
      }
    };

    fetchUserDetails();
  }, [responsiblePerson, getUsers, operationData]);

  useEffect(() => {
    const fetchRecipientDetails = async () => {
      // OUT + assignment için delivererReferenceId -> Teslim Eden (solda gösterilecek)
      if (operationData?.operationType === "OUT" && operationData?.deliveryReason === "assignment") {
        if (operationData?.delivererReferenceId && operationData.delivererReferenceId !== "-") {
          try {
            const usersResult = await getUsers({
              variables: {
                parentOfUsersWhere2: { referenceId_IN: [operationData.delivererReferenceId] },
                where: { isDeleted: false },
              },
            });

            const usersMap = new Map(
              usersResult.data?.users?.flatMap(
                (u: any) =>
                  u.parentOfUsers?.map((parent: any) => [
                    parent.referenceId,
                    `${parent.firstName || ""} ${parent.lastName || ""}`.trim() || parent.username,
                  ]) || [],
              ) || [],
            );

            const fullName = usersMap.get(operationData.delivererReferenceId) as string;
            setResponsiblePersonName(fullName || "-");
          } catch (error) {
            console.error("Error fetching deliverer details for OUT assignment:", error);
            setResponsiblePersonName("-");
          }
        }
        // deliveredByReferenceId (personel) alınacak
      }

      // OUT + return_to_supplier için delivererReferenceId -> Teslim Eden (solda gösterilecek)
      if (operationData?.operationType === "OUT" && operationData?.deliveryReason === "return_to_supplier") {
        if (operationData?.delivererReferenceId && operationData.delivererReferenceId !== "-") {
          try {
            const usersResult = await getUsers({
              variables: {
                parentOfUsersWhere2: { referenceId_IN: [operationData.delivererReferenceId] },
                where: { isDeleted: false },
              },
            });

            const usersMap = new Map(
              usersResult.data?.users?.flatMap(
                (u: any) =>
                  u.parentOfUsers?.map((parent: any) => [
                    parent.referenceId,
                    `${parent.firstName || ""} ${parent.lastName || ""}`.trim() || parent.username,
                  ]) || [],
              ) || [],
            );

            const fullName = usersMap.get(operationData.delivererReferenceId) as string;
            setResponsiblePersonName(fullName || "-");
          } catch (error) {
            console.error("Error fetching deliverer details for OUT return_to_supplier:", error);
            setResponsiblePersonName("-");
          }
        }
        return;
      }

      // Transfer/OUT işlemi için delivererReferenceId -> Teslim Eden (solda gösterilecek)
      if (operationData?.operationType === "TRANSFER/OUT") {
        if (operationData?.delivererReferenceId && operationData.delivererReferenceId !== "-") {
          try {
            const usersResult = await getUsers({
              variables: {
                parentOfUsersWhere2: { referenceId_IN: [operationData.delivererReferenceId] },
                where: { isDeleted: false },
              },
            });

            const usersMap = new Map(
              usersResult.data?.users?.flatMap(
                (u: any) =>
                  u.parentOfUsers?.map((parent: any) => [
                    parent.referenceId,
                    `${parent.firstName || ""} ${parent.lastName || ""}`.trim() || parent.username,
                  ]) || [],
              ) || [],
            );

            const fullName = usersMap.get(operationData.delivererReferenceId) as string;
            setResponsiblePersonName(fullName || "-");
          } catch (error) {
            console.error("Error fetching deliverer details for TRANSFER/OUT:", error);
            setResponsiblePersonName("-");
          }
        }
        return;
      }

      // Transfer/IN işlemi için delivererReferenceId -> Teslim Alan (sol tarafta gösterilecek)
      if (operationData?.operationType === "TRANSFER/IN") {
        if (operationData?.delivererReferenceId && operationData.delivererReferenceId !== "-") {
          try {
            const usersResult = await getUsers({
              variables: {
                parentOfUsersWhere2: { referenceId_IN: [operationData.delivererReferenceId] },
                where: { isDeleted: false },
              },
            });

            const usersMap = new Map(
              usersResult.data?.users?.flatMap(
                (u: any) =>
                  u.parentOfUsers?.map((parent: any) => [
                    parent.referenceId,
                    `${parent.firstName || ""} ${parent.lastName || ""}`.trim() || parent.username,
                  ]) || [],
              ) || [],
            );

            const fullName = usersMap.get(operationData.delivererReferenceId) as string;
            setResponsiblePersonName(fullName || "-");
          } catch (error) {
            console.error("Error fetching deliverer details for TRANSFER/IN:", error);
            setResponsiblePersonName("-");
          }
        }
        return;
      }

      // LocationSetup için delivererReferenceId -> Teslim Eden (solda gösterilecek)
      if (operationData?.deliveryReason === "LocationSetup") {
        if (operationData?.delivererReferenceId && operationData.delivererReferenceId !== "-") {
          try {
            const usersResult = await getUsers({
              variables: {
                parentOfUsersWhere2: { referenceId_IN: [operationData.delivererReferenceId] },
                where: { isDeleted: false },
              },
            });

            const usersMap = new Map(
              usersResult.data?.users?.flatMap(
                (u: any) =>
                  u.parentOfUsers?.map((parent: any) => [
                    parent.referenceId,
                    `${parent.firstName || ""} ${parent.lastName || ""}`.trim() || parent.username,
                  ]) || [],
              ) || [],
            );

            const fullName = usersMap.get(operationData.delivererReferenceId) as string;
            setResponsiblePersonName(fullName || "-");
          } catch (error) {
            console.error("Error fetching deliverer details for LocationSetup:", error);
            setResponsiblePersonName("-");
          }
        }
        return;
      }

      // Purchase, counting_error veya Return from Assignment ve IN işlemi için delivererReferenceId'den kullanıcı çek
      if (
        operationData?.operationType === "IN" &&
        (operationData?.deliveryReason === "purchase" ||
          operationData?.deliveryReason === "counting_error" ||
          operationData?.deliveryReason === "return_from_assignment")
      ) {
        // delivererReferenceId -> Teslim Alan (sol tarafta gösterilecek)
        if (operationData?.delivererReferenceId && operationData.delivererReferenceId !== "-") {
          try {
            const usersResult = await getUsers({
              variables: {
                parentOfUsersWhere2: { referenceId_IN: [operationData.delivererReferenceId] },
                where: { isDeleted: false },
              },
            });

            const usersMap = new Map(
              usersResult.data?.users?.flatMap(
                (u: any) =>
                  u.parentOfUsers?.map((parent: any) => [
                    parent.referenceId,
                    `${parent.firstName || ""} ${parent.lastName || ""}`.trim() || parent.username,
                  ]) || [],
              ) || [],
            );

            const fullName = usersMap.get(operationData.delivererReferenceId) as string;
            setResponsiblePersonName(fullName || "-");
          } catch (error) {
            console.error("Error fetching deliverer details:", error);
            setResponsiblePersonName("-");
          }
        }

        if (
          operationData?.deliveryReason === "return_from_assignment" &&
          operationData?.deliveredByReferenceId &&
          operationData.deliveredByReferenceId !== "-"
        ) {
          try {
            const usersResult = await getUsers({
              variables: {
                parentOfUsersWhere2: { referenceId_IN: [operationData.deliveredByReferenceId] },
                where: { isDeleted: false },
              },
            });

            const usersMap = new Map(
              usersResult.data?.users?.flatMap(
                (u: any) =>
                  u.parentOfUsers?.map((parent: any) => [
                    parent.referenceId,
                    `${parent.firstName || ""} ${parent.lastName || ""}`.trim() || parent.username,
                  ]) || [],
              ) || [],
            );

            const fullName = usersMap.get(operationData.deliveredByReferenceId) as string;
            setDelivererPersonName(fullName || "-");
          } catch (error) {
            console.error("Error fetching delivered by details:", error);
            setDelivererPersonName("-");
          }
        }
        return;
      }

      // Assignment işlemi için (eski kod)
      if (operationData?.userName) {
        setRecipientPersonName(operationData.userName);
        return;
      }

      const userId = operationData?.deliveredByReferenceId || operationData?.delivererReferenceId;

      if (
        (operationData?.deliveryReason !== "assignment" &&
          operationData?.deliveryReason !== "return_from_assignment") ||
        !userId ||
        userId === "-"
      )
        return;

      try {
        const usersResult = await getUsers({
          variables: {
            parentOfUsersWhere2: { referenceId_IN: [userId] },
            where: { isDeleted: false },
          },
        });

        const usersMap = new Map(
          usersResult.data?.users?.flatMap(
            (u: any) =>
              u.parentOfUsers?.map((parent: any) => [
                parent.referenceId,
                `${parent.firstName || ""} ${parent.lastName || ""}`.trim() || parent.username,
              ]) || [],
          ) || [],
        );

        const fullName = usersMap.get(userId) as string;
        setRecipientPersonName(fullName || "-");
      } catch (error) {
        console.error("Error fetching recipient details:", error);
        setRecipientPersonName("-");
      }
    };

    fetchRecipientDetails();
  }, [operationData, getUsers]);

  useEffect(() => {
    const fetchAssetDetails = async () => {
      if (!operationsData?.warehouseOperations) return;

      setLoading(true);
      try {
        const operations = operationsData.warehouseOperations;
        const enrichedOperations: any[] = [];

        const componentKeys = [
          ...new Set(
            operations.filter((op: any) => op.assetType === "component").map((op: any) => op.assetReferenceId),
          ),
        ].filter(Boolean);

        const spareKeys = [
          ...new Set(operations.filter((op: any) => op.assetType === "spare").map((op: any) => op.assetReferenceId)),
        ].filter(Boolean);

        const resourceKeys = [
          ...new Set(operations.filter((op: any) => op.assetType === "resource").map((op: any) => op.assetReferenceId)),
        ].filter(Boolean);

        // Fetch all asset details
        const [componentsResult, sparesResult, resourcesResult] = await Promise.all([
          componentKeys.length > 0
            ? getComponents({ variables: { where: { key_IN: componentKeys } } })
            : Promise.resolve({ data: null }),
          spareKeys.length > 0
            ? getSpares({ variables: { where: { key_IN: spareKeys } } })
            : Promise.resolve({ data: null }),
          resourceKeys.length > 0
            ? getResources({ variables: { resourcesWhere2: { key_IN: resourceKeys } } })
            : Promise.resolve({ data: null }),
        ]);

        const componentsMap = new Map(componentsResult.data?.components?.map((c: any) => [c.key, c]) || []);
        const sparesMap = new Map(sparesResult.data?.assetSpares?.map((s: any) => [s.key, s]) || []);
        const resourcesMap = new Map(resourcesResult.data?.resources?.map((r: any) => [r.key, r]) || []);

        operations.forEach((operation: any) => {
          let assetDetails = null;
          let unit = "-";

          if (operation.assetType === "component" && operation.assetReferenceId) {
            assetDetails = componentsMap.get(operation.assetReferenceId);
            // Get unit from ComponentType
            if (assetDetails?.ComponentType?.[0]?.measurementUnitByMeasurementUnits) {
              const measurementUnit = assetDetails.ComponentType[0].measurementUnitByMeasurementUnits.find(
                (mu: any) => mu.language === language,
              );
              unit = measurementUnit?.name || "-";
            }
          } else if (operation.assetType === "spare" && operation.assetReferenceId) {
            assetDetails = sparesMap.get(operation.assetReferenceId);
            // Get unit from assetType
            if (assetDetails?.assetType?.[0]?.measurementUnitByMeasurementUnits) {
              const measurementUnit = assetDetails.assetType[0].measurementUnitByMeasurementUnits.find(
                (mu: any) => mu.language === language,
              );
              unit = measurementUnit?.name || "-";
            }
          } else if (operation.assetType === "resource" && operation.assetReferenceId) {
            assetDetails = resourcesMap.get(operation.assetReferenceId);
            // Get unit from assetType
            if (assetDetails?.assetType?.[0]?.measurementUnitByMeasurementUnits) {
              const measurementUnit = assetDetails.assetType[0].measurementUnitByMeasurementUnits.find(
                (mu: any) => mu.language === language,
              );
              unit = measurementUnit?.name || "-";
            }
          }

          enrichedOperations.push({
            ...operation,
            name: assetDetails?.name || operation.name || "-",
            unit: unit || operation.unit || "-",
            description: assetDetails?.description || operation.description,
          });
        });

        setEnrichedData(enrichedOperations);
      } catch (error) {
        console.error("Error fetching asset details:", error);
        setEnrichedData(operationsData.warehouseOperations);
      } finally {
        setLoading(false);
      }
    };

    fetchAssetDetails();
  }, [operationsData, getComponents, getSpares, getResources]);

  const memoizedOperations = useMemo(() => {
    return enrichedData.length > 0 ? enrichedData : operationsData?.warehouseOperations || [];
  }, [enrichedData, operationsData]);

  const totalItems = useMemo(() => {
    return memoizedOperations.length;
  }, [memoizedOperations]);

  const totalQuantity = useMemo(() => {
    return memoizedOperations.reduce((sum, item) => sum + (item.amount || 0), 0);
  }, [memoizedOperations]);

  const ExportPdf = () => {
    setFileDownloadLoading(true);

    setTimeout(() => {
      const input = document.getElementById("pdf-detail") as HTMLElement;

      html2canvas(input, {
        logging: true,
        scale: 5,
        allowTaint: false,
        useCORS: true,
      }).then((canvas) => {
        const imgData = canvas.toDataURL("image/png");

        var imgWidth = 210;
        var pageHeight = 340;
        var imgHeight = (canvas.height * imgWidth) / canvas.width;
        var heightLeft = imgHeight;
        var doc = new jsPDF("p", "mm", "a4", true);
        //not: true değeri boyutu sıkıştırdı
        var position = 0;

        doc.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        if (heightLeft >= 0) {
          position = heightLeft - imgHeight;
          doc.addPage();
          doc.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }
        doc.save(t("Work Order") + "-" + moment(new Date()).format("DD-MM-YYYY HH:mm") + ".pdf");
        setFileDownloadLoading(false);
      });
    }, 1000);
  };

  const dateBodyTemplate = (rowData: any) => {
    if (!rowData.assetExpiredDate) return "-";
    return format(new Date(rowData.assetExpiredDate), "dd/MM/yyyy");
  };

  const reasonBodyTemplate = (data: any) => {
    const renderReason = () => {
      switch (data) {
        case "purchase":
          return <span>{t("Purchase")}</span>;
        case "LocationSetup":
          return <span>{t("Location Setup")}</span>;
        case "counting_error":
          return <span>{t("Counting Error")}</span>;
        case "return_from_assignment":
          return <span>{t("Return from Assignment")}</span>;
        case "assignment":
          return <span>{t("Assignment")}</span>;
        case "return_to_supplier":
          return <span>{t("Return to Supplier")}</span>;
        case "scrap":
          return <span>{t("Scrap")}</span>;
        case "TRANSFER/IN":
          return <span>{t("Transfer In")}</span>;
        case "TRANSFER/OUT":
          return <span>{t("Transfer Out")}</span>;
        default:
          return <span>{data || "-"}</span>;
      }
    };

    return renderReason();
  };
  return (
    <SignumSlidingDialog
      show={show}
      setShow={setShow}
      title={t("Create PDF")}
      dialogStyle={{
        width: "70vw",
        height: "100%",
        boxSizing: "border-box",
      }}
      //   fileName={task?.id + "-" + task?.name}
      handleDownload={() => ExportPdf()}
      pdfCreate={true}
      modal={false}
      submitButtonLoading={fileDownloadLoading}
    >
      <div style={{ border: "1px dashed #9fa9b7", borderRadius: "0.85714rem" }}>
        <div className="p-6" id={"pdf-detail"}>
          <div className="invoice-header">
            <div className="invoice-header-right">
              <div className="invoice-title">{t("Delivery Receipt")}</div>

              <div className="invoice-meta">
                <div className="invoice-meta-row">
                  <span className="invoice-meta-label">{t("Date")}: </span>
                  <span className="invoice-meta-value">
                    {(() => {
                      const dateStr = operationData.operationDate.includes("Z")
                        ? operationData.operationDate
                        : operationData.operationDate + "Z";
                      return format(new Date(dateStr), "dd/MM/yyyy");
                    })()}
                  </span>
                </div>
                {/* <div className="invoice-meta-row">
                  <span className="invoice-meta-label">{t("Hour")}: </span>
                  <span className="invoice-meta-value">
                    {(() => {
                      const dateStr = operationData.operationDate.includes("Z")
                        ? operationData.operationDate
                        : operationData.operationDate + "Z";
                      return format(new Date(dateStr), "HH:mm");
                    })()}
                  </span>
                </div> */}
                <div className="invoice-meta-row">
                  <span className="invoice-meta-label">{t("Warehouse Name")}: </span>
                  <span className="invoice-meta-value">{warehouseData?.warehouses?.[0]?.name}</span>
                </div>
              </div>
            </div>
          </div>
          <Divider className="pb-5 pt-5" />
          <div className="invoice-header-right">
            <div className="invoice-meta">
              <div className="">
                <span className="font-bold">{t("Transaction Type")}: </span>
                <span className="">
                  {reasonBodyTemplate(
                    operationData?.operationType === "TRANSFER/IN" || operationData?.operationType === "TRANSFER/OUT"
                      ? operationData?.operationType
                      : operationData?.deliveryReason,
                  )}
                </span>
              </div>
              <div className="invoice-meta-row">
                <span className="font-bold">{t("Document Number")}: </span>
                <span className="">{operationData?.documentNo}</span>
              </div>
              <div className="invoice-meta-row">
                <span className="font-bold">{t("Description")}: </span>
                <span className="">{operationData?.description}</span>
              </div>
            </div>
          </div>
          <Divider className="pb-5 pt-5" />
          <div className="grid mb-8">
            <div className="col company-info-table">
              <DataTable
                value={memoizedOperations || []}
                loading={loading || operationsLoading}
                emptyMessage={t("No results found")}
              >
                <Column field="name" header={t("Material Name")} />
                <Column field="amount" header={t("Amount")} />
                <Column field="unit" header={t("Unit")} />
                <Column field="assetLOT" header={t("LOT Number")} />
                <Column field="assetSerialNumber" header={t("Serial Number")} />
                <Column field="assetExpiredDate" header={t("SKT")} body={dateBodyTemplate} />
              </DataTable>
            </div>
            {/* {children} */}
          </div>
          <div className="flex justify-content-between flex-wrap">
            {/* Purchase (IN) - Teslim Eden: Tedarikçi Firma, Teslim Alan: delivererReferenceId */}
            {operationData?.operationType === "IN" && operationData?.deliveryReason === "purchase" && (
              <>
                <div className="flex align-items-center justify-content-center">
                  <div className="flex flex-column font-bold">
                    <div className="flex align-items-center justify-content-center">{t("Delivery Person")}</div>
                    <div className="flex align-items-center justify-content-center">
                      {operationData?.supplierCompanyUID || "-"}
                    </div>
                  </div>
                </div>
                <div className="flex align-items-center justify-content-center">
                  <div className="flex flex-column font-bold">
                    <div className="flex align-items-center justify-content-center">{t("Recipient")}</div>
                    <div className="flex align-items-center justify-content-center">{responsiblePersonName}</div>
                  </div>
                </div>
              </>
            )}

            {/* Return to Supplier (OUT) - Teslim Eden: delivererReferenceId, Teslim Alan: Tedarikçi Firma */}
            {operationData?.operationType === "OUT" && operationData?.deliveryReason === "return_to_supplier" && (
              <>
                <div className="flex align-items-center justify-content-center">
                  <div className="flex flex-column font-bold">
                    <div className="flex align-items-center justify-content-center">{t("Delivery Person")}</div>
                    <div className="flex align-items-center justify-content-center">{responsiblePersonName}</div>
                  </div>
                </div>
                <div className="flex align-items-center justify-content-center">
                  <div className="flex flex-column font-bold">
                    <div className="flex align-items-center justify-content-center">{t("Recipient")}</div>
                    <div className="flex align-items-center justify-content-center">
                      {operationData?.supplierCompanyUID || "-"}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Diğer durumlar için mevcut mantık */}
            {operationData?.deliveryReason !== "purchase" && operationData?.deliveryReason !== "return_to_supplier" && (
              <>
                <div className="flex align-items-center justify-content-center">
                  <div className="flex flex-column font-bold">
                    <div className="flex align-items-center justify-content-center ">
                      {operationData?.operationType === "IN" || operationData?.operationType === "TRANSFER/IN"
                        ? t("Recipient")
                        : t("Delivery Person")}
                    </div>
                    <div className="flex align-items-center justify-content-center">{responsiblePersonName}</div>
                  </div>
                </div>
                {((operationData?.operationType === "OUT" && operationData?.deliveryReason === "assignment") ||
                  (operationData?.operationType === "IN" &&
                    operationData?.deliveryReason === "return_from_assignment")) && (
                  <div className="flex align-items-center justify-content-center">
                    <div className="flex flex-column font-bold">
                      <div className="flex align-items-center justify-content-center">
                        {operationData?.operationType === "IN" &&
                        operationData?.deliveryReason === "return_from_assignment"
                          ? t("Delivery Person")
                          : operationData?.operationType === "IN"
                            ? t("Delivery Person")
                            : t("Recipient")}
                      </div>
                      <div className="flex align-items-center justify-content-center">
                        {operationData?.operationType === "IN" &&
                        operationData?.deliveryReason === "return_from_assignment"
                          ? delivererPersonName
                          : recipientPersonName}
                      </div>
                    </div>
                  </div>
                )}
                {operationData?.operationType === "TRANSFER/OUT" && (
                  <div className="flex align-items-center justify-content-center">
                    <div className="flex flex-column font-bold">
                      <div className="flex align-items-center justify-content-center">{t("Recipient")}</div>
                      <div className="flex align-items-center justify-content-center">
                        {targetWarehouseName} {t("Warehouse")}
                      </div>
                    </div>
                  </div>
                )}
                {operationData?.operationType === "TRANSFER/IN" && (
                  <div className="flex align-items-center justify-content-center">
                    <div className="flex flex-column font-bold">
                      <div className="flex align-items-center justify-content-center">{t("Delivery Person")}</div>
                      <div className="flex align-items-center justify-content-center">
                        {sourceWarehouseName} {t("Warehouse")}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="flex align-items-center justify-content-center">
              <div className="flex flex-column font-bold">
                <div className="flex align-items-center">
                  {t("Total Items")} : {totalItems}
                </div>
                <div className="flex align-items-center">
                  {t("Total Quantity")}: {totalQuantity}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SignumSlidingDialog>
  );
};

import React, { useMemo, useState } from "react";

import SignumTable from "@components/SignumTable/SignumTable";
import useTable from "@hooks/useTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { getIdCardColumns } from "../idCard.columns";
import { SortDirection, FilterType } from "@/Enums/Common/common.enum";
import { useEmployeeIdCardsQuery, useEmployeesLazyQuery } from "@/graphql/queries/employee/employee.queries.general.hooks";
import { EmployeeIdCardsQuery, EmployeesQuery } from "@/graphql/types/employee.generalTypes";
import { useUpdateCardMutation } from "@/graphql/mutations/employee/employee.mutation.hooks";
import { useTranslation } from "react-i18next";
import { Dialog } from "primereact/dialog";
import { InputTextarea } from "primereact/inputtextarea";
import { Button } from "primereact/button";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import PrintCardV2 from "@/pages/Employee/components/CardV2/PrintCardV2";
import { SignumGeneralDialog, SignumLoading } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";

export default function IDCardTable() {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [selectedCard, setSelectedCard] =
    useState<NonNullable<EmployeeIdCardsQuery["employeeCards"]>[number] | null>(null);
  const [cardToDeactivate, setCardToDeactivate] =
    useState<NonNullable<EmployeeIdCardsQuery["employeeCards"]>[number] | null>(null);
  const [deactivateDialogVisible, setDeactivateDialogVisible] = useState(false);
  const [deactivationReason, setDeactivationReason] = useState("");
  const [deactivationError, setDeactivationError] = useState<string | null>(null);
  const [printCardDia, setPrintCardDia] = useState(false);
  const [employeeDataForPrint, setEmployeeDataForPrint] = useState<EmployeesQuery["employees"][0] | null>(null);
  const [loadingEmployeeForPrint, setLoadingEmployeeForPrint] = useState(false);

  const { lazyParams, setLazyParams } = useLazyParams();

  const [updateCardMutation] = useUpdateCardMutation();
  const canReactivateCards = useFeatureFlag("employee_id_cards_can_be_reactivated");
  
  const [fetchEmployeeForPrint, { loading: fetchEmployeeForPrintLoading }] = useEmployeesLazyQuery({
    notifyOnNetworkStatusChange: true,
  });

  const columns = useMemo(() => getIdCardColumns(t), [t]);

  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    isGeneralSearch: true,
    actionColumns: {
      show: true,
      setSelectedItem: setSelectedCard,
    },
  };

  const idCardsMapper = (data: EmployeeIdCardsQuery) => {
    if (!data?.employeeCards?.length) {
      return { data: [], totalCount: 0 };
    }

    const cards = data.employeeCards.map((card) => {
      const employee =
        card.usingOfEmployee ??
        ({} as NonNullable<EmployeeIdCardsQuery["employeeCards"]>[number]["usingOfEmployee"]);

      const employeeName =
        [employee?.firstName, employee?.lastName].filter((x) => x && x.trim().length > 0).join(" ") ||
        (employee as any)?.name ||
        "-";

      const employeePid = employee?.pid ?? card.pid ?? "-";
      const companyName = employee?.Company?.name ?? "-";
      const jobTitle = employee?.jobTitle ?? "-";

      return {
        ...card,
        // expose nested employee fields for table columns and keep full name for compatibility
        usingOfEmployee_firstName: employee?.firstName ?? "-",
        usingOfEmployee_lastName: employee?.lastName ?? "-",
        employeeName,
        employeePid,
        companyName,
        jobTitle,
      };
    });

    return {
      data: cards,
      totalCount: data?.employeeCardsAggregate?.count ?? cards.length,
    };
  };

  const tableContext = useTable({
    columns,
    dataMapper: idCardsMapper,
    query: useEmployeeIdCardsQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
        },
      },
    },
    onOptions: (params: ILazyParams) => {
      return {
        options: {
          limit: params.rows,
          offset: params.first,
          sort: [
            params.sortField != null
              ? {
                  [`${params.sortField}`]:
                    params.sortOrder === 1 ? SortDirection.Desc : SortDirection.Asc,
                }
              : {},
          ],
        },
      };
    },
    onGlobalFilter: (searchValue: string, searchField: string[]) => {
      const pattern = `(?i).*${escapeRegExp(searchValue)}.*`;

      const query = searchField.map((field) => {
        // Nested employee search (first / last name)
        if (field.startsWith("usingOfEmployee_")) {
          const employeeField = field.replace("usingOfEmployee_", "");
          return {
            usingOfEmployee: {
              [`${employeeField}_${FilterType.Matches}`]: pattern,
            },
          };
        }

        // Default flat field search
        return { [`${field}_${FilterType.Matches}`]: pattern };
      });

      return {
        where: {
          OR: query,
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  const handleRequestDeactivateCard = (
    rowData: NonNullable<EmployeeIdCardsQuery["employeeCards"]>[number],
  ) => {
    if (!rowData?.uid || rowData.isActive === false) {
      return;
    }

    setCardToDeactivate(rowData);
    setDeactivationReason("");
    setDeactivationError(null);
    setDeactivateDialogVisible(true);
  };

  const handleRequestReactivateCard = async (
    rowData: NonNullable<EmployeeIdCardsQuery["employeeCards"]>[number],
  ) => {
    if (!rowData?.uid || rowData.isActive === true || !canReactivateCards) {
      return;
    }

    try {
      await updateCardMutation({
        variables: {
          updateCardInput: {
            uid: rowData.uid,
            isActive: true,
          },
        },
      });

      if (tableContext.refetch) {
        await tableContext.refetch();
      }
    } catch (error) {
      console.error("Failed to reactivate card:", error);
    }
  };

  const handleToggleCardActive = (
    rowData: NonNullable<EmployeeIdCardsQuery["employeeCards"]>[number],
  ) => {
    if (rowData.isActive) {
      handleRequestDeactivateCard(rowData);
    } else if (canReactivateCards) {
      handleRequestReactivateCard(rowData);
    }
  };

  const handleConfirmDeactivation = async () => {
    if (!cardToDeactivate?.uid) return;

    const reason = deactivationReason.trim();
    if (!reason) {
      setDeactivationError(t("Deactivation reason is required"));
      return;
    }

    try {
      await updateCardMutation({
        variables: {
          updateCardInput: {
            uid: cardToDeactivate.uid,
            isActive: false,
            deactivationReason: reason,
          },
        },
      });

      if (tableContext.refetch) {
        await tableContext.refetch();
      }

      setDeactivateDialogVisible(false);
      setCardToDeactivate(null);
      setDeactivationReason("");
      setDeactivationError(null);
    } catch (error) {
      console.error("Failed to deactivate card:", error);
      setDeactivationError(t("Failed to deactivate card"));
    }
  };

  const handleCancelDeactivation = () => {
    setDeactivateDialogVisible(false);
    setCardToDeactivate(null);
    setDeactivationReason("");
    setDeactivationError(null);
  };

  const handleManageCards = async (
    rowData: NonNullable<EmployeeIdCardsQuery["employeeCards"]>[number],
  ) => {
    const employeeUid = rowData?.usingOfEmployee?.uid;
    
    if (!employeeUid) {
      toast?.current?.show({
        severity: "warn",
        summary: t("Warning"),
        detail: t("Employee data not found"),
        life: 3000,
      });
      return;
    }

    setLoadingEmployeeForPrint(true);
    try {
      const res = await fetchEmployeeForPrint({
        variables: {
          where: {
            uid: employeeUid,
            isDeleted: false,
          },
          imageOfEmployeeWhere2: {
            isDeleted: false,
          },
        },
      });

      if (res?.data?.employees && res.data.employees.length > 0) {
        setEmployeeDataForPrint(res.data.employees[0]);
        setPrintCardDia(true);
      } else {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Employee data not found"),
          life: 3000,
        });
      }
    } catch (error: any) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: error.response ? error.response.data.message : error.message,
        life: 3000,
      });
    } finally {
      setLoadingEmployeeForPrint(false);
    }
  };

  // Update tableProps with the handler that has access to refetch
  const updatedTableProps: ITableProps = {
    ...tableProps,
    actionColumns: {
      ...tableProps.actionColumns,
      handleToggleCardActive: handleToggleCardActive,
      canReactivateCards: canReactivateCards,
      handleManageCards: handleManageCards,
    },
  };

  return (
    <>
      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="card" id="ComponentCard">
            <SignumTable registerTable={{ ...tableContext, tableProps: updatedTableProps }} />
          </div>
        </div>
      </div>

      <Dialog
        header={t("Deactivate Card")}
        visible={deactivateDialogVisible}
        style={{ width: "30rem" }}
        modal
        onHide={handleCancelDeactivation}
      >
        <div className="field">
          <label htmlFor="deactivationReason" className="block mb-2">
            {t("Deactivation Reason")}
          </label>
          <InputTextarea
            id="deactivationReason"
            value={deactivationReason}
            onChange={(e) => {
              setDeactivationReason(e.target.value);
              if (deactivationError) {
                setDeactivationError(null);
              }
            }}
            rows={4}
            autoResize
            className={deactivationError ? "p-invalid w-full" : "w-full"}
          />
          {deactivationError && (
            <small className="p-error block mt-1">{deactivationError}</small>
          )}
        </div>
        <div className="flex justify-content-end gap-2 mt-4">
          <Button
            label={t("Cancel")}
            className="p-button-text"
            onClick={handleCancelDeactivation}
          />
          <Button
            label={t("Confirm")}
            onClick={handleConfirmDeactivation}
            disabled={!deactivationReason.trim()}
          />
        </div>
      </Dialog>

      <SignumGeneralDialog
        title={t("Print Card")}
        show={printCardDia}
        handleFormClose={() => {
          setPrintCardDia(false);
          setEmployeeDataForPrint(null);
        }}
        dialogStyle={{ width: "60vw" }}
      >
        {fetchEmployeeForPrintLoading || loadingEmployeeForPrint ? (
          <SignumLoading />
        ) : (
          <PrintCardV2 employeeData={employeeDataForPrint} />
        )}
      </SignumGeneralDialog>
    </>
  );
}



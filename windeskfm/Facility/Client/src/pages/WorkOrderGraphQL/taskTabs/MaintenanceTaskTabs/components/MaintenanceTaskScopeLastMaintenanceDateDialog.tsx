import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import React, { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { SignumGeneralDialog } from "../../../../../components/SignumComponents";
import { useCheckListValueCompletionTimeQuery } from "../../../../../graphql/queries/workorder/maintenanceTask.queries.general.hooks";
import "../../../styles/Detail.css";
import moment from "moment";

interface Params {
  showRequestedMaterialsDialog: boolean;
  setShowRequestedMaterialsDialog: React.Dispatch<React.SetStateAction<boolean>>;
  title?: string;
  selectedScope: any;
}
export const MaintenanceTaskScopePreviousMaintenanceDatesDialog = ({
  showRequestedMaterialsDialog,
  setShowRequestedMaterialsDialog,
  title,
  selectedScope,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const {
    data: scopePreviousMaintenancesData,
    loading: scopePreviousMaintenancesLoading,
    error: scopePreviousMaintenancesError,
  } = useCheckListValueCompletionTimeQuery({
    variables: {
      checkListValueWhere2:
        selectedScope?.labels?.[0] === "Component" //note if the scope is a component
          ? {
              Component_SOME: {
                referenceId: +selectedScope?.referenceId, //scope's a reference id
              },
            }
          : selectedScope?.scopeLabel === "FacilityStructure" //note if the scope is a facility structure
          ? {
              FacilityStructure_SOME: {
                referenceId: +selectedScope?.referenceId,
              },
            }
          : selectedScope?.labels?.[0] === "System" //note if the scope is a system
          ? {
              System_SOME: {
                referenceId: +selectedScope?.referenceId,
              },
            }
          : {},
      statusConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      where: {
        CheckListValue_SOME: {
          StatusConnection_SOME: {
            node: {
              code: "Finished",
            },
          },
        },
      },
    },
  });

  const mappedCompletionTimes = (data: any) => {
    let mappedData = scopePreviousMaintenancesData?.maintenances?.map((item: any) => {
      return {
        completionTime: item?.CheckListValue?.[0]?.completionTime,
      };
    });

    return mappedData;
  };

  const sortedCompletionDates = (data: any) => {
    const mappedData = mappedCompletionTimes(data);

    const checkedData = mappedData?.filter((item) => item.completionTime) || [];

    const filtered = checkedData.sort((a, b) => {
      const dateA = new Date(a.completionTime as string);
      const dateB = new Date(b.completionTime as string);

      return dateB.getTime() - dateA.getTime();
    });

    const convertedDates = filtered.map((item) => {
      return {
        completionTime: new Date(item.completionTime).toLocaleString(),
      };
    });

    return convertedDates;
  };

  const memoizedCompletionTimes = useMemo(
    () => sortedCompletionDates(scopePreviousMaintenancesData),
    [scopePreviousMaintenancesData],
  );


  const completionTimeColumnBody = (rowData: any) => {
    return (
      <>
        {rowData?.completionTime !== null ? (
          <span>{moment(rowData?.completionTime).format("DD.MM.YYYY HH.mm")}</span>
        ) : null}
      </>
    );
  }
  return (
    <SignumGeneralDialog show={showRequestedMaterialsDialog} setShow={setShowRequestedMaterialsDialog} title={title}>
      <div>
        <DataTable
          value={memoizedCompletionTimes || []}
          scrollable
          scrollHeight="40vh"
          showGridlines
          emptyMessage={t("Previous Maintenance Dates Not Found")}
          loading={scopePreviousMaintenancesLoading}
          paginator
          rows={5}
          rowsPerPageOptions={[5, 10, 25, 50]}
        >
          <Column
            field="completionTime"
            header={t("Maintenance Completion Time")}
            style={{ width: "40%" }}
            sortable
            body={completionTimeColumnBody}
          ></Column>
        </DataTable>
      </div>
    </SignumGeneralDialog>
  );
};

import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { SignumGeneralDialog } from "../../../../../components/SignumComponents";
import { useUsedSpareConnectionQuery } from "../../../../../graphql/queries/workorder/maintenanceTask.queries.general.hooks";
import "../../../styles/Detail.css";

interface Params {
  showUsedSparePartsDialog: boolean;
  setShowUsedSparePartsDialog: React.Dispatch<React.SetStateAction<boolean>>;
  title?: string;
  checkListValueId: number;
}
export const MaintenanceTaskScopeUsedSparePartsDialog = ({
  showUsedSparePartsDialog,
  setShowUsedSparePartsDialog,
  title,
  checkListValueId,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const {
    data: sparesData,
    loading: sparesLoading,
    error: sparesError,
  } = useUsedSpareConnectionQuery({
    variables: {
      where: {
        id: checkListValueId || 0, //check list value id
        isDeleted: false,
      },
    },
  });

  const usedSparesDataMapped = (sparesData: any) => {
    let usedSparesRoot = sparesData?.maintenances?.filter((item: any) => item?.CheckListValue?.length > 0);

    let mappedUsedSpares = usedSparesRoot?.[0]?.CheckListValue?.[0]?.UsedSpareConnection?.edges?.map((item: any) => {
      return {
        amount: item?.amount,
        id: item?.id,
        __typename: item?.node?.__typename,
        name: item?.node?.name,
      };
    });

    return mappedUsedSpares;
  };

  const memoizedUsedSparesData = useMemo(() => usedSparesDataMapped(sparesData), [sparesData]);

  return (
    <SignumGeneralDialog show={showUsedSparePartsDialog} setShow={setShowUsedSparePartsDialog} title={title}>
      <div>
        <DataTable
          value={memoizedUsedSparesData}
          scrollable
          scrollHeight="40vh"
          showGridlines
          emptyMessage={t("Used Spare Parts Not Found")}
          loading={sparesLoading}
        >
          <Column field="name" header={t("Name")} style={{ width: "20%" }}></Column>
          <Column field="amount" header={t("Amount")} style={{ width: "20%" }}></Column>
          <Column field="__typename" header={t("Type")} style={{ width: "10%" }}></Column>
        </DataTable>
      </div>
    </SignumGeneralDialog>
  );
};

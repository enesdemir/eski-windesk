import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import React, { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../../app/hook";
import { SignumGeneralDialog } from "../../../components/SignumComponents";
import { useChecklistsLazyQuery } from "../../../graphql/queries/workorder/checklist.queries.general.hooks";
import { CheckItemSupportList } from "./CheckItemsSupportList";

interface Params {
  selectedCheckListsData: any;
  setSelectedCheckListsData: React.Dispatch<React.SetStateAction<any>>;
  addFromChecklistDia: boolean;
  setAddFromChecklistDia: React.Dispatch<React.SetStateAction<boolean>>;
}
export const CheckListSupportTable = ({
  selectedCheckListsData,
  setSelectedCheckListsData,
  addFromChecklistDia,
  setAddFromChecklistDia,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const toast = React.useRef<any>(null);
  const auth = useAppSelector((state) => state.auth);

  const [showCheckItemsDia, setShowCheckItemsDia] = React.useState<boolean>(false);

  const [selectedCheckList, setSelectedCheckList] = React.useState<any>({});

  const [tempSelectedCheckLists, setTempSelectedCheckLists] = React.useState<any>([]);

  const [getCheckLists, { data: allCheckListsData, loading: checkListLoading, refetch: checkListRefetch }] =
    useChecklistsLazyQuery({
      notifyOnNetworkStatusChange: true,
      variables: {
        where: {
          isDeleted: false,
          realm: auth.auth.realm,
        },
        parentOfCheckListWhere2: {
          checkListType_SOME: {
            code: "Support",
          },
          isDeleted: false,
          isActive: true,
        },
      },
    });

  const checkListMapped = (checkList: any) => {
    return checkList?.checkListMains?.length > 0 ? checkList?.checkListMains[0]?.parentOfCheckList : [];
  };
  const checkListDataMemorized = useMemo(() => {
    return checkListMapped(allCheckListsData);
  }, [allCheckListsData]);

  useEffect(() => {
    getCheckLists()
      .then((res: any) => {
        if (res?.error) {
          throw res.error;
        }
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  }, []);

  useEffect(() => {
    if (addFromChecklistDia) {
      checkListRefetch();
      setTempSelectedCheckLists(selectedCheckListsData);
    }
  }, [addFromChecklistDia]);

  const infoBodyTemplate = (rowData: any) => {
    return (
      <React.Fragment>
        <Button
          icon="pi pi-info"
          className="p-button p-component p-button-icon-only p-button-outlined p-button-rounded"
          onClick={() => {
            setSelectedCheckList(rowData);
            setShowCheckItemsDia(true);
          }}
          title={t("More Information")}
        />
      </React.Fragment>
    );
  };

  const nameDescBodyTemplate = (rowData: any) => {
    const truncatedDescription = rowData.description?.length > 30
      ? `${rowData.description.substring(0, 70)}...`
      : rowData.description;
    return (
      <div className="flex flex-column text-left">
        <span className="font-bold">{rowData.name}</span>
        <span className="font-light" style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}>{truncatedDescription}</span>

      </div>
    );
  };

  return (
    <>
      <SignumGeneralDialog
        title={t("Selectable Check Lists")}
        show={addFromChecklistDia}
        setShow={setAddFromChecklistDia}
        dialogStyle={{ width: "%70" }}
        onHide={() => {
          setTempSelectedCheckLists([]);
        }}
        handleSubmit={() => {
          setSelectedCheckListsData(tempSelectedCheckLists);
          setTempSelectedCheckLists([]);
          setAddFromChecklistDia(false);
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Selected Check Lists Added Successfully"),
            life: 3000,
          });
        }}
      >
        <div style={{ marginTop: "1rem" }}>
          <DataTable
            value={checkListDataMemorized}
            tableStyle={{ minWidth: "50rem" }}
            loading={checkListLoading}
            selectionMode="checkbox"
            selection={tempSelectedCheckLists}
            onSelectionChange={(e) => setTempSelectedCheckLists(e?.value)}
            emptyMessage={t("Check Lists Not Found")}
          >
            <Column selectionMode="multiple" headerStyle={{ width: "3rem" }}></Column>
            <Column
              body={nameDescBodyTemplate}
              bodyStyle={{ textAlign: "center", overflow: "visible" }}
              exportable={false}
              style={{ width: "12rem" }}
              filter={false}
              header={""}
            />

            <Column
              body={infoBodyTemplate}
              bodyStyle={{ textAlign: "center", overflow: "visible" }}
              exportable={false}
              style={{ width: "12rem" }}
              filter={false}
              header={""}
            />
          </DataTable>
          <Dialog
            id="StructureDetailDialog"
            header={selectedCheckList?.name}
            visible={showCheckItemsDia}
            position={"right"}
            modal={false}
            style={{ width: "30%", maxHeight: "100%" }}
            onHide={() => {
              setShowCheckItemsDia(false);
            }}
            resizable
          >
            <CheckItemSupportList selectedCheckList={selectedCheckList} setSelectedCheckList={setSelectedCheckList} />
          </Dialog>
        </div>
      </SignumGeneralDialog>
    </>
  );
};

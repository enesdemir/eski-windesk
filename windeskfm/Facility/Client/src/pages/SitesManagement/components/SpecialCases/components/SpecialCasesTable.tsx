import React, { useState, useMemo, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { SignumGeneralDialog, SignumToolbar } from "@/components/SignumComponents";
import { useLazyParams } from "@/hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import SignumTable from "@/components/SignumTable/SignumTable";
import useTable from "@/hooks/useTable";
import { columns } from "./specialCases.column";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import SpecialCaseForm from "./SpecialCaseForm";

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { FileUpload } from "primereact/fileupload";
import { Rating } from "primereact/rating";
import { Toolbar } from "primereact/toolbar";
import { InputTextarea } from "primereact/inputtextarea";
import { RadioButton, RadioButtonChangeEvent } from "primereact/radiobutton";
import { InputNumber, InputNumberValueChangeEvent } from "primereact/inputnumber";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Tag } from "primereact/tag";

interface Params {
  siteListData: any;
}

interface People {
  id: string | null;
  name: string;
  category: string;
  specialStatus: string | null;
}

export const SpecialCasesTable = () => {
  const { t } = useTranslation(["common"]);

  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "type", sortTypeParams: "ASC" });
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const [addDiaSpecialStatus, setAddDiaSpecialStatus] = useState<boolean>(false);
  const [peopleData, setPeopleData] = useState<People[]>([]);
  const [selectedPeople, setSelectedPeople] = useState<People[]>([]);

  const mockUserData = [
    {
      id: "1000",
      name: "Malik 1",
      category: "Malik",
      specialStatus: "Include",
    },
    {
      id: "1001",
      name: "Sakin 2",
      category: "Sakin",
      specialStatus: "Do Not Include",
    },
    {
      id: "1002",
      name: "Malik 3",
      category: "Malik",
      specialStatus: "Include",
    },
    {
      id: "1003",
      name: "Sakin 4",
      category: "Sakin",
      specialStatus: "Do Not Include",
    },
    {
      id: "1004",
      name: "Malik 5",
      category: "Malik",
      specialStatus: "Include",
    },
    {
      id: "1005",
      name: "Sakin 6",
      category: "Sakin",
      specialStatus: null,
    },
  ];
  useEffect(() => {
    setPeopleData(mockUserData);
  }, []);

  //   const tableProps: ITableProps = {
  //     lazy: true,
  //     paginator: true,
  //     removableSort: true,
  //     actionColumns: {
  //       show: true,
  //       setSelectedItem: setSelectedItem,
  //       handleEdit: handleEdit,
  //       handleDelete: handleDelete,
  //     },
  //     isGeneralSearch: true,
  //   };

  //   const tableContext = useTable({
  //     columns,
  //     dataMapper: subscriptionMapper,
  //     query: useMockSubscriptionQuery,
  //     queryContext: {
  //       variables: {
  //         siteId: siteId,
  //       },
  //     },
  //     onOptions: (params: ILazyParams) => {
  //       return {
  //         options: {
  //           limit: params.rows,
  //           offset: params.first,
  //           sort: [
  //             params.sortField !== null
  //               ? {
  //                   [`${params.sortField}`]: params.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
  //                 }
  //               : {},
  //           ],
  //         },
  //       };
  //     },
  //     onGlobalFilter: (searchValue: string, searchField: string[]) => {
  //       // Mock global filter - gerçek implementasyonda backend'de uygulanacak
  //       return {};
  //     },
  //     lazyParams,
  //     setLazyParams,
  //     tableProps,
  //   });

  const rightToolbarTemplate = () => {
    return (
      <div className="flex flex-wrap gap-2">
        <Button label={t("Include in Enforcement Proceedings")} severity="success" />
        <Button label={t("Exclude from Enforcement Proceedings")} severity="danger" />
      </div>
    );
  };

  const getSeverity = (mockUserData: People) => {
    switch (mockUserData.specialStatus) {
      case "Include":
        return "success";

      case "Do Not Include":
        return "danger";

      default:
        return null;
    }
  };

  const statusBodyTemplate = (rowData: People) => {
    return <Tag value={t(rowData.specialStatus || "")} severity={getSeverity(rowData)}></Tag>;
  };

  return (
    <>
      {/* <SignumToolbar handleAdd={() => setAddDiaSpecialStatus(true)} /> */}

      <div className="grid crud-demo">
        {/* <div className="col-12">
          <SignumTable registerTable={tableContext} />
          </div> */}

        <div className="col-12">
          <Toolbar className="mb-4" right={rightToolbarTemplate}></Toolbar>

          <DataTable
            value={peopleData}
            selection={selectedPeople}
            onSelectionChange={(e) => {
              if (Array.isArray(e.value)) {
                setSelectedPeople(e.value);
              }
            }}
            dataKey="id"
            paginator
            rows={10}
            rowsPerPageOptions={[5, 10, 25]}
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords} products"
            selectionMode="multiple"
          >
            <Column selectionMode="multiple" exportable={false}></Column>
            <Column field="category" header={t("Owner/Occupant")} filter style={{ minWidth: "10rem" }}></Column>
            <Column field="name" header={t("Name-Surname")} sortable style={{ minWidth: "16rem" }}></Column>
            <Column
              field="specialStatus"
              header={t("Special Case")}
              body={statusBodyTemplate}
              style={{ minWidth: "12rem" }}
              filter
              filterMatchMode="equals"
            ></Column>
          </DataTable>
        </div>
      </div>
      {/* {addDiaSpecialStatus && (
        <SignumGeneralDialog
          show={addDiaSpecialStatus}
          setShow={setAddDiaSpecialStatus}
          modal={false}
          title={t("Add Special Case")}
          handleSubmit={() => {
            console.log("Submit Special Case");
          }}

          //    handleSearch={(e) => {
          //      handleGlobalSearch(e);
          //    }}
          //    handleResetFilter={() => {
          //      handleReset && handleReset();
          //      setGlobalFilterValue("");
          //    }}
        >
          <SpecialCaseForm />
        </SignumGeneralDialog>
      )} */}
    </>
  );
};

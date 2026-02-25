import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
interface Params {
  userSearchResults: {
    data: any[];
    totalCount: number;
  };
    userSearchLoading: boolean;
    lazyParams: any;
    setLazyParams: any;
    selectedUser: any;
    setSelectedUser: React.Dispatch<React.SetStateAction<any>>;
    handleCloseUserSearchDialog: () => void;
}

export const UserSerachListTable = ({ userSearchResults, userSearchLoading, lazyParams, setLazyParams, selectedUser, setSelectedUser, handleCloseUserSearchDialog }: Params) => {
  console.log(userSearchResults);
    const { t } = useTranslation(["common"]);

    
  const countTemplate = () => {
    const counts = t("Showing {first} to {last} of {totalRecords} records");
    return userSearchLoading === true ? "Loading..." : counts;
  };

  const onPage = (event: any) => {
    console.log("****************onPage", event);
    setLazyParams &&
      setLazyParams((prev: any) => ({
        ...prev,
        first: event.first,
        rows: event.rows,
        page: event.page,
        sortField: event.sortField,
        sortOrder: event.sortOrder,
      }));
  };

  const onSort = (event: any) => {
    setLazyParams &&
      setLazyParams((prev: any) => ({
        ...prev,
        first: event.first,
        rows: event.rows,
        page: event.page,
        sortField: event.sortField,
        sortOrder: event.sortOrder,
      }));
  };

    const onSelectionChange = (event: any) => {
        setSelectedUser(event.value);
        handleCloseUserSearchDialog();
    }

    useEffect(() => {
        console.log("****************selectedUser", selectedUser);
    }, [selectedUser]);

  return (
    <div>
      <DataTable
        value={userSearchResults?.data || []}
        loading={userSearchLoading}
        paginator
        rows={lazyParams?.rows}
        first={lazyParams?.first}
        rowsPerPageOptions={[10, 20, 50]}
        currentPageReportTemplate={countTemplate()}
        totalRecords={userSearchResults?.totalCount || 0}
        paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
        lazy={true}
        onPage={onPage}
        onSort={onSort}
        sortOrder={lazyParams?.sortOrder === 1 ? 1 : -1}
        sortField={lazyParams?.sortField}
        showGridlines
        emptyMessage={t("items not found")}
        selectionMode="single"
        selection={selectedUser || null}
        onSelectionChange={onSelectionChange}
        metaKeySelection={true}
      >
        <Column field="username" header="PID" />
        <Column field="firstName" header={t("First Name")} />
        <Column field="lastName" header={t("Last Name")} />        
      </DataTable>
    </div>
  );
};

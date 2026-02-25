import SignumTable from "@/components/SignumTable/SignumTable";
import { useLazyParams } from "@/hooks/useLazyParams";
import useTable from "@/hooks/useTable";
import { IColumn, ITableProps } from "@/interfaces/signumTable";
import { Button } from "primereact/button";
import React, { useState, useMemo } from "react";

type Props = {
  handleAddItem?: () => void;
  handleTransferItem?: () => void;
  handleFallInStock?: () => void;
  isInDialog: boolean;
  selectedRows?: any[];
  setSelectedRows?: (rows: any[]) => void;
};

export default function WarehouseItemTable({
  handleAddItem = () => {},
  handleFallInStock = () => {},
  handleTransferItem = () => {},
  isInDialog = false,
  selectedRows: externalSelectedRows,
  setSelectedRows: externalSetSelectedRows,
}: Props) {
  const { lazyParams, setLazyParams } = useLazyParams();
  const [internalSelectedRows, setInternalSelectedRows] = useState<any[]>([]);

  // Dialog içinde ise dışarıdan gelen state'i kullan, değilse internal state kullan
  const selectedRows = isInDialog ? externalSelectedRows || [] : internalSelectedRows;
  const setSelectedRows = isInDialog ? externalSetSelectedRows || setInternalSelectedRows : setInternalSelectedRows;

  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const columns: IColumn[] = [
    {
      field: "name",
      header: "Name",
      sortable: true,
      filter: true,
      filterType: "text",
      generalFilter: true,
    },
    {
      field: "materialType",
      header: "Material Type",
      sortable: true,
      filter: true,
      filterType: "text",
      generalFilter: true,
    },
    {
      field: "materialTotalCount",
      header: "Total Count",
      sortable: true,
      filter: true,
      filterType: "text",
    },
  ];

  const mockData = [
    {
      id: 1,
      name: "Möniör",
      materialType: "Fiziksel",
      materialTotalCount: 1000,
      rezerves: 700,
      depoCodu: "0671",
      depoAdi: "A Blok Depo",
      depoTuru: "Fiziki Depo",
      alanM2: 1000,
      hacimM3: 700,
      acilisSaati: "09:45",
      kapanisSaati: "15:30",
      deporumuzuStatus: "Aktif",
    },
    {
      id: 2,
      name: "Ritim Ölçer",
      materialType: "Fiziksel",
      materialTotalCount: 1500,
      rezerves: 950,
      depoCodu: "0672",
      depoAdi: "B Blok Depo",
      depoTuru: "Fiziki Depo",
      alanM2: 1500,
      hacimM3: 950,
      acilisSaati: "08:00",
      kapanisSaati: "17:00",
      deporumuzuStatus: "Aktif",
    },
    {
      id: 3,
      name: "Nabız Ölçer",
      materialType: "Fiziksel",
      materialTotalCount: 800,
      rezerves: 500,
      depoCodu: "0673",
      depoAdi: "C Blok Depo",
      depoTuru: "Fiziki Depo",
      alanM2: 800,
      hacimM3: 500,
      acilisSaati: "10:00",
      kapanisSaati: "16:00",
      deporumuzuStatus: "Aktif",
    },
  ];

  const mockQuery = () => {
    return {
      data: mockData,
      loading: false,
      error: null,
      refetch: () => {},
    };
  };

  const warehouseMapper = (data: any) => {
    return {
      data: data || [],
      totalCount: data?.length || 0,
    };
  };
  const tableProps: ITableProps = {
    lazy: false,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: !isInDialog,
      setSelectedItem: selectedRows,
      handleView: (rowData: any) => {
        console.log("View details for:", rowData);
      },
    },
    isGeneralSearch: true,
    selectionMode: "checkbox",
    selection: selectedRows,
    onSelectionChange: (e: any) => setSelectedRows(e.value),
  };
  const tableContext = useTable({
    columns,
    dataMapper: warehouseMapper,
    query: mockQuery,
    queryContext: {
      variables: {},
    },
    onGlobalFilter: (searchValue: string, searchField: string[]) => {
      const query = searchField.map((field) => {
        return { [field]: `(?i).*${escapeRegExp(searchValue)}.*` };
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
  return (
    <>
      {!isInDialog && (
        <>
          <Button
            icon="pi pi-plus"
            className="p-button-rounded mr-2 p-button-primary"
            onClick={() => handleAddItem()}
          />
          <Button
            icon="pi pi-arrow-right-arrow-left"
            className="p-button-rounded mr-2 "
            severity="warning"
            onClick={() => handleTransferItem()}
          />
          <Button icon="pi pi-minus" className="p-button-rounded mr-2" onClick={() => handleFallInStock()} severity="danger" />
        </>
      )}
      <SignumTable registerTable={tableContext} />
    </>
  );
}

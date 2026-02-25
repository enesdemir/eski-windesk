import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useLazyParams } from "@/hooks/useLazyParams";
import { SignumToolbar, SignumDeleteDialog } from "@/components/SignumComponents";
import { IColumn, ILazyParams, ITableProps } from "@/interfaces/signumTable";
import useTable from "@/hooks/useTable";
import SignumTable from "@/components/SignumTable/SignumTable";
import WarehouseOperationsForm from "../forms/WarehouseOperationsForm";
import { useWarehousesQuery } from "@/graphql/queries/warehouse/warehouse.queries.general.hooks";
import {
  useDeleteWarehouseMutation,
  useUpdateWarehouseMutation,
} from "@/graphql/mutations/warehouse/warehouse.mutation.hooks";
import useToast from "@/hooks/useToast";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { InputSwitch } from "primereact/inputswitch";
import { FilterType } from "@/Enums/Common/common.enum";
import { useAppSelector } from "@/app/hook";
import { WarehouseOperationsSearchPanel, WarehouseSearchFilters } from "./WarehouseOperationsSearchPanel";

export default function WareHouseOperationsTable() {
  const navigate = useNavigate();
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [formDia, setFormDia] = useState(false);
  const [formMode, setFormMode] = useState<"add" | "edit" | "clone" | null>(null);
  const [delDia, setDelDia] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [editableId, setEditableId] = useState<string | null>(null);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const { lazyParams, setLazyParams } = useLazyParams();
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth;
  const sessionUserId = auth.auth.id;
  const sessionUserRoles = sessionUser?.roles || [];

  const [searchFilters, setSearchFilters] = useState<WarehouseSearchFilters>({
    name: "",
    code: "",
    type: null,
    status: null,
    location: "",
    area: "",
    volume: "",
    description: "",
  });

  //ADMİNSE TÜM DEPOLARI GÖRECEK. DEĞİLSE sadece deponun sorumlu personeliyse görecek

  const getStatusSeverity = (status: boolean) => {
    return status ? "success" : "danger";
  };

  const statusBodyTemplate = (rowData: any) => {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <InputSwitch
          checked={!!rowData.status}
          onChange={async (e) => await handleStatusChange(e.value, rowData)}
          disabled={updateLoading}
        />
        <span style={{ color: rowData.status ? "#2e7d32" : "#c62828", fontWeight: 600 }}>
          {rowData.status ? t("Active") : t("Passive")}
        </span>
      </div>
    );
  };

  const typeBodyTemplate = (rowData: any) => {
    const typeMap: { [key: string]: string } = {
      Physical_Warehouse: t("Physical Warehouse"),
      Virtual_Warehouse: t("Virtual Warehouse"),
      Vehicle_Warehouse: t("Vehicle Warehouse"),
    };
    return typeMap[rowData.type] || rowData.type;
  };

  const [deleteWarehouse, { loading: deleteLoading }] = useDeleteWarehouseMutation({
    onCompleted: (data) => {
      tableContext.refetch();
      setDelDia(false);
    },
    onError: (error) => {
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: error.message,
        life: 3000,
      });
    },
  });

  const [updateWarehouse, { loading: updateLoading }] = useUpdateWarehouseMutation({
    onCompleted: () => {
      tableContext.refetch();
      toast.current.show({
        severity: "success",
        summary: t("Success"),
        detail: t("Warehouse status updated"),
        life: 3000,
      });
    },
    onError: (error) => {
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: error.message,
        life: 3000,
      });
    },
  });

  const handleStatusChange = async (checked: boolean | null | undefined, rowData: any) => {
    try {
      await updateWarehouse({
        variables: {
          input: {
            warehouseUid: rowData.uid,
            status: !!checked,
          },
        },
      });
    } catch (error) {
      console.error("Status update error:", error);
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: (error as Error).message,
        life: 3000,
      });
    }
  };

  const columns: IColumn[] = [
    {
      field: "select",
      header: "Select",
      style: { width: "5em" },
      template: (rowsData: any, dataIndex: number) => {
        return (
          <>
            <Button
              icon="pi pi-sign-in"
              className="p-button-text p-button-info p-button-lg"
              onClick={() => {
                navigate(`/warehouse-operations/${rowsData.uid}`, {
                  state: { warehouseData: rowsData },
                });
              }}
            />
          </>
        );
      },
    },
    {
      field: "name",
      header: "Name",
      sortable: true,
      filter: false,
      filterType: "text",
      generalFilter: true,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        if (!searchValue) return {};
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "code",
      header: "Warehouse Code",
      sortable: true,
      filter: false,
      filterType: "text",
      generalFilter: true,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        if (!searchValue) return {};
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "type",
      header: "Warehouse Type",
      sortable: true,
      filter: false,
      filterType: "text",
      template: typeBodyTemplate,
      generalFilter: true,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        if (!searchValue) return {};
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "status",
      header: "Warehouse Status",
      sortable: true,
      filter: false,
      filterType: "text",
      template: statusBodyTemplate,
      generalFilter: true,
      onFilter: (searchValue: string, searchField: string) => {
        if (searchValue === undefined || searchValue === null) return {};
        const boolValue = searchValue === "true";
        return {
          where: {
            [searchField]: boolValue,
          },
        };
      },
    },
    {
      field: "area",
      header: "Area (m²)",
      sortable: true,
      filter: false,
      filterType: "number",
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        if (!searchValue) return {};
        return {
          where: {
            [`${searchField}_${searchType}`]: parseFloat(searchValue) || 0,
          },
        };
      },
    },
    {
      field: "volume",
      header: "Volume (m³)",
      sortable: true,
      filter: false,
      filterType: "number",
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        if (!searchValue) return {};
        return {
          where: {
            [`${searchField}_${searchType}`]: parseFloat(searchValue) || 0,
          },
        };
      },
    },
    {
      field: "description",
      header: "Description",
      sortable: true,
      filter: false,
      filterType: "text",
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        if (!searchValue) return {};
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
  ];

  const warehouseMapper = (data: any) => {
    const warehouses = data?.warehouses || [];
    const totalCount = data?.warehousesConnection?.totalCount || 0;

    return {
      data: warehouses,
      totalCount: totalCount,
    };
  };

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: true,
      setSelectedItem: setSelectedItem,
      handleEdit: (rowData: any) => {
        setEditableId(rowData.uid);
        setFormMode("edit");
        setFormDia(true);
      },
      handleDelete: () => setDelDia(true),
      // handleViewWarehouseDetail: (rowData: any) => {
      //   navigate(`/warehouse-operations/${rowData.uid}`, {
      //     state: { warehouseData: rowData },
      //   });
      // },
    },
    isGeneralSearch: true,
    selection: selectedRows,
    onSelectionChange: (e: any) => setSelectedRows(e.value),
  };

  const isAdmin = sessionUserRoles.some((role: string) => role === "admin");

  const tableContext = useTable({
    columns,
    dataMapper: warehouseMapper,
    query: useWarehousesQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
          ...(isAdmin
            ? {}
            : {
                Users_SOME: {
                  referenceId: sessionUserId || null,
                },
              }),
        },
        warehousesConnectionWhere2: {
          isDeleted: false,
          ...(isAdmin
            ? {}
            : {
                Users_SOME: {
                  referenceId: sessionUserId || null,
                },
              }),
        },
      },
    },
    onOptions: (params: ILazyParams) => {
      return {
        options: {
          limit: params.rows,
          offset: params.first,
          sort: [
            params.sortField !== null
              ? {
                  [`${params.sortField}`]: params.sortOrder === 1 ? "DESC" : "ASC",
                }
              : {},
          ],
        },
      };
    },
    onGlobalFilter: (searchValue: string, searchField: string[]) => {
      const query = searchField.map((field) => {
        return { [`${field}_${FilterType.Matches}`]: `(?i).*${escapeRegExp(searchValue)}.*` };
      });

      return {
        where: {
          OR: query,
        },
        warehousesConnectionWhere2: {
          OR: query,
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  const handleDelete = async () => {
    if (!selectedItem?.uid) {
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: t("No warehouse selected"),
        life: 3000,
      });
      return;
    }

    try {
      await deleteWarehouse({
        variables: {
          input: {
            warehouseUid: selectedItem.uid,
          },
        },
      }).then((resp) => {
        console.log("Delete response:", resp);
        if (!resp.data?.deleteWarehouse?.success) {
          throw new Error(t(resp.data?.deleteWarehouse?.message || "Error deleting warehouse"));
        } else {
          toast.current.show({
            severity: "success",
            summary: t("Success"),
            detail: t("Warehouse deleted successfully"),
            life: 3000,
          });
        }
      });
    } catch (error) {
      console.error("Delete error:", error);
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: (error as Error).message,
        life: 3000,
      });
    }
  };

  const handleFormClose = () => {
    setEditableId(null);
    setFormDia(false);
  };

  const handleFormSubmit = () => {
    setEditableId(null);
    tableContext.refetch();
  };

  return (
    <>
      <SignumToolbar
        handleAdd={() => {
          setFormMode("add");
          setFormDia(true);
        }}
      />
      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="card" id="ComponentCard">
            <WarehouseOperationsSearchPanel
              filters={searchFilters}
              setFilters={setSearchFilters}
              setLazyParams={setLazyParams}
            />
            <SignumTable registerTable={tableContext} />
          </div>

          {delDia && (
            <SignumDeleteDialog
              delDia={delDia}
              setDelDia={setDelDia}
              handleDeleteItem={handleDelete}
              itemName={selectedItem?.name ?? ""}
              // loading={deleteLoading}
            />
          )}

          {formDia && (
            <WarehouseOperationsForm
              editableId={editableId}
              handleFormClose={handleFormClose}
              handleFormSubmit={handleFormSubmit}
            />
          )}
        </div>
      </div>
    </>
  );
}

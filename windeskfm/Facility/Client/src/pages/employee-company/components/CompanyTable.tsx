import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import CompanyCreateForm from "../forms/CompanyCreateForm";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { companyColumns } from "../company.column";
import { useAppSelector } from "@/app/hook";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { useEmployeeCompaniesQuery } from "@/graphql/queries/employee/company.queries.general.hooks";
import { EmployeeCompaniesQuery } from "@/graphql/types/employee.generalTypes";
import CompanyEditForm from "../forms/CompanyEditForm";
import { useSoftDeleteEmployeeCompanyMutation } from "@/graphql/mutations/employee/employeeCompany.mutation.general.hooks";
import { CompanySearchPanel, CompanyFilterValues } from "./CompanySearchPanel";

export default function CompanyTable() {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<EmployeeCompaniesQuery["companies"][0] | null>(null);
  const [editableId, setEditableId] = useState<string | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);
  const [actionFormDia, setActionFormDia] = useState<boolean>(false);
  const language = useAppSelector((state) => state.language.language);
  const auth = useAppSelector((state) => state.auth);

  const [softDeleteCompany, { loading: deleteLoading }] = useSoftDeleteEmployeeCompanyMutation();

  const { lazyParams, setLazyParams } = useLazyParams();
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const [filterValues, setFilterValues] = useState<CompanyFilterValues>({
    name: "",
  });

  const handleEdit = (rowData: EmployeeCompaniesQuery["companies"][0]) => {
    setEditableId(rowData?.uid);
    setActionFormDia(true);
  };

  const handleFormClose = () => {
    setEditableId(null);
    setFormDia(false);
    setActionFormDia(false);
  };

  const handleFormSubmit = () => {
    setEditableId(null);
    tableContext.refetch();
  };

  const handleFormEdit = () => {
    tableContext.refetch();
  };

  const handleDelete = async () => {
    if (!selectedItem?.uid) return;

    try {
      await softDeleteCompany({
        variables: {
          where: {
            uid: selectedItem.uid,
          },
        },
      });

      setDelDia(false);
      tableContext.refetch();
      toast?.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("Company Deleted"),
        life: 3000,
      });
    } catch (error) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to delete company"),
        life: 3000,
      });
    }
  };

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: true,
      setSelectedItem: setSelectedItem,
      handleEdit: handleEdit,
      handleDelete: () => setDelDia(true),
    },
    isGeneralSearch: true,
  };

  const companiesMapper = (data: EmployeeCompaniesQuery) => {
    const allCompanies = data?.companies || [];

    if (!allCompanies.length) {
      return { data: [], totalCount: 0 };
    }

    const start = lazyParams?.first ?? 0;
    const rows = lazyParams?.rows ?? allCompanies.length;
    const end = start + rows;

    return {
      // slice ile client-side pagination
      data: allCompanies.slice(start, end),
      totalCount: allCompanies.length,
    };
  };

  const tableContext = useTable({
    columns: companyColumns,
    dataMapper: companiesMapper,
    query: useEmployeeCompaniesQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
          ...(filterValues.name?.trim()
            ? { name_MATCHES: `(?i).*${escapeRegExp(filterValues.name.trim())}.*` }
            : {}),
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
                  [`${params.sortField}`]: params.sortOrder === 1 ? SortDirection.Desc : SortDirection.Asc,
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
          AND: [
            { isDeleted: false }, // Always filter out deleted companies
            { OR: query },
          ],
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  const applyFilters = (values: CompanyFilterValues) => {
    setFilterValues(values);
    setLazyParams((prev: ILazyParams) => ({
      ...prev,
      first: 0,
      page: 0,
    }));
  };

  const clearFilters = () => {
    setFilterValues({ name: "" });
    setLazyParams((prev: ILazyParams) => ({
      ...prev,
      first: 0,
      page: 0,
    }));
  };

  return (
    <>
      <SignumToolbar handleAdd={() => setFormDia(true)} />

      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="card" id="ComponentCard">
            <CompanySearchPanel value={filterValues} onApply={applyFilters} onClear={clearFilters} />
            <SignumTable registerTable={tableContext} />
          </div>

          {(delDia === true || delAllDia === true) && (
            <SignumDeleteDialog
              delDia={delDia}
              setDelDia={setDelDia}
              handleDeleteItem={handleDelete}
              itemName={`${selectedItem?.name ?? ""}`}
              delAllDia={delAllDia}
              setDelAllDia={setDelAllDia}
              loading={deleteLoading}
            />
          )}

          {formDia === true && (
            <CompanyCreateForm
              editableId={editableId}
              handleFormClose={handleFormClose}
              handleFormSubmit={handleFormSubmit}
            />
          )}

          {actionFormDia === true && (
            <CompanyEditForm
              editableId={editableId}
              handleFormClose={handleFormClose}
              handleFormEdit={handleFormEdit}
            />
          )}
        </div>
      </div>
    </>
  );
}

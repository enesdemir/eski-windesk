import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "@components/SignumComponents";
import { useUpdateAnnouncementMutation } from "@graphql/mutations/announcement/announcement.mutation.hooks";
import useToast from "@hooks/useToast";
import EmployeeCreateForm from "../forms/EmployeeCreateForm";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { columns } from "../employee.column";
import { useAppSelector } from "@/app/hook";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { useEmployeesListQuery } from "@/graphql/queries/employee/employee.queries.general.hooks";
import { EmployeesListQuery } from "@/graphql/types/employee.generalTypes";
import EmployeeEditForm from "../forms/EmployeeEditForm";
import { EmployeeSearchPanel, EmployeeFilterValues } from "./EmployeeSearchPanel";

export default function EmployeeTable() {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<EmployeesListQuery["employees"][0] | null>(null);
  const [editableId, setEditableId] = useState<string | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);
  const [actionFormDia, setActionFormDia] = useState<boolean>(false);
  const [isViewMode, setIsViewMode] = useState<boolean>(false);
  const language = useAppSelector((state) => state.language.language);
  const auth = useAppSelector((state) => state.auth);

  const { lazyParams, setLazyParams } = useLazyParams();
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const [filterValues, setFilterValues] = useState<EmployeeFilterValues>({
    pid: "",
    tckn: "",
    firstName: "",
    lastName: "",
    company: "",
    jobTitle: "",
    statusCode: null,
  });

  const handleEdit = (rowData: EmployeesListQuery["employees"][0]) => {
    setEditableId(rowData?.uid);
    setIsViewMode(false);
    setActionFormDia(true);
  };

  const handleView = (rowData: EmployeesListQuery["employees"][0]) => {
    setEditableId(rowData?.uid);
    setIsViewMode(true);
    setActionFormDia(true);
  };

  const handleFormClose = () => {
    setEditableId(null);
    setIsViewMode(false);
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

  const handleDelete = () => {
    let deleteAnnouncement: any = {};

    deleteAnnouncement = {
      updateAnnouncementInput: {
        id: selectedItem?.uid ?? "",
        payload: {
          updateAnnouncementTypeEnum: "DELETE",
          announcementStatus: "0",
        },
      },
    };

    updateAnnouncementMutation({ variables: deleteAnnouncement })
      .then((res) => {
        setDelDia(false);
        tableContext.refetch();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Announcement Deleted"),
          life: 3000,
        });
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });
  };

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: true,
      setSelectedItem: setSelectedItem,
      handleEdit: handleEdit,
      handleView: handleView,
      // handleDelete: () => setDelDia(true),
    },
    isGeneralSearch: true,
  };

  const [updateAnnouncementMutation, { loading: updateAnnouncementLoading, error: updateAnnouncementError }] =
    useUpdateAnnouncementMutation();

  const employeesMapper = (data: EmployeesListQuery) => {
    if (!data?.employees?.length) {
      return { data: [], totalCount: 0 };
    }

    let employeeData = data?.employees.map((employee: EmployeesListQuery["employees"][0]) => {
      return {
        ...employee,
        status: employee?.statuOfEmployeeConnection?.edges[0]?.node?.name ?? "-",
        // Use Company relationship name if it exists, otherwise fallback to company string field
        company: employee?.Company?.name || employee?.company || "-",
      };
    });

    const employees = {
      data: employeeData,
      totalCount: data?.employeesConnection?.totalCount,
    };
    return employees;
  };

  const tableContext = useTable({
    columns,
    dataMapper: employeesMapper,
    query: useEmployeesListQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
          ...(filterValues.pid?.trim()
            ? { pid_MATCHES: `(?i).*${escapeRegExp(filterValues.pid.trim())}.*` }
            : {}),
          ...(filterValues.tckn?.trim()
            ? { tckn_MATCHES: `(?i).*${escapeRegExp(filterValues.tckn.trim())}.*` }
            : {}),
          ...(filterValues.firstName?.trim()
            ? { firstName_MATCHES: `(?i).*${escapeRegExp(filterValues.firstName.trim())}.*` }
            : {}),
          ...(filterValues.lastName?.trim()
            ? { lastName_MATCHES: `(?i).*${escapeRegExp(filterValues.lastName.trim())}.*` }
            : {}),
          ...(filterValues.jobTitle?.trim()
            ? { jobTitle_MATCHES: `(?i).*${escapeRegExp(filterValues.jobTitle.trim())}.*` }
            : {}),
          ...(filterValues.company?.trim()
            ? {
                OR: [
                  { company_MATCHES: `(?i).*${escapeRegExp(filterValues.company.trim())}.*` },
                  { Company: { name_MATCHES: `(?i).*${escapeRegExp(filterValues.company.trim())}.*` } },
                ],
              }
            : {}),
          ...(filterValues.statusCode
            ? {
                statuOfEmployeeConnection_SOME: {
                  node: {
                    code: filterValues.statusCode,
                  },
                },
              }
            : {}),
        },
        employeesConnectionWhere2: {
          isDeleted: false,
          ...(filterValues.pid?.trim()
            ? { pid_MATCHES: `(?i).*${escapeRegExp(filterValues.pid.trim())}.*` }
            : {}),
          ...(filterValues.tckn?.trim()
            ? { tckn_MATCHES: `(?i).*${escapeRegExp(filterValues.tckn.trim())}.*` }
            : {}),
          ...(filterValues.firstName?.trim()
            ? { firstName_MATCHES: `(?i).*${escapeRegExp(filterValues.firstName.trim())}.*` }
            : {}),
          ...(filterValues.lastName?.trim()
            ? { lastName_MATCHES: `(?i).*${escapeRegExp(filterValues.lastName.trim())}.*` }
            : {}),
          ...(filterValues.jobTitle?.trim()
            ? { jobTitle_MATCHES: `(?i).*${escapeRegExp(filterValues.jobTitle.trim())}.*` }
            : {}),
          ...(filterValues.company?.trim()
            ? {
                OR: [
                  { company_MATCHES: `(?i).*${escapeRegExp(filterValues.company.trim())}.*` },
                  { Company: { name_MATCHES: `(?i).*${escapeRegExp(filterValues.company.trim())}.*` } },
                ],
              }
            : {}),
          ...(filterValues.statusCode
            ? {
                statuOfEmployeeConnection_SOME: {
                  node: {
                    code: filterValues.statusCode,
                  },
                },
              }
            : {}),
        },
        statuOfEmployeeConnectionWhere2: {
          edge: {
            isDeleted: false,
          },
          node: {
            isDeleted: false,
            language: language,
          },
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
          OR: query,
        },
        employeesConnectionWhere2: {
          OR: query,
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  const applyFilters = (values: EmployeeFilterValues) => {
    setFilterValues(values);
    setLazyParams((prev: ILazyParams) => ({
      ...prev,
      first: 0,
      page: 0,
    }));
  };

  const clearFilters = () => {
    setFilterValues({
      pid: "",
      tckn: "",
      firstName: "",
      lastName: "",
      company: "",
      jobTitle: "",
      statusCode: null,
    });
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
            <EmployeeSearchPanel value={filterValues} onApply={applyFilters} onClear={clearFilters} />
            <SignumTable registerTable={tableContext} />
          </div>

          {(delDia === true || delAllDia === true) && (
            <SignumDeleteDialog
              delDia={delDia}
              setDelDia={setDelDia}
              handleDeleteItem={handleDelete}
              itemName={`${selectedItem?.firstName ?? ""} ${selectedItem?.lastName ?? ""}`}
              delAllDia={delAllDia}
              setDelAllDia={setDelAllDia}
              loading={updateAnnouncementLoading}
            />
          )}

          {formDia === true && (
            <EmployeeCreateForm
              editableId={editableId}
              handleFormClose={handleFormClose}
              handleFormSubmit={handleFormSubmit}
            />
          )}

          {actionFormDia === true && (
            <EmployeeEditForm
              editableId={editableId}
              handleFormClose={handleFormClose}
              handleFormEdit={handleFormEdit}
              readOnly={isViewMode}
            />
          )}
        </div>
      </div>
    </>
  );
}

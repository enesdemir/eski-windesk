import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import ContactForm from "../forms/ContactForm";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { columns } from "../contact.column";
import { useAppSelector } from "@/app/hook";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { useGetAllContactsQuery } from "@/graphql/queries/facility/contactAll.queries.general.hooks";
import ContactService from "@/services/contact";
import { GetAllContactsQuery } from "@/graphql/types/facility.generalTypes";
import { ContactExport } from "./ContactExport";
import { ContactImport } from "./ContactImport";

export default function ContactTable() {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [importDia, setImportDia] = useState<boolean>(false);
  const [exportDia, setExportDia] = useState(false);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<
    GetAllContactsQuery["contactMains"][0]["parentOfContacts"][0] | undefined
  >(undefined);
  const [editableId, setEditableId] = useState<number | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const auth = useAppSelector((state) => state.auth);
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const { lazyParams, setLazyParams } = useLazyParams();

  const handleEdit = (rowData: GetAllContactsQuery["contactMains"][0]["parentOfContacts"][0]) => {
    setEditableId(rowData.id);
    setFormDia(true);
  };

  const handleFormClose = () => {
    setEditableId(null);
    setFormDia(false);
  };

  const handleFormSubmit = () => {
    setEditableId(null);
    tableContext.refetch();
  };

  const handleDelete = () => {
    setLoading(true);
    ContactService.remove(selectedItem?.id?.toString() ?? "")
      .then((response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Contact Deleted"),
          life: 3000,
        });
        setDelDia(false);
        tableContext.refetch();
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setDelDia(false);
        setLoading(false);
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
      handleDelete: () => setDelDia(true),
    },
    isGeneralSearch: true,
    moreColumn: true,
  };

  const contactsMapper = (data: GetAllContactsQuery) => {
    if (!data?.contactMains?.[0]?.parentOfContacts) {
      return { data: [], totalCount: 0 };
    }
    let contacts = {
      data: data?.contactMains?.[0]?.parentOfContacts,
      totalCount: data?.contactMains?.[0]?.parentOfContactsConnection?.totalCount,
    };
    return contacts;
  };

  const tableContext = useTable({
    columns,
    dataMapper: contactsMapper,
    query: useGetAllContactsQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
          realm: auth.auth.realm,
        },
        parentOfContactsWhere2: {
          isDeleted: false,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            isDeleted: false,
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
        parentOfContactsWhere2: {
          OR: query,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            OR: query,
          },
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  return (
    <>
      <SignumToolbar
        addTitle={t("Add Contact")}
        handleImport={() => setImportDia(true)}
        handleExport={() => setExportDia(true)}
        handleAdd={() => setFormDia(true)}
      />
      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="card" id="ComponentCard">
            <SignumTable registerTable={tableContext} />
          </div>

          {(delDia === true || delAllDia === true) && (
            <SignumDeleteDialog
              delDia={delDia}
              setDelDia={setDelDia}
              handleDeleteItem={handleDelete}
              itemName={selectedItem?.email ?? ""}
              delAllDia={delAllDia}
              setDelAllDia={setDelAllDia}
              loading={loading}
            />
          )}

          {formDia === true && (
            <ContactForm
              editableId={editableId}
              handleFormClose={handleFormClose}
              handleFormSubmit={handleFormSubmit}
            />
          )}
          <ContactImport
            selectedNodeKey={selectedItem?.key}
            importDia={importDia}
            setImportDia={setImportDia}
            handleFormSubmit={handleFormSubmit}
          />

          <ContactExport exportDia={exportDia} setExportDia={setExportDia} />
        </div>
      </div>
    </>
  );
}

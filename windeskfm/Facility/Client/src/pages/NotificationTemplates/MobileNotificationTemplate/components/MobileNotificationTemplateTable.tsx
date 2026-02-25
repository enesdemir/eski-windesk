import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "@components/SignumComponents";
import { useMobileNotificationTemplatesQuery } from "@graphql/queries/notification/mobilNotificationTemplate.queries.general.hooks";
import useToast from "@hooks/useToast";
import MobileNotificationTemplateForm from "../forms/MobileNotificationTemplateForm";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { columns } from "../mobile_notification_template.column";
import { MobileNotificationTemplatesQuery } from "@/graphql/types/notification.generalTypes";
import { useAppSelector } from "@/app/hook";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { useSearchParams } from "react-router-dom";
import { useDeleteMobileNotificationTemplateMutation } from "@/graphql/mutations/notification/notification.muations.hooks";

export const MobileNotificationTemplateTable = ({ isHomePage }: { isHomePage?: boolean }) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<
    | MobileNotificationTemplatesQuery["mobileNotificationTemplateMains"][0]["parentOfMobileNotificationTemplate"][0]
    | null
  >(null);
  const [editableKey, setEditableKey] = useState<string | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);
  const auth = useAppSelector((state) => state.auth);

  const { lazyParams, setLazyParams } = useLazyParams();

  const [searchParams, setSearchParams] = useSearchParams();
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // To get the url parameter and open the dialog. UseEffect will be triggered when the url parameter is changed.
  useEffect(() => {
    const dialogParam = searchParams.get("dialog");
    if (dialogParam) {
      setEditableKey(dialogParam);
      setFormDia(true);
    } else if (!dialogParam) {
      setFormDia(false);
    }
  }, [searchParams]);

  const [
    deleteMobileNotificationTemplateMutation,
    { loading: deleteMobileNotificationTemplateLoading, error: deleteMobileNotificationTemplateError },
  ] = useDeleteMobileNotificationTemplateMutation();

  const handleEdit = (
    rowData: MobileNotificationTemplatesQuery["mobileNotificationTemplateMains"][0]["parentOfMobileNotificationTemplate"][0],
  ) => {
    setEditableKey(rowData.key);
    setFormDia(true);
  };

  const handleFormClose = () => {
    setEditableKey(null);
    setFormDia(false);
  };

  const handleFormSubmit = () => {
    setEditableKey(null);
    tableContext.refetch();
  };

  const handleDelete = () => {
    let deleteTemplate: any = {};

    deleteTemplate = {
      input: {
        key: selectedItem?.key,
      },
    };

    deleteMobileNotificationTemplateMutation({ variables: deleteTemplate })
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
      handleDelete: () => setDelDia(true),
    },
    isGeneralSearch: true,
  };

  const mobileNotificationTemplatesMapper = (data: MobileNotificationTemplatesQuery) => {
    if (!data?.mobileNotificationTemplateMains[0]?.parentOfMobileNotificationTemplate?.length) {
      return { data: [], totalCount: 0 };
    }

    let mobileNotificationTemplates = {
      data: data?.mobileNotificationTemplateMains[0].parentOfMobileNotificationTemplate,
      totalCount: data?.mobileNotificationTemplateMains[0].parentOfMobileNotificationTemplateConnection.totalCount,
    };
    return mobileNotificationTemplates;
  };

  const tableContext = useTable({
    columns,
    dataMapper: mobileNotificationTemplatesMapper,
    query: useMobileNotificationTemplatesQuery,
    queryContext: {
      variables: {
        where: {
          realm: auth.auth.realm,
        },
        parentOfMobileNotificationTemplateWhere2: {
          isDeleted: false,
        },
        parentOfMobileNotificationTemplateConnectionWhere2: {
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
        parentOfMobileNotificationTemplateWhere2: {
          OR: query,
        },
        parentOfMobileNotificationTemplateConnectionWhere2: {
          OR: query.map((q) => {
            return { node: q };
          }),
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  return (
    <>
      {isHomePage === undefined && <SignumToolbar handleAdd={() => setFormDia(true)} />}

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
              itemName={selectedItem?.name ?? ""}
              delAllDia={delAllDia}
              setDelAllDia={setDelAllDia}
              loading={deleteMobileNotificationTemplateLoading}
            />
          )}

          {formDia === true && (
            <MobileNotificationTemplateForm
              editableKey={editableKey}
              handleFormClose={handleFormClose}
              handleFormSubmit={handleFormSubmit}
            />
          )}
        </div>
      </div>
    </>
  );
};

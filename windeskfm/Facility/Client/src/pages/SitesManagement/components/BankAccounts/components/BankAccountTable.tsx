import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { SignumToolbar } from "@/components/SignumComponents";
import { useLazyParams } from "@/hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import SignumTable from "@/components/SignumTable/SignumTable";
import useTable from "@/hooks/useTable";
import { BankAccountTableData, BankAccountRawData } from "../types";
import { columns } from "./bankAccount.column";
import { SortDirection } from "@/Enums/Common/common.enum";
import { useQuery, useMutation } from "@apollo/client";
import { GET_BANK_ACCOUNTS } from "@/graphql/queries/site/getBankAccounts.queries.general";
import { UPDATE_BANK_ACCOUNT } from "@/graphql/mutations/site/updateBankAccount.mutation.general";
import { useSiteListQuery } from "@/graphql/queries/site/siteList.queries.general.hooks";
import { IColumn } from "@/interfaces/signumTable";
import { InputSwitch } from "primereact/inputswitch";

interface BankAccountTableProps {
  siteId: string;
  onAddClick: () => void;
  onRefetchChange?: (refetch: () => void) => void;
  onEdit?: (data: BankAccountRawData) => void;
}

export const BankAccountTable = ({ siteId, onAddClick, onRefetchChange, onEdit }: BankAccountTableProps) => {
  const { t } = useTranslation(["common"]);
  const [selectedItem, setSelectedItem] = useState<BankAccountTableData>({} as BankAccountTableData);
  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "accountName", sortTypeParams: "ASC" });

  // Mutation for update/delete operations
  const [updateBankAccount, { loading: updateLoading }] = useMutation(UPDATE_BANK_ACCOUNT);

  // İlk olarak site verilerini al
  const {
    data: siteListData,
    loading: siteListLoading,
    error: siteListError,
  } = useSiteListQuery({
    variables: {
      where: {
        workSpace_ALL: {
          referenceId: siteId || "",
        },
      },
    },
  });

  // Site verisi yüklendikten sonra currentSiteId'yi belirle
  const currentSiteId = siteListData?.sites?.[0]?.uid || siteId;
  const isSiteDataReady = !siteListLoading && !siteListError && !!currentSiteId;

  const handleEdit = (rowData: any) => {
    if (onEdit && rowData._rawData) {
      onEdit(rowData._rawData);
    }
  };

  const handleDelete = async () => {
    try {
      await updateBankAccount({
        variables: {
          where: {
            uid: selectedItem.uid,
          },
          update: {
            isDeleted: true,
          },
        },
      });

      // Refresh table after successful delete
      tableContext?.refetch();
    } catch (error) {
      console.error("Error deleting bank account:", error);
    }
  };
  const handleSiteStatusSwitch = (rowData: any) => {
    return (
      <div className="flex align-items-center justify-content-center">
        <InputSwitch
          className="status-switch"
          checked={!rowData.isDeleted}
          onChange={async () => {
            await updateBankAccount({
              variables: {
                where: {
                  uid: rowData.uid,
                },
                update: {
                  isDeleted: rowData.isDeleted ? false : true,
                },
              },
            });
            // setSelectedItem(rowData);
            tableContext?.refetch();
          }}
        />
      </div>
    );
  };

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: true,
      setSelectedItem: setSelectedItem,
      handleEdit: handleEdit,
      handleDelete: handleDelete,
    },
    isGeneralSearch: true,
  };

  const useBankAccountQuery = ({ variables, options }: any) => {
    const result = useQuery(GET_BANK_ACCOUNTS, {
      variables: {
        where: {
          ...variables?.where,
        },
        ...variables?.options,
      },
      skip: !isSiteDataReady,
      ...options,
    });
    return result;
  };

  const bankAccountMapper = (queryResult: any) => {
    const bankAccounts = queryResult?.bankAccounts || [];

    if (!bankAccounts.length) {
      return { data: [], totalCount: 0 };
    }

    const mappedData = bankAccounts.map((account: any) => ({
      uid: account?.uid,
      accountName: account.accountName || "",
      bankName: account.bankName || "",
      accountType: account.BankAccountType?.[0]?.name || "",
      branchName: account.branchName || "",
      iban: account.iban || "",
      accountNumber: account.accountNumber || "",
      branchCity: account.branchCity || "",
      branchCode: account.branchCode || "",
      faxAddress: account.faxAddress || "",
      openingDate: account.openingDate ? new Date(account.openingDate).toLocaleDateString("tr-TR") : "",
      closingDate: account.closingDate ? new Date(account.closingDate).toLocaleDateString("tr-TR") : "",
      isDeleted: account.isDeleted,
      _rawData: account,
    }));
    return {
      data: mappedData,
      totalCount: bankAccounts.length,
    };
  };
  const columnsData: IColumn[] = [
    ...columns,
    {
      field: "isDeleted",
      header: t("Active / Passive"),
      generalFilter: false,
      template: (rowData) => handleSiteStatusSwitch(rowData),
      style: { width: "8em", textAlign: "center" },
    },
  ];

  const tableContext = useTable({
    columns: columnsData,
    dataMapper: bankAccountMapper,
    query: useBankAccountQuery,
    queryContext: {
      variables: {
        where: {
          // isDeleted: false,
          Site_ALL: {
            uid: currentSiteId,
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
                  [`${params.sortField}`]: params.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
                }
              : {},
          ],
        },
      };
    },
    onGlobalFilter: (searchValue: string, searchField: string[]) => {
      if (!searchValue) return {};

      return {
        where: {
          OR: searchField.map((field) => ({
            [field]: {
              CONTAINS: searchValue,
              MODE: "insensitive",
            },
          })),
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  useEffect(() => {
    if (onRefetchChange && tableContext?.refetch) {
      onRefetchChange(tableContext.refetch);
    }
  }, [onRefetchChange, tableContext?.refetch]);

  if (siteListLoading) {
    return <div>{t("Loading site data...")}</div>;
  }

  if (siteListError) {
    return <div>{t("Error loading site data")}</div>;
  }

  if (!isSiteDataReady) {
    return <div>{t("Site data not available")}</div>;
  }

  return (
    <>
      <SignumToolbar handleAdd={onAddClick} />
      <div className="grid crud-demo">
        <div className="col-12">
          <SignumTable registerTable={tableContext} />
        </div>
      </div>
    </>
  );
};

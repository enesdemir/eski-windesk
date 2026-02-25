import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { FormInputText } from "@/components/FormComponents/FormField";
import { AccountTypeFormData } from "../types";
import SignumTable from "@/components/SignumTable/SignumTable";
import { IColumn, ILazyParams, ITableProps } from "@/interfaces/signumTable";
import useTable from "@/hooks/useTable";
import { useGetBankAccountTypesQuery } from "@/graphql/queries/site/getBankAccountTypes.queries.general.hooks";
import { useLazyParams } from "@/hooks/useLazyParams";
import { SortDirection } from "@/Enums/Common/common.enum";
import { useUpdateBankAccountTypesMutation } from "@/graphql/queries/site/updateBankAccountTypes.queries.general.hooks";
import useToast from "../../../../../hooks/useToast";

interface AccountTypeFormProps {
  visible: boolean;
  onHide: () => void;
  onSubmit: (data: AccountTypeFormData) => void;
  loading?: boolean;
  refetchAccountTypes?: () => void;
}

export const AccountTypeForm = ({
  visible,
  onHide,
  onSubmit,
  loading = false,
  refetchAccountTypes,
}: AccountTypeFormProps) => {
  const { t } = useTranslation(["common"]);
  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "name", sortTypeParams: "ASC" });
  const [selectedItem, setSelectedItem] = React.useState<any>({});
  const { toast } = useToast();

  const [updateBankAccountTypesMutation, { data: updatedData, loading: updateLoading, error }] =
    useUpdateBankAccountTypesMutation();

  const schema = yup.object({
    name: yup.string().required(t("This field is required")),
    description: yup.string(),
  });

  useEffect(() => {
    tableContext.refetch();
  }, [visible]);
  const columns: IColumn[] = [
    {
      field: "name",
      header: "Name",
      sortable: true,
      filter: true,
      filterType: "text",
      generalFilter: true,
    },
  ];
  const handleDelete = async () => {
    await updateBankAccountTypesMutation({
      variables: {
        where: {
          uid: selectedItem?.uid || "",
        },
        update: {
          isDeleted: true,
        },
      },
    })
      .then((res) => {
        tableContext.refetch();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Bank Account Type is Deleted"),
          life: 3000,
        });
      })
      .catch((err) => {
        const maybeMsg = (err as any)?.response?.data?.message ?? (err as any)?.message ?? err?.toString?.();
        const detail = typeof maybeMsg === "string" ? maybeMsg : JSON.stringify(maybeMsg ?? {});
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail,
          life: 4000,
        });
      });
  };
  const accountTypeOptions = (data: any) => {
    const list =
      data?.bankAccountTypes?.map((type: { name: string; uid: string; description?: string }) => ({
        name: type.name,
        uid: type.uid,
        description: type.description ?? "",
      })) || [];
    return {
      data: list,
      totalCount: data?.bankAccountTypesConnection?.totalCount || 0,
    };
  };
  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: true,
      setSelectedItem: setSelectedItem,
      // handleEdit: handleEdit,
      handleDelete: handleDelete,
    },
    isGeneralSearch: true,
  };

  const tableContext = useTable({
    columns,
    dataMapper: accountTypeOptions,
    query: useGetBankAccountTypesQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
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

  const {
    handleSubmit,
    formState: { errors },
    control,
    reset,
  } = useForm<AccountTypeFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const handleFormSubmit = async (data: AccountTypeFormData) => {
    await onSubmit(data);
    refetchAccountTypes?.();
    tableContext.refetch();
    reset();

    // onHide();
  };

  const handleCancel = () => {
    refetchAccountTypes?.();
    reset();
    onHide();
  };

  return (
    <Dialog header={t("Add Account Type")} visible={visible} onHide={handleCancel} style={{ width: "40vw" }} modal>
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <div className="formgrid grid">
          <FormInputText
            label={t("Account Type Name") + ":"}
            name="name"
            control={control}
            error={errors.name}
            required
            colSize="col-12"
            placeholder={t("Enter account type name")}
          />

          <FormInputText
            label={t("Description") + ":"}
            name="description"
            control={control}
            error={errors.description}
            colSize="col-12"
            placeholder={t("Enter description (optional)")}
          />
        </div>
        <div className="grid crud-demo">
          <div className="col-12">
            <SignumTable registerTable={tableContext} />
          </div>
        </div>

        <div className="flex justify-content-end mt-3">
          <Button
            type="button"
            label={t("Cancel")}
            className="p-button-secondary mr-2"
            onClick={handleCancel}
            disabled={loading}
          />
          <Button type="submit" label={t("Save")} className="p-button-primary" loading={loading} />
        </div>
      </form>
    </Dialog>
  );
};

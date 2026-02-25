import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { SignumDeleteDialog, SignumToolbar } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { columns } from "../companyContactPerson.column";
import { useCompaniesQuery } from "@/graphql/queries/site/company.queries.general.hooks";
import { useUpdateCompaniesMutation } from "@/graphql/queries/site/updateCompany.queries.general.hooks";
import { CompanyContactPerson } from "../forms/CompanyContactPerson";

interface Params {
  uid: null | any;
}

export const CompanyContactPersonTable = ({ uid }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [addDia, setAddDia] = useState<boolean>(false);
  const [editDia, setEditDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const { lazyParams, setLazyParams } = useLazyParams();

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: true,
      setSelectedItem: setSelectedItem,
      handleEdit: () => setEditDia(true),
      handleDelete: () => setDelDia(true),
    },
    isGeneralSearch: true,
  };
  const [
    updateCompaniesMutation,
    { data: updatedCompanyData, loading: updatedCompanyLoading, error: updatedCompanyError },
  ] = useUpdateCompaniesMutation();

  const handleDelete = async () => {
    await updateCompaniesMutation({
      variables: {
        where: { uid: uid ? uid : " " },
        update: {
          CompanyContactPerson: [
            { update: { node: { isDeleted: true } }, where: { node: { uid: selectedItem?.uid || "" } } },
          ],
        },
      },
    })
      .then((res) => {
        setDelDia(false);
        tableContext.refetch();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Company Contact Person is Deleted successfully"),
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

  const companyMapper = (data: any) => {
    return {
      data: data?.companies?.[0]?.CompanyContactPerson.map((item: any) => ({
        firstName: item.firstName,
        lastName: item.lastName,
        email: item.email,
        phone: item.phone,
        jobTitle: item.jobTitle,
        uid: item.uid || "",
      })),
      totalCount: data?.companies?.[0]?.CompanyContactPersonConnection?.totalCount,
    };
  };

  const tableContext = useTable({
    columns,
    dataMapper: companyMapper,
    query: useCompaniesQuery,
    queryContext: {
      variables: {
        where: { uid: uid || "" },
        companyContactPersonWhere2: { isDeleted: false },
        companyContactPersonConnectionWhere2: {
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
        return { [`${field}_${FilterType.Matches}`]: `(?i).*${searchValue}.*` };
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
      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="p-2">
            <SignumToolbar
              handleAdd={() => {
                setAddDia(true);
                setEditDia(false);
                setSelectedItem(null);
              }}
            />

            <SignumTable registerTable={tableContext} />
          </div>
          {(editDia || addDia) && (
            <CompanyContactPerson
              companyUid={uid}
              contactPersonUid={selectedItem?.uid}
              editDia={editDia}
              addDia={addDia}
              setEditDia={setEditDia}
              setAddDia={setAddDia}
              refetch={tableContext.refetch}
            />
          )}

          {delDia === true && (
            <SignumDeleteDialog
              delDia={delDia}
              setDelDia={setDelDia}
              handleDeleteItem={handleDelete}
              // itemName={selectedItem?.title ?? ""}
              //loading={updateAnnouncementLoading}
            />
          )}
        </div>
      </div>
    </>
  );
};

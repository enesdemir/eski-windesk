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
import { columns } from "../company.column";
import { SiteDropdown } from "@/pages/Budget/components/SiteDropdown";
import { useCompaniesQuery } from "@/graphql/queries/site/company.queries.general.hooks";
import { CompanyForm } from "../forms/CompanyForm";
import { useUpdateCompaniesMutation } from "@/graphql/queries/site/updateCompany.queries.general.hooks";
import { CompanySearchPanel, CompanySearchFilters } from "./CompanySearchPanel";

export const CompanyTable = () => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [addDia, setAddDia] = useState<boolean>(false);
  const [editDia, setEditDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [site, setSite] = useState<any>(null);
  const { lazyParams, setLazyParams } = useLazyParams();

  const [searchFilters, setSearchFilters] = useState<CompanySearchFilters>({
    VKN_TCKN: "",
    commercialTitle: "",
    businessAddress: "",
    taxOffice: "",
    mersisNumber: "",
    chamberRegistrationNumber: "",
    tradeRegistryNumber: "",
    companyType: null,
    phone: "",
    email: "",
  });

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
        where: { uid: selectedItem?.uid ? selectedItem.uid : " " },
        update: { isDeleted: true },
      },
    })
      .then((res) => {
        setDelDia(false);
        tableContext.refetch();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Company is Deleted successfully"),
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
      data: data?.companies?.map((item: any) => ({
        VKN_TCKN: item?.VKN_TCKN,
        commercialTitle: item?.commercialTitle,
        businessAddress: item?.businessAddress,
        taxOffice: item?.taxOffice,
        mersisNumber: item?.mersisNumber,
        chamberRegistrationNumber: item?.chamberRegistrationNumber,
        tradeRegistryNumber: item?.tradeRegistryNumber,
        companyType: t(item?.companyType),
        companyTypeValue: item?.companyType,
        phone: item?.phone,
        email: item?.email,
        uid: item?.uid,
        documentName: item?.Document?.[0]?.name,
        documentUrl: item?.Document?.[0]?.url,
      })),
      totalCount: data?.companiesConnection?.totalCount,
    };
  };

  const tableContext = useTable({
    columns,
    dataMapper: companyMapper,
    query: useCompaniesQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
        },
        companiesConnectionWhere2: {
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

            <CompanySearchPanel
              filters={searchFilters}
              setFilters={setSearchFilters}
              setLazyParams={setLazyParams}
            />

            <SignumTable registerTable={tableContext} />
          </div>
          {(editDia || addDia) && (
            <CompanyForm
              selectedItem={selectedItem}
              addDia={addDia}
              setAddDia={setAddDia}
              editDia={editDia}
              setEditDia={setEditDia}
              refetchTable={tableContext.refetch}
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

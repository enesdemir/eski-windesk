import { useState } from "react";
import { useTranslation } from "react-i18next";
import { SignumDeleteDialog, SignumToolbar } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { columns } from "../announcementAndNews.column";
import { useAnnouncementsAndNewsQuery } from "@/graphql/queries/site/announcementsAndNews.queries.general.hooks";
import { AnnouncementAndNewsForm } from "../forms/AnnouncementAndNewsFrom";
import { SiteDropdown } from "@/pages/Budget/components/SiteDropdown";
import { useUpdateAnnouncementsMutation } from "@/graphql/mutations/site/updateAnnouncementsAndNews.mutation.general.hooks";

export const AnnouncementAndNewsTable = () => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [addDia, setAddDia] = useState<boolean>(false);
  const [editDia, setEditDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [site, setSite] = useState<any>(null);

  const { lazyParams, setLazyParams } = useLazyParams();
  const [updateAnnouncementsMutation, { data: updatedData, loading: updatedLoading, error: updatedError }] =
    useUpdateAnnouncementsMutation();
  const handleEdit = () => {
    setEditDia(true);
  };

  const handleFormSubmit = () => {
    tableContext.refetch();
  };

  const handleDelete = () => {
    console.log("Deleting announcement with uid:", selectedItem);
    updateAnnouncementsMutation({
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

  const announcementsAndNewsMapper = (data: any) => {
    return {
      data: data?.announcements?.map((item: any) => ({
        uid: item?.uid,
        link: item?.link,
        title: item?.title,
        content: item?.content,
        type: t(item?.type),
        typeValue: item?.type,
        documentName: item?.Document?.[0]?.name,
        documentUrl: item?.Document?.[0]?.url,
      })),
      totalCount: data?.announcementsConnection?.totalCount,
    };
  };

  const tableContext = useTable({
    columns,
    dataMapper: announcementsAndNewsMapper,
    query: useAnnouncementsAndNewsQuery,
    queryContext: {
      skip: !site,
      variables: {
        where: {
          isDeleted: false,
          Site_SOME: {
            uid: String(site?.uid),
          },
        },
        announcementsConnectionWhere2: {
          isDeleted: false,
          Site_SOME: {
            uid: String(site?.uid),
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
          <div className="card" id="ComponentCard">
            <SiteDropdown onChange={setSite} />
            {site && (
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
            )}
          </div>
          {(editDia || addDia) && (
            <AnnouncementAndNewsForm
              selectedItem={selectedItem}
              addDia={addDia}
              setAddDia={setAddDia}
              editDia={editDia}
              setEditDia={setEditDia}
              siteUid={String(site.uid)}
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

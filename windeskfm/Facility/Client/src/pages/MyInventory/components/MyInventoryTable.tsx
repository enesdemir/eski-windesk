import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useMyInventoryQuery } from "@graphql/queries/user/myInventories.queries.general.hooks";
import useToast from "@hooks/useToast";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { columns } from "../myInventory.column";
import { AnnouncementsQuery } from "@/graphql/types/announcement.generalTypes";
import { useAppSelector } from "@/app/hook";

export const MyInventoryTable = () => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<AnnouncementsQuery["announcements"][0]>({});
  const [editableId, setEditableId] = useState<number | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);
  const auth = useAppSelector((state) => state.auth);
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const { lazyParams, setLazyParams } = useLazyParams();

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: false,
      setSelectedItem: setSelectedItem,
      handleDelete: () => setDelDia(true),
    },
    isGeneralSearch: true,
  };

 const myInventoryMapper = (data: any) => {
    if (!data?.users?.[0]?.parentOfUsers?.[0]?.inventory?.[0]?.storedInMaterials?.length) {
      return { data: [], totalCount: 0 };
    }

    let myInventoryData = data?.users?.[0]?.parentOfUsers?.[0]?.inventory?.[0]?.storedInMaterials?.map(
      (material: any) => ({
        id: material.id,
        name: material.name,
        measurementUnit: material.measurementUnit,
        referenceId: material.referenceId,
        __typename: material.__typename,
        amount: material?.inventoriesStoredInConnection?.edges?.[0]?.amount,
      }),
    );

    let myInventory = {
      data: myInventoryData,
      totalCount: data?.users?.[0]?.parentOfUsers?.[0]?.inventory?.[0]?.storedInMaterialsConnection?.totalCount,
    };

    return myInventory;
  };

  const tableContext = useTable({
    columns,
    dataMapper: myInventoryMapper,
    query: useMyInventoryQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
          realm: auth.auth.realm,
        },
        parentOfUsersWhere2: {
          referenceId: auth.auth.id,
        },
      },
    },
    onOptions: (params: ILazyParams) => {
      return {
        options: {
          limit: params.rows,
          offset: params.first,
        },
      };
    },
    onGlobalFilter: (searchValue: string, searchField: string[]) => {
      const query = searchField.map((field) => {
        return { [`${field}_MATCHES`]: `(?i).*${escapeRegExp(searchValue)}.*` };
      });

      return {
        where: {
          OR: query,
        },
        announcementsConnectionWhere2: {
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
            <SignumTable registerTable={tableContext} />
          </div>

        </div>
      </div>
    </>
  );
};

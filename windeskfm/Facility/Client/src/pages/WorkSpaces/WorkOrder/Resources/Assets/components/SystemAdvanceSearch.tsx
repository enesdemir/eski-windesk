import React, { useState } from "react";

import { SignumAdvanceSearch } from "../../../../../../components/SignumComponents";
import useToast from "../../../../../../hooks/useToast";
import WorkspaceResourcesService from "../../../../../../services/workspaceResources";
import { Console } from "console";

interface Params {
  setData: React.Dispatch<React.SetStateAction<any>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setItemCounts?: any;
  setLoadingCount?: any;
  setIsSortable?: any;
  getItems?: () => void;
  sortable?: (count: number) => void;
  // handleGlobalSearch: (event: any) => Promise<void>;
  handleGlobalReset: () => void;
  setSearchKey: (searchKey: string) => void;
  children?: React.ReactNode;
  // relationalSearch?: React.ReactNode;
  lazyParams?: any;
  resourceOwnerId: string;
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

const relationalSearch = <div>Relational Search</div>;
const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const SystemAdvanceSearch = ({
  setData,
  setItemCounts,
  setLoadingCount,
  setIsSortable,
  getItems,
  sortable,
  handleGlobalReset,
  lazyParams,
  setSearchKey,
  children,
  resourceOwnerId,
  setLoading,
  visible = false,
  setVisible,
}: Params) => {
  const { toast } = useToast();
  const [globalFilterValue, setGlobalFilterValue] = useState("");

  const handleGlobalSearch = async (event: any) => {
    if (event.key === "Enter" || event.type === "click") {
      event.preventDefault();
      let _searchKey = await event.target.value;
      if (_searchKey !== "" || globalFilterValue !== "") {
        setSearchKey(globalFilterValue);
        // WorkspaceResourcesService.getSystemSearchCounts( _searchKey)
        //     .then((response) => {
        //         setItemCounts(response.data.totalCount);
        //         // sortable(response.data.totalCount ? response.data.totalCount :false);
        //         setLoadingCount(false);
        //     })
        setLoading(true);
        WorkspaceResourcesService.findSystems(
          {
            page: lazyParams.page + 1,
            limit: lazyParams.rows,
            orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
            orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
            searchString: `(?i).*${escapeRegExp(globalFilterValue)}.*`,
          },
          resourceOwnerId.toString(),
        )
          .then((response) => {
            setData(response.data?.nodeResources?.children);
            console.log("system search response", response?.data);
            console.log("search key", _searchKey);

            _searchKey = "";
            setLoading(false);
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: "Error",
              detail: err.response ? err.response.data.message : err.message,
              life: 2000,
            });
            setLoading(false);
          });
      } else if ((event.key === "Enter" || event.type === "click") && event.target.value === "") {
        //todo apply to other advance search components
        handleGlobalReset();
      }
    }
  };

  return (
    <div>
      <SignumAdvanceSearch
        handleGlobalSearch={handleGlobalSearch}
        handleGlobalReset={handleGlobalReset}
        globalFilterValue={globalFilterValue}
        setGlobalFilterValue={setGlobalFilterValue}
        visible={visible}
        setVisible={setVisible}
      />
    </div>
  );
};

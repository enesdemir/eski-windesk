import React, { useState } from "react";

import { SignumAdvanceSearch } from "../../../../../../components/SignumComponents";
import useToast from "../../../../../../hooks/useToast";
import WorkspaceResourcesService from "../../../../../../services/workspaceResources";

interface Params {
  setData: React.Dispatch<React.SetStateAction<any>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setItemCounts: React.Dispatch<React.SetStateAction<number>>;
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
  resourceOwnerId: string | "";
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

const relationalSearch = <div>Relational Search</div>;

export const TypeAdvanceSearch = ({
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
        WorkspaceResourcesService.getSystemSearchCounts({
          searchString: globalFilterValue,
        }).then((response) => {
          setItemCounts(response.data.totalCount);
          setLoadingCount(false);
        });
        setLoading(true);
        WorkspaceResourcesService.findTypes(
          {
            page: lazyParams.page + 1,
            limit: lazyParams.rows,
            orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
            orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
            searchString: globalFilterValue,
          },
          resourceOwnerId?.toString(),
        )
          .then((response) => {
            setData(response.data?.nodeResources?.children);
            console.log("type search response", response?.data);
            _searchKey = "";
            setGlobalFilterValue("");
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
      } else {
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

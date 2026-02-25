import React, { useState } from "react";

import { SignumAdvanceSearch } from "../../../components/SignumComponents";
import useToast from "../../../hooks/useToast";
import ResourceService from "../../../services/resources";

interface Params {
  setData: React.Dispatch<React.SetStateAction<any>>;
  setItemCounts?: any;
  setLoadingCount?: any;
  setIsSortable?: any;
  getItems?: () => void;
  sortable?: (count: number) => void;
  // handleGlobalSearch: (event: any) => Promise<void>;
  handleGlobalReset: () => void;
  children?: React.ReactNode;
  // relationalSearch?: React.ReactNode;
  lazyParams?: any;
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

const relationalSearch = <div>Relational Search</div>;

export function ResourceAdvanceSearch({
  setData,
  setItemCounts,
  setLoadingCount,
  setIsSortable,
  getItems,
  sortable,
  handleGlobalReset,
  lazyParams,
  children,
  visible = false,
  setVisible,
}: Params) {
  const { toast } = useToast();

  const [globalFilterValue, setGlobalFilterValue] = useState("");

  const handleGlobalSearch = async (event: any) => {
    if (event.key === "Enter" || event.type === "click") {
      event.preventDefault();
      let _searchKey = await event.target.value;
      if (_searchKey !== "" || globalFilterValue !== "") {
        // setSearchKey(_searchKey);
        ResourceService.getSearchResourceCounts({ searchString: globalFilterValue }).then((response) => {
          setItemCounts(response.data.totalCount);
          // sortable(response.data.totalCount ? response.data.totalCount :false);
          setLoadingCount(false);
        });
        ResourceService.findSearch({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
          searchString: globalFilterValue,
        })
          .then((response) => {
            setData(response.data.children);
            _searchKey = "";
            setGlobalFilterValue("");
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: "Error",
              detail: err.response ? err.response.data.message : err.message,
              life: 2000,
            });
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
        relationalSearch={relationalSearch}
        visible={visible}
        setVisible={setVisible}
        globalFilterValue={globalFilterValue}
        setGlobalFilterValue={setGlobalFilterValue}
      />
    </div>
  );
}

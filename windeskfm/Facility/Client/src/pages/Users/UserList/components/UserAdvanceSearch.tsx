import React, { useState } from "react";

import { SignumAdvanceSearch } from "../../../../components/SignumComponents";
import useToast from "../../../../hooks/useToast";
import UserService from "../../../../services/users";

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
  searchKey?: string;
  setSearchKey?: any;
  visible: boolean; //todo apply to other advance search components
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

const relationalSearch = <div>Relational Search div</div>;

export function UserAdvanceSearch({
  setData,
  setItemCounts,
  setLoadingCount,
  setIsSortable,
  getItems,
  sortable,
  handleGlobalReset,
  lazyParams,
  searchKey,
  setSearchKey,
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
      setSearchKey(globalFilterValue);

      setLoadingCount(true);
      setIsSortable(false);
      UserService.findSearchUsers({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
        searchColumn: "search",
        searchString: globalFilterValue,
      })
        .then((response) => {
          // setContactCounts(response.data.totalCount);
          console.log(response.data);

          setData(response.data.users);
          setItemCounts(response.data.totalCount);
          _searchKey = "";
          setGlobalFilterValue("");
          setLoadingCount(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
        });
    }
  };

  return (
    <div>
      <SignumAdvanceSearch
        handleGlobalSearch={handleGlobalSearch}
        handleGlobalReset={handleGlobalReset}
        relationalSearch={relationalSearch}
        isRelationalSearch={false}
        globalFilterValue={globalFilterValue}
        setGlobalFilterValue={setGlobalFilterValue}
        visible={visible}
        setVisible={setVisible}
      />
    </div>
  );
}

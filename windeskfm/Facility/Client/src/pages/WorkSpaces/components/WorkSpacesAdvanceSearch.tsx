import React, { useState } from "react";

import { SignumAdvanceSearch } from "../../../components/SignumComponents";
import useToast from "../../../hooks/useToast";
import WorkSpaceService from "../../../services/workspace";

interface Params {
  rootData: any;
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

export function WorkSpaceAdvanceSearch({
  rootData,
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
  const [globalFilterValue, setGlobalFilterValue] = useState("");

  const { toast } = useToast();

  const handleGlobalSearch = async (event: any) => {
    if (event.key === "Enter" || event.type === "click") {
      event.preventDefault();
      let _searchKey = await event.target.value;

      WorkSpaceService.findSearch({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: "name",
        label: rootData.label,
        identifier: rootData.identifier,
        label_target: ["WorkSpace"],
        searchString: globalFilterValue,
      })
        .then((response) => {
          setData(response.data.children);
          setItemCounts(response.data.totalCount);
          setLoadingCount(false);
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
}

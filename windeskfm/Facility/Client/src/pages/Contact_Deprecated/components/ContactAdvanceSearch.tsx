import React, { useState } from "react";

import { SignumAdvanceSearch } from "../../../components/SignumComponents";
import useToast from "../../../hooks/useToast";
import ContactService from "../../../services/contact";

interface Params {
  setData: React.Dispatch<React.SetStateAction<any>>;
  setContactCounts?: any;
  setLoadingCount?: any;
  setIsSortable?: any;
  getContact?: () => void;
  sortable?: (count: number) => void;
  handleGlobalReset: () => void;
  lazyParams?: any;
  setSearchKey?: any;
  setLoading?: any;
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

const relationalSearch = <div>Relational Search</div>;

export function ContactAdvanceSearch({
  setData,
  setContactCounts,
  setLoadingCount,
  setIsSortable,
  getContact,
  sortable,
  handleGlobalReset,
  lazyParams,
  setSearchKey,
  setLoading,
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
      ContactService.getSearchContactCounts({ searchString: globalFilterValue }).then((response) => {
        setContactCounts(response.data.totalCount);
        setLoadingCount(false);
      });

      setLoading(true);
      ContactService.findSearch({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
        searchString: globalFilterValue,
      })
        .then((response) => {
          // setContactCounts(response.data.totalCount);
          setData(response.data.children);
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
    }
  };

  return (
    <div id="ContactCountsSearchBox">
      <SignumAdvanceSearch
        handleGlobalSearch={handleGlobalSearch}
        handleGlobalReset={handleGlobalReset}
        relationalSearch={relationalSearch}
        globalFilterValue={globalFilterValue}
        setGlobalFilterValue={setGlobalFilterValue}
        visible={visible}
        setVisible={setVisible}
      />
    </div>
  );
}

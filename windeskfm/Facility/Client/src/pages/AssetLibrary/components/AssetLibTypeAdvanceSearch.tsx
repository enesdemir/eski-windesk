import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumAdvanceSearch } from "../../../components/SignumComponents";
import useToast from "../../../hooks/useToast";
import TypesService from "../../../services/types";

interface Params {
  categoryString?: any;
  setData: React.Dispatch<React.SetStateAction<any>>;
  setItemCounts?: any;
  setLoadingCount?: any;
  setIsSortable?: any;
  getItems?: () => void;
  sortable: (count: number) => void;
  // handleGlobalSearch: (event: any) => Promise<void>;
  handleGlobalReset: () => void;
  setSearchKey: (searchKey: string) => void;
  children?: React.ReactNode;
  // relationalSearch?: React.ReactNode;
  lazyParams?: any;
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
  setTypeCounts: any;
}

const relationalSearch = <div>Relational Search</div>;

export function AssetLibTypeAdvanceSearch({
  setData,
  setItemCounts,
  categoryString,
  setTypeCounts,
  setLoadingCount,
  setIsSortable,
  getItems,
  sortable,
  // handleGlobalReset,
  lazyParams,
  setSearchKey,
  children,
  visible = false,
  setVisible,
}: Params) {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [globalFilterValue, setGlobalFilterValue] = useState("");
  // const [isClear, setIsClear] = useState<boolean>(false); //will be added
  // const [loading, setLoading] = useState<boolean>(false);

  const handleGlobalSearch = async (event: any) => {
    if (event.key === "Enter" || event.type === "click") {
      event.preventDefault();
      let _searchKey = await event.target.value;
      if (_searchKey !== "" || globalFilterValue !== "") {
        setSearchKey(globalFilterValue);
        TypesService.getSearchTypeCounts({ searchString: globalFilterValue }).then((response) => {
          setItemCounts(response.data.totalCount);
          // sortable(response.data.totalCount ? response.data.totalCount :false);
          setLoadingCount(false);
        });
        TypesService.findSearch({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
          searchString: globalFilterValue,
          superSet: categoryString,
        })
          .then((response) => {
            setData(response.data.children);
            _searchKey = "";
            setGlobalFilterValue("");
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
          });
      } else {
        handleGlobalReset();
      }
    }
  };

  const handleGlobalReset = async () => {
    // if (dtRef.current !== null) {
    //   dtRef.current.reset();
    // }

    setSearchKey("");
    // setIsClear(true);
    setLoadingCount(true);
    setIsSortable(false);
    TypesService.getTypeCounts().then((response) => {
      setTypeCounts(response.data.totalCount);
      sortable(response.data.totalCount);
      setLoadingCount(false);
      // setSelectedColumn(""); //todo ???
    });
    // setLoading(true);
    TypesService.findAll({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : [],
      superSet: categoryString,
    })
      .then((response) => {
        setData(response.data.children);
        // setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        // setLoading(false);
      });
  };

  return (
    <div>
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

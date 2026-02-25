import Fuse from "fuse.js";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../hooks/useToast";
import Services from "../../../services";
import DmnObjectNode from "../entities/dmn.object";

const useDmnPage = () => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const defaultLazyParams = {
    first: 0,
    rows: 10,
    page: 0,
    orderBy: "ASC",
    orderByColumn: ["name"],
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  };
  const [lazyParams, setLazyParams] = useState(defaultLazyParams);
  const [loading, setLoading] = useState(false);
  const [loadingCount, setLoadingCount] = useState(false);
  const [addDia, setAddDia] = useState(false);
  const [editDia, setEditDia] = useState(false);
  const [delDia, setDelDia] = useState(false);
  const [delAllDia, setDelAllDia] = useState(false);
  const [isSortable, setIsSortable] = useState<boolean>(true);
  const [searchText, setSearchText] = useState<string>("");
  const [searchCounts, setSearchCounts] = useState<number>(0);
  const [selectedNodes, setSelectedNodes] = useState<DmnObjectNode[]>([]);

  const [selectedDmnNode, setSelectedDmnNode] = useState<DmnObjectNode>();
  const [dmnListData, setDmnListData] = useState<DmnObjectNode[]>([]);
  const [dmnListCount, setDmnListCount] = useState(0);

  const handleAdd = () => setAddDia(true);

  const handleEdit = (rowData: any) => {
    setEditDia(true);
    setSelectedDmnNode(rowData);
  };

  const handleDelete = (rowData: any) => {
    setSelectedDmnNode(rowData);
    setDelDia(true);
  };

  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };

  const countTemplate = () => {
    const counts = t("Showing {first} to {last} of {totalRecords} records");
    return loadingCount === true ? "Loading..." : counts;
  };

  const getDmnList = async () => {
    setLoading(true);
    Services.Dmn.findAllWithPagination({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
    })
      .then((res) => {
        setDmnListData(res.data.dmnList);
        setDmnListCount(res.data.totalCount);
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("DMN List Cannot Be Loaded"),
          life: 2000,
        });
        setLoading(false);
      });
  };

  const createDmn = async (data: any) => {
    setLoading(true);
    Services.Dmn.create(data)
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("DMN Added"),
          life: 2000,
        });
        getDmnList();
        setLoading(false);
        setAddDia(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("DMN Cannot Be Added"),
          life: 2000,
        });
        setLoading(false);
      });
  };

  const handleReset = () => {
    setLoading(true);
    setLazyParams(defaultLazyParams);
    getDmnList();
    setLoading(false);
  };

  const handleFindInPageSearch = async (event: any) => {
    const options = {
      keys: ["name", "dmnId"],
      threshold: 0.1,
      location: 0,
      distance: 100,
    };
    const fuse = new Fuse(dmnListData, options);

    if (event.key === "Enter") {
      console.log(event.key);
      console.log(event.target.value);
      setLoading(true);
      event.preventDefault();
      let _searchText = await event.target.value;
      console.log(fuse.search(_searchText));
      if (_searchText !== "") {
        setSearchText(_searchText);
        // console.log(fuse.search(_searchKey));

        let results = fuse.search(_searchText);
        setSearchCounts(results.length);
        let _data = results.map((result: any) => result.item);
        // setData(_data);
        setDmnListData(_data);
      }
      setLoading(false);
    }
  };

  const deleteDmnNode = async () => {
    setLoading(true);
    Services.Dmn.remove(selectedDmnNode?.id.toString() || "")
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("DMN Deleted"),
          life: 2000,
        });
        getDmnList();
        setLoading(false);
        setDelDia(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("DMN Cannot Be Deleted"),
          life: 2000,
        });
        setLoading(false);
      });
  };

  const handleDeleteAll = () => {
    setDelAllDia(true);
  };

  const handleDeleteMultipleItems = async () => {
    setLoading(true);
    await Promise.all(
      selectedNodes.map(async (node) => {
        await Services.Dmn.remove(node.id.toString() || "").catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("DMN Cannot Be Deleted"),
            life: 2000,
          });
        });
      }),
    );

    setSelectedNodes([]);
    setDelAllDia(false);
    getDmnList();
  };

  const saveDmn = async (xml: any, resolveCallback = () => {}, rejectCallback = () => {}) => {
    setLoading(true);
    Services.Dmn.update(selectedDmnNode?.id.toString() || "", { dmnValue: xml })
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("DMN Updated"),
          life: 2000,
        });
        getDmnList();
        setLoading(false);
        setEditDia(false);
        resolveCallback();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("DMN Cannot Be Updated"),
          life: 2000,
        });
        setLoading(false);
        rejectCallback();
      });
  };

  useEffect(() => {
    getDmnList();
  }, [lazyParams]);

  return {
    lazyParams,
    t,
    handleAdd,
    addDia,
    setAddDia,
    dmnListData,
    editDia,
    setEditDia,
    delDia,
    setDelDia,
    selectedDmnNode,
    handleEdit,
    handleDelete,
    loading,
    onPage,
    onSort,
    dmnListCount,
    countTemplate,
    isSortable,
    createDmn,
    handleReset,
    handleFindInPageSearch,
    deleteDmnNode,
    saveDmn,
    selectedNodes,
    setSelectedNodes,
    handleDeleteAll,
    delAllDia,
    setDelAllDia,
    handleDeleteMultipleItems,
    getDmnList
  };
};

export default useDmnPage;

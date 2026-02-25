import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumAdvanceSearch } from "../../../components/SignumComponents";
import useToast from "../../../hooks/useToast";
import SystemComponentService from "../../../services/systemComponent";

interface Params {
  systemId: any;
  setLoadingCount: any;
  setSortable: any;
  isSortable: (count: number) => void;
  setComponents: any;
  selectedSystemData: any;
  searchKey: any;
  setSearchKey: any;
  getComponentsBySystem: () => void;
  visible: boolean;
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

const ComponentAdvanceSearch = ({
  systemId,
  setLoadingCount,
  setSortable,
  isSortable,
  setComponents,
  selectedSystemData,
  searchKey,
  setSearchKey,
  getComponentsBySystem,
  visible = false,
  setVisible,
}: Params) => {
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null || undefined,
    sortOrder: null,
    filters: {},
  });
  const { toast } = useToast();
  const [globalFilterValue, setGlobalFilterValue] = useState("");
  //const [searchKey, setSearchKey] = useState("");
  const [countComponents, setCountComponents] = useState(0);
  const { t } = useTranslation(["common"]);

  // General Search

  const handleKeyDown = async (event: any) => {
    if (systemId) {
      if (event.key === "Enter" || event.type === "click") {
        event.preventDefault();
        let _searchKey = await event.target.value;
        if (_searchKey !== "" || globalFilterValue !== "") {
          setSearchKey(globalFilterValue);

          setLoadingCount(true);
          setSortable(false);
          SystemComponentService.findWithSearchStringTotalCount(systemId, { searchString: globalFilterValue }).then(
            (response) => {
              setCountComponents(response.data.totalCount);
              isSortable(response.data.totalCount);
              setLoadingCount(false);
            },
          );

          SystemComponentService.findWithSearchString(systemId, {
            page: lazyParams.page + 1,
            limit: lazyParams.rows,
            orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
            orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
            searchString: globalFilterValue,
          })
            .then((response) => {
              setComponents(response.data.children);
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
          onFilterClear();
        }
      }
    }
  };

  // const onGlobalFilterChange = async (e: any) => {
  //     const value = e.target.value;

  //     setGlobalFilterValue(value);

  //     if (e.target.value === "") {
  //         onFilterClear();
  //         setSearchKey("");
  //     }
  //     ;
  // }

  const onFilterClear = async () => {
    if (systemId) {
      //     if (dtRef.current !== null) {
      //         dtRef.current.reset();
      //     }

      setGlobalFilterValue("");
      setSearchKey("");

      setLoadingCount(true);
      setSortable(false);
      SystemComponentService.findOneTotalCountByKey(selectedSystemData).then((response) => {
        setCountComponents(response.data.totalCount);
        isSortable(response.data.totalCount);
        setLoadingCount(false);
        setLazyParams({
          first: 0,
          rows: 10,
          page: 0,
          sortField: null || undefined,
          sortOrder: null,
          filters: {},
        });

        //setSelectedColumn("");
      });
      SystemComponentService.findComponentsIncludedBySystem(selectedSystemData, {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
      })
        .then((res) => {
          setComponents(res.data.properties);
        })

        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    }
  };

  return (
    // <div className="grid crud-demo">
    //     <div className="col-12">

    //         <Fieldset className="mb-4" legend={t("Advanced Search")} toggleable collapsed={true}>

    //             <TabView>
    //                 <TabPanel header={t("General Search")}>
    //                     <div className="flex">
    //                         <div className="m-2">
    //           <span className="p-input-icon-left">
    //             <i className="pi pi-search"/>
    //             <InputText value={globalFilterValue} onKeyDown={handleKeyDown} onChange={onGlobalFilterChange}
    //                        placeholder={t("Search")}/>
    //           </span>
    //                         </div>
    //                         <div className="m-2">
    //                             <Button type="button" icon="pi pi-filter-slash" label={t("Clear")} className="p-button-outlined" onClick={onFilterClear} />
    //                         </div>
    //                     </div>
    //                 </TabPanel>
    //             </TabView>
    //         </Fieldset>
    //     </div>
    // </div>

    <div id="SearchComponentsBox">
      <SignumAdvanceSearch
        handleGlobalSearch={handleKeyDown}
        handleGlobalReset={onFilterClear}
        globalFilterValue={globalFilterValue}
        setGlobalFilterValue={setGlobalFilterValue}
        visible={visible}
        setVisible={setVisible}
      />
    </div>
  );
};

export default ComponentAdvanceSearch;

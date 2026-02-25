import React, { useState } from "react";

import { SignumAdvanceSearch } from "../../../../../../../components/SignumComponents";
import useToast from "../../../../../../../hooks/useToast";
import TypesService from "../../../../../../../services/types";

interface Params {
    setData: React.Dispatch<React.SetStateAction<any>>;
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
    visible: boolean;
    setVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

const relationalSearch = <div>Relational Search</div>;

export function TypeAdvanceSearch({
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
                visible={visible}
                setVisible={setVisible}
                globalFilterValue={globalFilterValue}
                setGlobalFilterValue={setGlobalFilterValue}
            />
        </div>
    );
}

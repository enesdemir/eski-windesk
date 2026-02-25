import React, { useEffect, useRef, useState } from "react";
import { Button } from "primereact/button";
import { Column } from "primereact/column";

import { FilterMatchMode } from 'primereact/api';
import { useTranslation } from "react-i18next";
import Fuse from "fuse.js";
import { SignumDataTable, SignumColumn } from "../../../components/SignumComponents/SignumDataTable";


interface Node {
    id: string;
    purGroup: string;
    itemCat: string;
    material: string;
    quantity: string;
    preqPrice: string;
    currency: string;
    shortText: string;
    componentName: string;

    className: string,
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    realm: string;
    children: Node[];
}

// interface PurchasingNode {
//     id?: string;
//     topic: string;
//     orderType: string;
//     requesting: string;
//     requesterName: string;
//     orderTime: string;
//     description: string;
//     status?: string;
//     documentNo: string;
//     className?: string,
//     canDelete?: boolean;
//     isActive?: boolean;
//     isDeleted?: boolean;
//     key?: string;
// }
interface IColumn {
    field: string;
    header: string;
}

interface Params {

    children?: any;
    selectedMaterial: any;
    setSelectedMaterial: React.Dispatch<React.SetStateAction<any>>;
    allMaterialsList: any;
    setAllMaterialsList: React.Dispatch<React.SetStateAction<any>>;
    loading: boolean;
    setLoading: React.Dispatch<React.SetStateAction<boolean>>;
    unselectedMaterial?: any;
    setUnselectedMaterial?: any;
    selectedQueryType: string;
    selectedQueryMaterial: string;
    materialStatus: string;
    submitMaterialsData: any;
}

export const MaterialAddTable = React.forwardRef((
    { children,
        selectedMaterial,
        setSelectedMaterial,
        allMaterialsList,
        setAllMaterialsList,
        loading,
        setLoading,
        unselectedMaterial,
        setUnselectedMaterial,
        selectedQueryType,
        selectedQueryMaterial,
        materialStatus,
        submitMaterialsData
    }: Params,
    ref: React.Ref<any>,
) => {
    const [lazyParams, setLazyParams] = useState({
        first: 0,
        rows: 10,
        page: 0,
        sortField: null || undefined,
        sortOrder: 1,
        filters: {
        }
    });

    // let emptyMaterial = {
    //     id: "",
    //     purGroup: "",
    //     itemCat: "",
    //     material: "",
    //     quantity: "",
    //     preqPrice: "",
    //     currency: "",
    //     shortText: "",
    //     componentName: "",
    // };
    const columns: any = [
        // { field: 'features', header: 'Features' },
    ];

    const { t } = useTranslation(["common"]);
    const [materialsData, setMaterialsData] = useState<Node[]>([]);
    // const [isUpdate, setIsUpdate] = useState<boolean>(false);
    // const [editDia, setEditDia] = useState<boolean>(false);
    const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
    // const [selectedNodeId, setSelectedNodeId] = useState<any>("");
    // const [material, setMaterial] = useState(emptyMaterial);
    // const [delDia, setDelDia] = useState<boolean>(false);
    const [materialCounts, setMaterialCounts] = useState(0);
    const [isSortable, setIsSortable] = useState<boolean>(true);
    const [searchKey, setSearchKey] = useState("");
    // const [loading, setLoading] = useState<boolean>(false);
    const dtRef = useRef<any>(null);
    const [isClear, setIsClear] = useState<boolean>(false); //will be added
    const [selectedColumn, setSelectedColumn] = useState<string>(""); //will be added
    const [selectedData, setSelectedData] = useState(null);
    const [loadingCount, setLoadingCount] = useState<boolean>(false); //will be added
    const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
    const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
    const [columnSearchKey, setColumnSearchKey] = useState<string>("");
    const [searchType, setSearchType] = useState<string>("");


    const matchModes = [
        { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
        { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
        { label: t("Contains"), value: FilterMatchMode.CONTAINS }
    ];

    useEffect(() => {
        // getMaterials();
        setSelectedData(null);
    }, [lazyParams]);


    useEffect(() => {
        setSelectedColumns([]);
    }, []);


    useEffect(() => {
        // if (Object.keys(unselectedMaterial).length !== 0) {
        //     setAllMaterialsList((prev: any) => {
        //         return [...prev, unselectedMaterial]
        //     })
        // }

    }, [unselectedMaterial])



    // const sortable = (count: number) => {
    //     if (count > 10000) {
    //         setIsSortable(false);
    //     } else {
    //         setIsSortable(true);
    //     }
    // };

    // const getMaterials = () => {
    //     if (searchKey === "" && selectedColumn === "") {

    //         if (!isClear) {
    //             setLoading(true)
    //         }

    //         //todo add the service

    //     } else if (searchKey === "" && selectedColumn != "") {
    //         setLoadingCount(true);
    //         setIsSortable(false);
    //         setLoading(true);

    //         //todo add the service
    //     } else {
    //         setLoadingCount(true);
    //         setIsSortable(false);
    //         setLoading(true);

    //         //todo add the service
    //     }
    // };



    // const handleEdit = (rowData: any) => {
    //     setIsUpdate(true);
    //     setEditDia(true);
    //     setSelectedNodeKey(rowData.key);
    //     setSelectedNodeId(rowData.id);
    // }

    // const handleDelete = (rowData: any) => {
    //     setMaterial(rowData);
    //     setDelDia(true)
    // }

    const handleFindInPageSearch = async (event: any) => {
        const options = {
            keys: [
                "name",
                "modelNo",
                "modelReference",
                "createdAt",
                "className",

            ],
            threshold: 0.1,
            location: 0,
            distance: 100,
        };
        const fuse = new Fuse(materialsData, options);

        if (event.key === "Enter") {
            event.preventDefault()
            let _searchKey = await event.target.value;
            if (_searchKey !== "") {

                setSearchKey(_searchKey);

                let results = fuse.search(_searchKey);
                setMaterialCounts(results.length);
                let _data = results.map((result: any) => result.item);
                // setData(_data);
                setMaterialsData(_data);
            }else{
                handleReset();
            }

        }
    }

    const handleReset = async () => {
        if (dtRef.current !== null) {
            dtRef.current.reset();
        }

        setIsClear(true);
        setSearchKey("");

        setLoadingCount(true);
        setIsSortable(false);
        //todo add the service
    };

    const onPage = (event: any) => {
        setLazyParams(event);
    };

    const onSort = (event: any) => {
        setLazyParams((prev) => {
            return ({ ...prev, ...event })
        });
    };

    // const onSelectionChange = (e: any) => {
    //     setSelectedData(e.value);
    // }

    const countTemplate = () => {
        const materialsCountInfo = t("{totalRecords} kayıttan {first} ile {last} arasında gösteriliyor");
        return loadingCount === true ?
            t("Loading...") : materialsCountInfo
    }

    // const onColumnToggle = (event: any) => {
    //     let selectedColumns = event.value;
    //     let orderedSelectedColumns = columns.filter((col: any) => selectedColumns.some((sCol: { field: string; }) => sCol.field === col.field));
    //     setSelectedColumns(orderedSelectedColumns);
    // };

    const onFilterApplyClick = (e: any) => {
        let _searchKey = e.constraints.constraints[0].value;

        let searchType = e.constraints.constraints[0].matchMode.toUpperCase();
        if (searchType === "STARTSWITH") {
            searchType = "STARTS WITH";
        }

        if (searchType === "ENDSWITH") {
            searchType = "ENDS WITH";
        }

        setColumnSearchKey(_searchKey);
        setSelectedColumn(e.field);
        setSearchType(searchType);

        setLoadingCount(true);
        setIsSortable(false);
        //todo add the service
    }

    const filterApplyTemplate = (options: any) => {
        return (
            <Button
                type="button"
                icon="pi pi-check"
                label={t("Apply")}
                onClick={options.filterApplyCallback}
                className="p-button-sm"
            />
        );
    };

    const filterClearTemplate = (options: any) => {
        return (
            <Button
                type="button"
                icon="pi pi-times"
                label={t("Clear")}
                onClick={() => options.filterClearCallback()}
                className="p-button-text"
            />
        );
    };

    const columnComponents = selectedColumns?.map((col: any, key: any) => {
        col.field = col.field.toString();

        return (

            <Column
                key={col.field}
                field={col?.field || ""}
                header={col.header}
                filter
                filterField={col?.field}
                sortable={isSortable}
                filterMatchModeOptions={matchModes}
                onFilterApplyClick={onFilterApplyClick}
                onFilterClear={handleReset}
                showFilterOperator={false}
                filterPlaceholder={t("Search")}
                filterClear={filterClearTemplate}
                filterApply={filterApplyTemplate}
                showAddButton={false}

            />
        );
    })

    const handleAddToTable = (rowData: any) => {
        setSelectedMaterial({
            ...rowData,
            type: selectedQueryType,
            materialId: selectedQueryMaterial,
            status: "Oluşturuldu"
        });
        // setAllMaterialsList((prev: any) => {
        //     let newMaterialList = prev.filter((function (material: any) {
        //         return (material.Matnr + material.Lgort !== rowData.Matnr + rowData.Lgort)//remove material which is added to "Selected Materials" data table
        //     }))

        //     return newMaterialList


        // })


    }


    const actionColumnTemplate = (rowData: any) => {
        let newMaterialList = submitMaterialsData.filter((function (material: any) {
            return (material.Matnr === rowData.Matnr && material.Lgort === rowData.Lgort)//remove material which is added to "Selected Materials" data table
        }))
        
        return (
            <React.Fragment>
                
                <Button
                    disabled={newMaterialList.length === 1}
                    icon="pi pi-plus"
                    className="p-button-rounded p-button-success mr-2"
                    onClick={() => {
                        handleAddToTable(rowData)
                        console.log("rowData", rowData)
                    }}
                    title={t("Add")}
                    
                />
                {/* {props.handleRemove ? <Button disabled={props.isHandlehandleRemoveActive ? false : true}
                    icon="pi pi-minus" style={{ backgroundColor: "red", color: "white" }} className="p-button-rounded p-button-warning mr-2" onClick={() => { props.handleRemove ? props.handleRemove(rowData) : console.log("add handleRemove") }} title={t("Save")} /> : null} */}

            </React.Fragment>
        );
    }

    return (
        <div className="grid crud-demo">
            <div className="col-12">
              
                <div >

                    <SignumDataTable
                        tableHeader={t("All Materials")}
                         value={allMaterialsList.length > 0 ? allMaterialsList : []}
                        // value={[{
                        //     id: 1,
                        //     Matnr: "Matnr",

                        // },
                        //     {
                                
                        //         id: 2,
                        //         Matnr: "Matnr2",
                        //     }]}

                        rows={lazyParams.rows}
                        // handleEdit={handleEdit}
                        handleFindInPageSearch={handleFindInPageSearch}
                        handleReset={handleReset}
                        loading={loading}
                        onPage={onPage}
                        onSort={onSort}
                        first={lazyParams.first}
                        totalRecords={materialCounts}
                        sortField={lazyParams.sortField}
                        sortOrder={lazyParams.sortOrder}
                        selection={selectedData}
                        onSelectionChange={(e: any) => {
                            setSelectedData(e.value);
                            setSelectedNodeKey(e.value.map((item: any) => item.key));
                            // if (!isToolbarActive) {
                            //     setSelectedTypes(e.value.map((item: any) => item.key));
                            // }
                        }}
                        currentPageReportTemplate={countTemplate()}
                        // onColumnToggle={onColumnToggle}
                        selectedColumns={selectedColumns}
                        handleColumnSelect={() => setColumnShowDia(true)}
                        ref={dtRef}
                        filterMatchModeOptions={matchModes}
                        onFilterApplyClick={onFilterApplyClick}
                        onFilterClear={handleReset}
                        sortable={isSortable}
                        rowsPerPageOptions={[10, 25, 50]}
                        isMoreColumnShow={false}
                        emptyMessage={t("Material not found")}
                        // handleAddToTable={handleAddToTable}
                        // isHandleAddToTableActive={materialStatus !== "New" ? false : true}
                        isHandlehandleRemoveActive={materialStatus !== "New" ? false : true}
                        isActionBodyTemplatePassive
                        isSelectionBoxPassive={true}


                    >

                        {SignumColumn("Matnr", t("Type Code"), "Matnr", { filterMatchModeOptions: matchModes, onFilterApplyClick, onFilterClear: handleReset, sortable: false, isFilter: false })}
                        {SignumColumn("Labst", t("Stock"), "Labst", { filterMatchModeOptions: matchModes, onFilterApplyClick, onFilterClear: handleReset, sortable: false, isFilter: false })}
                        {/* {SignumColumn("Werks", t("Werks"), "Werks", { filterMatchModeOptions: matchModes, onFilterApplyClick, onFilterClear: handleReset, sortable: false, isFilter: false })} */}
                        {SignumColumn("Lgort", t("Storage"), "Lgort", { filterMatchModeOptions: matchModes, onFilterApplyClick, onFilterClear: handleReset, sortable: false, isFilter: false })}
                        {SignumColumn("Charg", t("Partial No/Description"), "Charg", { filterMatchModeOptions: matchModes, onFilterApplyClick, onFilterClear: handleReset, sortable: false, isFilter: false })}

                        {SignumColumn(
                            "add",
                            "",
                            "add",
                            {
                                filterMatchModeOptions: () => console.log("filterMathcModeOptions"),
                                onFilterApplyClick: () => console.log("onFilterApplyClick"),
                                onFilterClear: () => console.log("onFilterClear"),
                                sortable: false,
                                isFilter: false,
                                body: actionColumnTemplate,
                                bodyStyle: { textAlign: "center", overflow: "visible" },
                                style: { width: '3rem' }
                            })
                        }

                        {columnComponents}

                        {children}

                        {columnComponents}

                    </SignumDataTable>



                </div>

            </div>


        </div>
    )
})


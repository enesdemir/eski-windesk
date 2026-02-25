import React, { useEffect, useRef, useState } from "react";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { Toolbar } from 'primereact/toolbar';
import { FilterMatchMode } from 'primereact/api';
import { useTranslation } from "react-i18next";
import Fuse from "fuse.js";

import useToast from "../../../hooks/useToast";
import { SignumDataTable, SignumColumn } from "../../../components/SignumComponents/SignumDataTable";
import { SignumDeleteDialog } from "../../../components/SignumComponents";
import BlockService from "../../../services/block";
import { InputText } from 'primereact/inputtext';

// interface Node {
//     Charg: "";
//     Labst: 0;
//     Lgort: "";
//     Matnr: "";
//     Werks: "";
//     Quantity: 1;

//     className: string,
//     canDelete: boolean;
//     isActive: boolean;
//     isDeleted: boolean;
//     key: string;
//     realm: string;
//     children: Node[];
// }


interface IColumn {
    field: string;
    header: string;
}

interface Params {
    selectedMaterial: any;
    unselectedMaterial?: any;
    setUnselectedMaterial?: any;
    headerId: any;
    materialStatus: string;
    setMaterialStatus: React.Dispatch<React.SetStateAction<any>>;
    materialsData: any;
    setMaterialsData: React.Dispatch<React.SetStateAction<any>>;
    getRequestMaterials: any;
    getMaterials: any;

}

export const MaterialSubmitTable = React.forwardRef((
    {
        selectedMaterial,
        unselectedMaterial,
        setUnselectedMaterial,
        headerId,
        materialStatus,
        setMaterialStatus,
        materialsData,
        setMaterialsData,
        getRequestMaterials,
        getMaterials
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

    let emptyMaterial = {
        id: "",
        purGroup: "",
        itemCat: "",
        material: "",
        quantity: "",
        preqPrice: "",
        currency: "",
        shortText: "",
        componentName: "",
    };
    const columns: any = [
        // { field: 'features', header: 'Features' },
    ];

    const { t } = useTranslation(["common"]);
    const { toast } = useToast()
    // const [materialsData, setMaterialsData] = useState<Node[]>([]);
    const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
    const [material, setMaterial] = useState(emptyMaterial);
    const [materialCounts, setMaterialCounts] = useState(0);
    const [isSortable, setIsSortable] = useState<boolean>(true);
    const [searchKey, setSearchKey] = useState("");
    const [pageloading, setPageLoading] = useState<boolean>(false);
    const dtRef = useRef<any>(null);
    const [isClear, setIsClear] = useState<boolean>(false); //will be added
    const [selectedData, setSelectedData] = useState(null);
    const [loadingCount, setLoadingCount] = useState<boolean>(false); //will be added
    const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
    const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
    // const [columnSearchKey, setColumnSearchKey] = useState<string>("");
    const [searchType, setSearchType] = useState<string>("");
    const [cancelDia, setCancelDia] = useState<boolean>(false);

    const matchModes = [
        { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
        { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
        { label: t("Contains"), value: FilterMatchMode.CONTAINS }
    ];


    useEffect(() => {
        setSelectedColumns([]);
    }, []);



    useEffect(() => {
        // let isMaterialAlreadyAdded = materialsData.some((material: any) => selectedMaterial.Labst === material.Labst); //this check is commented because of after a material added, it's add button get disabled
        // if (!isMaterialAlreadyAdded) {
        setMaterialsData((prev: any) => [...prev, selectedMaterial])
        // } else {
        //     setMaterialsData(materialsData)
        //     toast?.current?.show({
        //         severity: "info",
        //         summary: "Info",
        //         detail: t("This material is already added"),
        //         life: 3000,
        //     });
        // }
    }, [selectedMaterial])





    // const sortable = (count: number) => {
    //     if (count > 10000) {
    //         setIsSortable(false);
    //     } else {
    //         setIsSortable(true);
    //     }
    // };

    const handleFindInPageSearch = async (event: any) => {
        const options = {
            keys: [
                //todo add options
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
            } else {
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
        //todo add service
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
        const typesString = t("{totalRecords} kayıttan {first} ile {last} arasında gösteriliyor");
        return loadingCount === true ?
            t("Loading...") : typesString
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

        // setColumnSearchKey(_searchKey);
        setSearchType(searchType);

        setLoadingCount(true);
        setIsSortable(false);
        //todo add service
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

    const handleRequest = () => {
        setPageLoading(true);
        handleSave(() => {
            BlockService.sendToSAP(headerId)
                .then((res) => {
                    toast?.current?.show({
                        severity: "success",
                        summary: t("Successful"),
                        detail: t("Send to SAP Successfully"),
                        life: 3000,
                    });
                    getMaterials()
                    setMaterialStatus(res.data?.properties?.status);
                    getRequestMaterials(headerId);
                    setPageLoading(false);

                })
                .catch((err) => {
                    toast?.current?.show({
                        severity: "error",
                        summary: t("Error"),
                        detail: err.response ? err.response.data.message : err.message,
                        life: 3000,
                    });
                    setPageLoading(false);
                })
        })

    }

    // const getSavedMaterialsData = () => {
    //     BlockService.getSavedMaterials(headerId,
    //         {
    //             page: lazyParams.page + 1,
    //             limit: lazyParams.rows,
    //             orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
    //             orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : (addDia ? ["createdAt"] : ["name"]),
    //         }
    //     )
    //         .then((res) => {
    //             console.log("res", res)

    //         })
    //         .catch((err) => {
    //             console.log("err", err)
    //         })

    // }



    const handleSave = (sendToSap = () => { }) => {

        let newMaterialsData = {
            createMaterialArr: materialsData.map((material: any,) => {
                return ({
                    quantity: +material.Quantity || 1,
                    type: material.type.toLowerCase(),
                    materialId: material.materialId.toString(),
                    type_code: material.Matnr,
                    storage: material.Lgort,
                    stock: material.Labst,
                    id: material.id,
                    description: material.Charg,
                    // return: ""

                })
            })
        }

        BlockService.postMaterialProcess(headerId, newMaterialsData)
            .then((res: any) => {
                toast?.current?.show({
                    severity: "success",
                    summary: t("Successful"),
                    detail: t("Material Process Saved"),
                    life: 3000,
                });

                // getSavedMaterialsData();


                sendToSap();
            })
            .catch((err: any) => {
                toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err.response ? err.response.data.message : err.message,
                    life: 3000,
                });
            })



    }
    const rightToolbarContents = (
        <>
            <Button
                className="p-button-primary mr-4"
                label={t("Save")}
                autoFocus
                onClick={() => handleSave()}
                disabled={materialStatus !== "New" ? true : false}
            />

            <Button
                className="p-button-primary"
                label={t("Send to SAP")}
                autoFocus
                onClick={handleRequest}
                disabled={materialStatus !== "New" ? pageloading : false}
            />
        </>
    );

    const handleRemove = (rowData: any) => {
        setUnselectedMaterial(rowData);
        setMaterialsData((prev: any) => {
            let newMaterialList = prev.filter((function (material: any) {
                return (material.Matnr + material.Lgort !== rowData.Matnr + rowData.Lgort)//remove material which is added to "Selected Materials" data table
            }))
            return newMaterialList
        })
    }

    const handleCancel = (rowData: any) => { //TODO will be checked
        setMaterial(rowData);
        setCancelDia(true);
    };

    const quantityTemplate = (rowData: any) => {
        return (
            <InputText
                type="number"
                min={0}
                autoComplete="off"
                disabled={materialStatus !== "New" ? true : false}

                style={{ width: "100%" }}
                defaultValue={1}
                value={rowData?.Quantity || 1}
                onChange={(e) => setMaterialsData((prev: any) => {
                    let newMaterialList = prev.map((material: any) => {
                        if (material.Matnr + material.Lgort === rowData.Matnr + rowData.Lgort) {
                            material.Quantity = e.target.value
                        }
                        return material
                    })
                    return newMaterialList
                })}
            />
        )
    }

    const actionColumnTemplate = (rowData: any) => {
        return (
            <React.Fragment>

                <Button
                    disabled={materialStatus !== "New" ? true : false}
                    icon="pi pi-minus"
                    style={{ backgroundColor: "red", color: "white" }}
                    className="p-button-rounded p-button-warning mr-2"
                    onClick={materialStatus === "New" ? () => { handleRemove(rowData) } : () => console.log("sfdsdf")}
                    title={t("Remove")} />

            </React.Fragment>
        );
    }

    const cancelMaterial = () => {
        if (headerId) {
            BlockService.cancelMaterial(headerId, {
                deleteBlockRequestArr: [{ id: material.id.toString() }],
            })
                .then((res) => {
                    toast?.current?.show({
                        severity: "success",
                        summary: t("Successful"),
                        detail: res.data.message ? res.data.message : "",
                        life: 3000,
                    });
                    setCancelDia(false);
                    setMaterial(emptyMaterial);
                    getRequestMaterials(headerId);
                })
                .catch((err) => {
                    toast?.current?.show({
                        severity: "error",
                        summary: t("Error"),
                        detail: err.response ? err.response.data.message : err.message,
                        life: 3000,
                    });
                    setCancelDia(false);
                    setMaterial(emptyMaterial);
                });
        }
    };



    return (
        <div className="grid crud-demo">
            <div className="col-12">

                <div >

                    <SignumDataTable
                        tableHeader={t("Selected Materials")}
                        value={materialsData}
                        rows={lazyParams.rows}
                        handleFindInPageSearch={handleFindInPageSearch}
                        handleReset={handleReset}
                        // loading={loading}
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
                        // isActionBodyTemplatePassive
                        // handleRemove={materialStatus === "New" ? handleRemove : undefined}
                        handleCancel={materialStatus === "Sent" ? handleCancel : null} //TODO will be changed as we did in handleRemove
                        // activeStatusLabel={t("SAP Gönderildi")}
                        isHandlehandleRemoveActive={materialStatus !== "New" ? false : true}
                        isSelectionBoxPassive={true}
                        isActionBodyTemplatePassive={materialStatus === "Sent" ? false : true}

                    >
                        {SignumColumn("Matnr", t("Type Code"), "Matnr", { filterMatchModeOptions: matchModes, onFilterApplyClick, onFilterClear: handleReset, sortable: false, isFilter: false })}
                        {SignumColumn("Labst", t("Stock"), "Labst", { filterMatchModeOptions: matchModes, onFilterApplyClick, onFilterClear: handleReset, sortable: false, isFilter: false })}
                        {/* {SignumColumn("Werks", t("Werks"), "Werks", { filterMatchModeOptions: matchModes, onFilterApplyClick, onFilterClear: handleReset, sortable: false, isFilter: false })} */}
                        {SignumColumn("Lgort", t("Storage"), "Lgort", { filterMatchModeOptions: matchModes, onFilterApplyClick, onFilterClear: handleReset, sortable: false, isFilter: false })}
                        {SignumColumn("status", t("Status"), "status", { filterMatchModeOptions: matchModes, onFilterApplyClick, onFilterClear: handleReset, sortable: false, isFilter: false })}
                        {SignumColumn("Charg", t("Partial No/Description"), "Charg", { filterMatchModeOptions: matchModes, onFilterApplyClick, onFilterClear: handleReset, sortable: false, isFilter: false })}

                        {SignumColumn(
                            "Quantity",
                            t("Quantity"),
                            "Quantity",
                            {
                                filterMatchModeOptions: () => console.log("filterMathcModeOptions"),
                                onFilterApplyClick: () => console.log("onFilterApplyClick"),
                                onFilterClear: () => console.log("onFilterClear"),
                                sortable: false,
                                isFilter: false,
                                body: quantityTemplate,
                                bodyStyle: { textAlign: "center", overflow: "visible" },
                                style: { width: '3rem' }
                            })
                        }

                        {SignumColumn(
                            "remove",
                            "",
                            "remove",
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

                    </SignumDataTable>
                    <div>
                        <Toolbar right={rightToolbarContents} />
                    </div>


                </div>

                <div>
                    {materialsData && (
                        <SignumDeleteDialog
                            delDia={cancelDia}
                            setDelDia={setCancelDia}
                            handleDeleteItem={cancelMaterial}
                            // itemName={material?.name}
                            itemName={t("selected material")}

                            cancel
                        />
                    )}

                </div>
            </div>


        </div>
    )
})


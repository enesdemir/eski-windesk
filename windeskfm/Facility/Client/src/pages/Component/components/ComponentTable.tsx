import Fuse from "fuse.js";
import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import { Tooltip } from "primereact/tooltip";
import React, { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";
import env from "@env";
import { SignumDeleteDialog, SignumToolbar } from "@/components/SignumComponents";
import { SignumColumn, SignumDataTable } from "@/components/SignumComponents/SignumDataTable";
import useToast from "@/hooks/useToast";
import ComponentService from "@/services/components";
import FacilityStructureLazyService from "@/services/facilitystructurelazy";
import TypesService from "@/services/types";
import ComponentForm from "../forms/ComponentForm";
import { ComponentAdvanceSearch } from "./ComponentAdvanceSearch";
import { ComponentExport } from "./ComponentExport";
import { ComponentImport } from "./ComponentImport";
import { ComponentFilterValues, ComponentSearchPanel } from "./ComponentSearchPanel";
import config from "@/config";
import { useGetComponentsByKeysQuery } from "@/graphql/queries/asset/components.queries.general.hooks";
import languages from "@/DataSets/Languages";
import { useAppSelector } from "@/app/hook";
import { Variable } from "survey-core";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";

interface Node {
  id: string;
  assetIdentifier: string;
  barCode: string;
  description: string;
  installationDate: string;
  name: string;
  serialNo: string;
  tag: string[];
  tagNumber: string;
  warrantyDurationLabor: string;
  warrantyDurationParts: string;
  warrantyStartDate: string;
  cantDeleted: boolean;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  realm: string;
  children: Node[];
  label: string;
  nodeType: string;
  selectable: boolean;
  selectionMode: string;
}

interface IColumn {
  field: string;
  header: string;
}

export const ComponentTable = forwardRef(
  (
    {
      selection,
      isDeleteActive,
      setSelectedComponents,
      selectedComponentData,
      selectedTypeId,
      selectionMode,
    }: {
      selection?: any;
      isDeleteActive?: any;
      setSelectedComponents?: any;
      selectedComponentData?: any;
      selectedTypeId?: any;
      selectionMode?: any;
    },

    ref: React.Ref<any>,
  ) => {
    let emptyComponent = {
      id: "",
      assetIdentifier: "",
      barCode: "",
      description: "",
      installationDate: "",
      name: "",
      serialNo: "",
      tag: [],
      tagNumber: "",
      warrantyDurationLabor: "",
      warrantyDurationParts: "",
      warrantyStartDate: "",
    };

    const { t } = useTranslation(["common"]);
    const [componentsData, setComponentsData] = useState<Node[]>([]);
    const [isSortable, setIsSortable] = useState<boolean>(true);
    const [searchKey, setSearchKey] = useState("");
    let [advancedSearchKey, setAdvancedSearchKey] = useState([]);
    const [selectedColumn, setSelectedColumn] = useState<string>("");
    const [loadingCount, setLoadingCount] = useState<boolean>(false);
    const [componentCounts, setComponentCounts] = useState(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [lazyParams, setLazyParams] = useState({
      first: 0,
      rows: 10,
      page: 0,
      orderByColumn: ["createdAt"],
      sortField: "createdAt",
      sortOrder: 1,
      filters: {},
    });
    //todo fix space name in table
    const columns = [
      { field: "tag", header: t("Tag") },
      { field: "serialNo", header: t("Serial No") },
      { field: "installationDate", header: t("Installation Date") },
      { field: "warrantyStartDate", header: t("Warranty Start Date") },
      { field: "barCode", header: t("Barcode") },
      { field: "assetIdentifier", header: t("Asset Identifier") },
      //todo after "warrantyGuarantorParts" added to the endpoint add it also to the table
      { field: "warrantyDurationParts", header: t("Warranty Duration Parts") },
      //todo after "warrantyGuarantorLabel" added to the endpoint add it also to the table
      { field: "warrantyDurationLabor", header: t("Warranty Duration Labor") },
      { field: "warrantyDurationUnit", header: t("Warranty Duration Unit") },
    ];
    const [addDia, setAddDia] = useState<boolean>(false);
    const [columnSearchKey, setColumnSearchKey] = useState<string>("");
    const { toast } = useToast();
    const [searchType, setSearchType] = useState<string>("");
    const [isUpdate, setIsUpdate] = useState<boolean>(false);
    const [editDia, setEditDia] = useState<boolean>(false);
    const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
    const [selectedNodeId, setSelectedNodeId] = useState<any>("");
    const [selectedNodeIdForURL, setSelectedNodeIdForURL] = useState<any>("");
    const [component, setComponent] = useState(emptyComponent);
    const [delDia, setDelDia] = useState<boolean>(false);
    const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
    const [allTypesData, setAllTypesData] = useState<Node[]>([]);
    const dtRef = useRef<any>(null);
    const [selectedData, setSelectedData] = useState(null);
    const [selectedDataKeys, setSelectedDataKeys] = useState([]);
    const [selectedDataIDs, setSelectedDataIDs] = useState([]);
    const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
    const [buildings, setBuildings] = React.useState([]);
    const [delAllDia, setDelAllDia] = useState<boolean>(false);
    const [deleteButton, setDeleteButton] = useState<boolean>(false);
    const [importDia, setImportDia] = useState<boolean>(false);
    const [exportDia, setExportDia] = useState<boolean>(false);
    const [submitted, setSubmitted] = useState<boolean>(false);
    const [selectedBuildings, setSelectedBuildings] = React.useState<any>("");
    const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false); //todo apply to other advance search components
    const language = useAppSelector((state) => state.language.language);
    const navigate = useNavigate();
    const [componentTypeOptions, setComponentTypeOptions] = useState<Array<{ label: string; value: number }>>([]);
    const [filterValues, setFilterValues] = useState<ComponentFilterValues>({
      componentTypeId: selectedTypeId ? Number(selectedTypeId) : null,
      componentCode: "",
      componentName: "",
      sapCode: "",
      areaName: "",
    });

    const matchModes = [
      { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
      { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
      { label: t("Contains"), value: FilterMatchMode.CONTAINS },
    ];
    const spaceTooltipRef = useRef<any>(null);
    const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const [selectSearchType, setselectSearchType] = useState<string>("MATCHES");
    let refColumnSearchField: any = useRef("name_CONTAINS");

    const columnSearch =
      columnSearchKey === ""
        ? null
        : selectSearchType == "MATCHES"
          ? { [`${refColumnSearchField.current}`]: `(?i).*${escapeRegExp(columnSearchKey)}.*` }
          : { [`${refColumnSearchField.current}`]: columnSearchKey };

    const generalSearch =
      searchKey === ""
        ? null
        : [
          {
            name_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
          }

        ];

    const typeFilter = (advancedSearchKey as any)?.find(
      (item: any) => item.labels?.includes("Type")
    );

    const facilityStructureFilter = (advancedSearchKey as any)?.find(
      (item: any) => item.labels?.includes("FacilityStructure")
    );

    const contactFilter = (advancedSearchKey as any)?.find(
      (item: any) => item.labels?.includes("Contact")
    );

    const where: any = {
      isDeleted: false,
      OR: [
        ...(generalSearch ? generalSearch : []),
        ...(columnSearch ? [columnSearch] : []),
      ],
    };

    const advancedTypeFilterId = typeFilter?.filters?.id;
    const selectedTypeFilterId = filterValues.componentTypeId ?? advancedTypeFilterId ?? null;
    if (selectedTypeFilterId) {
      where.ComponentType_ALL = {
        isDeleted: false,
        id: selectedTypeFilterId,
      };
    }

    if (filterValues.componentCode?.trim()) {
      where.name_MATCHES = `(?i).*${escapeRegExp(filterValues.componentCode.trim())}.*`;
    }

    if (filterValues.componentName?.trim()) {
      where.description_MATCHES = `(?i).*${escapeRegExp(filterValues.componentName.trim())}.*`;
    }

    if (filterValues.sapCode?.trim()) {
      where.entegrasyonID_MATCHES = `(?i).*${escapeRegExp(filterValues.sapCode.trim())}.*`;
    }

    if (facilityStructureFilter) {
      where.LocatedInFacilityStructures_SOME = {
        isDeleted: false,
        ...(facilityStructureFilter ? { referenceId: facilityStructureFilter?.filters?.id } : {}),
      };
    }

    if (contactFilter) {
      where.createdByContacts_SOME = {
        isDeleted: false,
        referenceId: contactFilter?.filters?.id
      };
    }

    const {
      data: AssetsData,
      loading: AssetsLoading,
      error: AssetsError,
      refetch: AssetsRefetch,
    } = useGetComponentsByKeysQuery({

      variables: {
        options: {
          limit: lazyParams.rows,
          offset: lazyParams.first,
          sort: [
            {
              [`${lazyParams.sortField}`]: lazyParams.sortOrder === 1 ? "DESC" : "ASC",
            },
          ],

        },
        where,
        componentsConnectionWhere2: {
          isDeleted: false,
        },
        warrantyDurationUnitByDurationUnitsWhere2: {
          isDeleted: false,
          language: language
        },
        componentTypeWhere2: {
          isDeleted: false,
        }

      },
    });


    const [requestedSpaceIds, setRequestedSpaceIds] = useState<number[]>([]);

    const { data: requestedSpaceData, loading: spacesLoading } = useGetSpacesByIdMultiple(
      requestedSpaceIds,
    );

    const getSpaceData = (spaceReferenceId: string): string | null => {
      const record = requestedSpaceData?.find(
        (item: any) => item.space.id === Number(spaceReferenceId)
      );
      if (!record) return null;
      const spaceName = record.space?.name || "";
      const floorName = record.floor?.name || "";
      const blockName = record.block?.name || "";
      const buildingName = record.building?.name || "";
      return [buildingName, blockName, floorName, spaceName]
        .filter(Boolean)
        .join(" / ");
    };

    const newAssetsData = (res: any) => {
      if (!res?.components?.length) return [];

      const spaceReferansIds: number[] = res.components.flatMap(
        (comp: any) =>
          comp.LocatedInFacilityStructures?.map((s: any) => +s.referenceId) || []
      );
      setRequestedSpaceIds(spaceReferansIds);
      let assetsList = res?.components;
      assetsList = assetsList.map((item: any) => {
        return {
          id: item.id,
          name: item.name,
          type: item.ComponentType[0]?.name,
          structureName: getSpaceData(item.LocatedInFacilityStructures?.[0]?.referenceId),
          description: item.description,
          tagNumber: item.tagNumber,
          tag: item.tag,
          serialNo: item.serialNo,

          installationDate: item.installationDate
            ? new Date(item.installationDate).toLocaleDateString("tr-TR")
            : "",


          warrantyStartDate: item.warrantyStartDate
            ? new Date(item.warrantyStartDate).toLocaleDateString("tr-TR")
            : "",

          barCode: item.barCode,
          assetIdentifier: item.assetIdentifier,
          warrantyGuarantorParts: item.warrantyGuarantorParts,
          warrantyDurationParts: item.warrantyDurationParts,
          warrantyGuarantorLabel: item.warrantyGuarantorLabel,
          warrantyDurationLabor: item.warrantyDurationLabor,
          warrantyDurationUnit: item.warrantyDurationUnitByDurationUnits[0]?.name,
          isDesigoComponent: item.isDesigoComponent,
          entegrasyonID: item.entegrasyonID,
          sap_code: item.entegrasyonID,
        };
      });
      return assetsList;
    };
    const memorizedAssetsData = useMemo(() => {
      const mapped = newAssetsData(AssetsData);
      if (!filterValues.areaName?.trim()) {
        return mapped;
      }
      const areaFilter = filterValues.areaName.trim().toLowerCase();
      return mapped.filter((item: any) => (item?.structureName || "").toLowerCase().includes(areaFilter));
    }, [AssetsData, searchKey, requestedSpaceData, filterValues.areaName]);

    useEffect(() => {
      spaceTooltipRef.current && spaceTooltipRef.current.updateTargetEvents();
    }, [componentsData]);

    useEffect(() => {
      if (selectedDataIDs.length > 1) {
        setDeleteButton(true);
      } else {
        setDeleteButton(false);
      }
    }, [selectedDataKeys, selectedDataIDs]);

    useEffect(() => {
      // getComponents();
      setSelectedData(null);
      setSelectedDataKeys([]);
    }, [lazyParams]);

    useEffect(() => {
      setSelectedColumns([]);
    }, []);

    const sortable = (count: number) => {
      if (count > 10000) {
        setIsSortable(false);
      } else {
        setIsSortable(true);
      }
    };
    // To get the url parameter and open the dialog. UseEffect will be triggered when the url parameter is changed.
    // get the data from url and set it to selectedNodeId
    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
      const dialogParam = searchParams.get("dialog");
      if (dialogParam) {
        const urlData = {
          id: dialogParam,
          key: selectedNodeKey,
        };
        handleEdit(urlData);
      } else if (dialogParam === "") {
        setEditDia(false);
      }
    }, [searchParams]);

    const barcodeBody = (rowData: any) => {
      return (
        <>
          {rowData?.barCode ? (
            <img src={`data:image/jpeg;base64,${rowData?.barCode}`}
              alt="" id="ClientComponentFormBarcode" />

          ) : (
            <span>-</span>
          )}
        </>
      );
    };

    const handleEdit = (rowData: any) => {
      setIsUpdate(true);
      setEditDia(true);
      setSelectedNodeKey(rowData.key);
      setSelectedNodeId(rowData.id);
    };

    const handleFindInPageSearch = async (event: any) => {
      //named handleOnPageSearch
      const options = {
        keys: [
          "type",
          "assetIdentifier",
          "barcode",
          "description",
          "installationDate",
          "name",
          "serialNo",
          "tagNumber",
          "warrantyDurationLabor",
          "warrantyDurationParts",
          "warrantyStartDate",
          "tag",
          "entegrasyonID",
          ...selectedColumns.map((column: any) => column.field),
        ],
        threshold: 0.1,
        location: 0,
        distance: 100,
      };
      const fuse = new Fuse(componentsData, options);

      if (event.key === "Enter") {
        event.preventDefault();
        let _searchKey = await event.target.value;
        if (_searchKey !== "") {
          setSearchKey(_searchKey);
          let results = fuse.search(_searchKey);
          setComponentCounts(results.length);
          let _data = results.map((result: any) => result.item);
          setComponentsData(_data);
        } else {
          handleReset();
        }
      }
    };

    const handleReset = async () => {
      if (dtRef.current !== null) {
        dtRef.current.reset();
      }
      setSearchKey("");
      setColumnSearchKey("");
      setLazyParams({
        first: 0,
        rows: 10,
        page: 0,
        sortField: "createdAt",
        sortOrder: 1,
        filters: {},
        orderByColumn: ["createdAt"],
      });
      AssetsRefetch();
    };

    const onPage = (event: any) => {
      setLazyParams(event);
    };

    const onSort = (event: any) => {
      setLazyParams((prev) => {
        return { ...prev, ...event };
      });
    };

    const applyFilters = (values: ComponentFilterValues) => {
      setFilterValues(values);
      setLazyParams((prev: any) => ({
        ...prev,
        first: 0,
        page: 0,
      }));
    };

    const clearFilters = () => {
      setFilterValues({
        componentTypeId: selectedTypeId ? Number(selectedTypeId) : null,
        componentCode: "",
        componentName: "",
        sapCode: "",
        areaName: "",
      });
      setLazyParams((prev: any) => ({
        ...prev,
        first: 0,
        page: 0,
      }));
    };

    const countTemplate = () => {
      const counts = t("Showing {first} to {last} of {totalRecords} records");
      return loadingCount === true ? "Loading..." : counts;
    };

    const onColumnToggle = (event: any) => {
      let selectedColumns = event.value;

      let orderedSelectedColumns = columns.filter((col) =>
        selectedColumns.some((sCol: { field: string }) => sCol.field === col.field),
      );
      setSelectedColumns(orderedSelectedColumns);
    };

    const onFilterApplyClick = (e: any) => {
      let _searchKey = e.constraints.constraints[0].value;
      let searchType = e.constraints.constraints[0].matchMode.toUpperCase();
      if (searchType === "STARTSWITH") {
        searchType = "STARTS WITH";
      }
      if (searchType === "ENDSWITH") {
        searchType = "ENDS WITH";
      }
      setselectSearchType(searchType);
      setColumnSearchKey(_searchKey);
      refColumnSearchField.current = e.field + "_" + searchType;
      AssetsRefetch();
    };

    const filterApplyTemplate = (options: any) => {
      return (
        <Button
          id="ApplyBtn"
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
          id="ClearBtn"
          type="button"
          icon="pi pi-times"
          label={t("Clear")}
          onClick={() => options.filterClearCallback()}
          className="p-button-text"
        />
      );
    };

    const tagTemplate = (rowData: any) => {
      return <span>{rowData.tag.toString()}</span>;
    };


    const columnComponents = selectedColumns?.map((col: any) => {
      return (
        <Column
          key={col.field}
          field={col.field}
          header={col.header}
          filterField={col.field}
          sortable={col.field === "tag" ? false : isSortable}
          filter={col.field === "tag" ? false : true}
          filterMatchModeOptions={matchModes}
          onFilterApplyClick={onFilterApplyClick}
          onFilterClear={handleReset}
          showFilterOperator={false}
          filterPlaceholder={t("Search")}
          filterClear={filterClearTemplate}
          filterApply={filterApplyTemplate}
          showAddButton={false}
          body={col.field === "tag" ? tagTemplate : (col.field === "barCode" ? barcodeBody : null)}
        />
      );
    });

    const allTypes = () => {
      TypesService.findAllType()
        .then((res) => {
          setAllTypesData(res.data);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    };

    useEffect(() => {
      TypesService.findAllType()
        .then((res) => {
          const options = (res?.data || [])
            .filter((item: any) => item?.id && item?.name)
            .map((item: any) => ({
              label: item.name,
              value: item.id,
            }));
          setComponentTypeOptions(options);
        })
        .catch(() => {
          setComponentTypeOptions([]);
        });
    }, []);

    const findBuildings = () => {
      FacilityStructureLazyService.findAll()
        .then((res) => {
          setBuildings(res.data.children);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    };

    const spaceNameColumnBody = (rowData: any) => {
      return (
        <>
          <span
            id="NametooltipSpan"
            className="space-tooltip">
            {rowData?.structureName}
          </span>
        </>
      );
    };

    const imageColumnBody = (rowData: any) => {
      return (
        <>
          {rowData?.images?.length > 0 && rowData?.images?.[0]?.url ? (
            <img
              src={rowData.images.find((image: any) => image.main)?.url}
              style={{ height: "80px", width: "100%", objectFit: "contain" }}
              alt="Main Image"
            />
          ) : rowData?.imagesOfParent?.length > 0 ? (
            <img
              src={rowData.imagesOfParent[0]?.url}
              style={{ height: "80px", width: "100%", objectFit: "contain" }}
              alt="Parent Image"
            />
          ) : null}
        </>
      );
    };

    const deleteComponent = async () => {
      setLoading(true);
      await ComponentService.remove(component.id)
        .then((response) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Component Deleted"),
            life: 3000,
          });
          setLoading(false);
          setDelDia(false);
          setComponent(emptyComponent);
          AssetsRefetch();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setLoading(false);
          setDelDia(false);
          setComponent(emptyComponent);
          AssetsRefetch();
        });
    };

    const deleteMultipleComponents = async () => {
      setLoading(true);
      await ComponentService.multipleDelete(selectedDataIDs)
        .then((response) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Selected Components Deleted"),
            life: 3000,
          });
          setLoading(false);
          setDelAllDia(false);
          setComponent(emptyComponent);
          // getComponents(); //loadLazyData();
          AssetsRefetch();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setLoading(false);
          setDelAllDia(false);
          setComponent(emptyComponent);
          //  getComponents(); //loadLazyData();
          AssetsRefetch();
        });
      setSelectedDataIDs([]);
      setSelectedData(null);
    };

    const updateDesigoComponentProperty = async (id: number, isDesigoComponent: boolean) => {
      setLoading(true);
      await ComponentService.changeDesigoComponentProperty({ id, isDesigoComponent })
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Desigo Component Updated"),
            life: 3000,
          });
          setLoading(false);
          AssetsRefetch();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setLoading(false);
        });
    };

    return (
      <>
        <SignumToolbar
          addTitle={t("Add Component")}
          handleAdd={() => setAddDia(true)}
          handleImport={() => {
            setImportDia(true);
            findBuildings();
          }}
          handleExport={() => {
            setExportDia(true);
            allTypes();
          }}
        />
        <div className="grid crud-demo" id="ComponentGrid">
          <div className="col-12" id="ComponentColumn">
            <div className="card" id="ComponentCard">
              <ComponentSearchPanel
                value={filterValues}
                onApply={applyFilters}
                onClear={clearFilters}
                showSapCode={config.VITE_API_CUSTOMER_CODE === "IFM"}
                typeOptions={componentTypeOptions}
              />

              <ComponentAdvanceSearch
                setData={setComponentsData}
                setComponentCounts={setComponentCounts}
                setLoadingCount={setLoadingCount}
                setIsSortable={setIsSortable}
                setLazyParamsMain={setLazyParams}
                AssetsRefetch={AssetsRefetch}
                searchKey={searchKey}
                setSearchKey={setSearchKey}
                advancedSearchKey={advancedSearchKey}
                setAdvancedSearchKey={setAdvancedSearchKey}
                visible={advancedSearchVisible} //todo apply to other advance search components
                setVisible={setAdvancedSearchVisible} //todo apply to other advance search components
              />

              <SignumDataTable
                title={t("Component")}
                value={memorizedAssetsData} //componentsData
                rows={lazyParams.rows}
                tableHeader={t("Component List")}
                emptyMessage={t("Components Not Found")}
                handleFindInPageSearch={handleFindInPageSearch}
                handleReset={handleReset}
                loading={loading}
                ref={dtRef}
                onSort={onSort}
                onPage={onPage}
                first={lazyParams.first}
                totalRecords={AssetsData?.componentsConnection.totalCount} //TODO pagenation will be refactor according to selectedtype id
                sortField={lazyParams.sortField}
                sortOrder={lazyParams.sortOrder}
                selection={selectedComponentData ? selectedComponentData : selectedData}
                onSelectionChange={(e: any) => {
                  setSelectedData(e.value);
                  setSelectedDataKeys(e.value.map((item: any) => item.key));
                  setSelectedComponents !== undefined && setSelectedComponents(e.value);
                  setSelectedDataIDs(e.value.map((item: any) => item.id));
                }}
                filterMatchModeOptions={matchModes}
                onFilterApplyClick={onFilterApplyClick}
                onFilterClear={handleReset}
                currentPageReportTemplate={countTemplate()}
                onColumnToggle={onColumnToggle}
                selectedColumns={selectedColumns}
                sortable={isSortable}
                handleColumnSelect={() => setColumnShowDia(true)}
                handleDelete={(rowData: any) => {
                  setComponent(rowData);
                  setDelDia(true);
                }}
                handleDeleteAll={() => {
                  setDelAllDia(true);
                }}
                isDeleteActive={isDeleteActive === false ? false : deleteButton}
                handleEdit={handleEdit}
                spaceNameColumnBody={spaceNameColumnBody}
                tagTemplate={tagTemplate}
                isSelectionBoxPassive={true}
                selectionMode={selectionMode ? selectionMode : undefined}
                additionalActions={(rowData: any) =>

                (config.VITE_API_CUSTOMER_CODE === "IFM" ? [
                  {
                    label: rowData?.isDesigoComponent ? t("Disable BMS") : t("Enable BMS"),
                    command: () => {
                      updateDesigoComponentProperty(rowData.id, !rowData.isDesigoComponent);
                    }
                  },
                ] : [])
                }  >
                {SignumColumn("type", t("Component Type"), "type", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  isFilter: false,
                })}
                {SignumColumn("name", t("Component Code"), "name", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                })}
                 {SignumColumn("tagNumber", t("Tag Number"), "tagNumber", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable,
                })}
                {SignumColumn("description", t("Component Name"), "description", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable,
                })}
               
                {env.VITE_API_SHOW_INTEGRATION_INFORMATION
                  ? SignumColumn("sap_code", t("Sap Code"), "sap_code", {
                    filterMatchModeOptions: matchModes,
                    onFilterApplyClick,
                    onFilterClear: handleReset,
                    sortable: true,
                  })
                  : null}
                {SignumColumn("structureName", t("Space Name"), "structureName", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  body: spaceNameColumnBody, // Use the modified function here
                  isFilter: false,
                })}
                
                {SignumColumn("entegrasyonID", t("Entegrasyon ID"), "entegrasyonID", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable,
                })}



                {columnComponents}
              </SignumDataTable>
            </div>

            <Tooltip ref={spaceTooltipRef} target=".space-tooltip" />

            <Dialog
              id="MoreColumnsDialog"
              header={t("More Columns")}
              visible={columnShowDia}
              style={{ width: "35%", height: "20%" }}
              onHide={() => {
                setColumnShowDia(false);
              }}
              blockScroll
            >
              <MultiSelect
                id="HeaderMultiSelect"
                value={selectedColumns}
                options={columns}
                optionLabel="header"
                onChange={onColumnToggle}
                placeholder={t("Select Column")}
                style={{ width: "100%" }}
              />
            </Dialog>

            <SignumDeleteDialog
              delDia={delDia}
              setDelDia={setDelDia}
              handleDeleteItem={deleteComponent}
              itemName={component?.name}
              delAllDia={delAllDia}
              setDelAllDia={setDelAllDia}
              handleDeleteMultipleItems={deleteMultipleComponents}
              loading={loading}
            />

            <ComponentForm
              submitted={submitted}
              setSubmitted={setSubmitted}
              selectedNodeKey={selectedNodeKey}
              selectedNodeId={selectedNodeId}
              selectedNodeIdForURL={selectedNodeIdForURL}
              addDia={addDia}
              editDia={editDia}
              AssetsRefetch={AssetsRefetch}
              setAddDia={setAddDia}
              setEditDia={setEditDia}
              isUpdate={isUpdate}
              setIsUpdate={setIsUpdate}
            />

            <ComponentImport
              selectedBuildings={selectedBuildings}
              setImportDia={setImportDia}
              importDia={importDia}
              setSelectedBuildings={setSelectedBuildings}
              buildings={buildings}
            />

            <ComponentExport
              typesData={allTypesData}
              setExportDia={setExportDia}
              exportDia={exportDia}
              setSubmitted={setSubmitted}
              submitted={submitted}
            />
          </div>
        </div>
      </>
    );
  },
);

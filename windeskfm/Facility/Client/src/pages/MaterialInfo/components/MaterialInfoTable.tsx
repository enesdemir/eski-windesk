import Fuse from "fuse.js";
import moment from "moment";
import { FilterMatchMode } from "primereact/api";
import { Dialog } from "primereact/dialog";
import { Timeline } from "primereact/timeline";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";

import { SignumDataTable } from "../../../components/SignumComponents";
import { SignumColumn } from "../../../components/SignumComponents/SignumDataTable";
import { useWareHousesGeneralQuery } from "../../../graphql/queries/facility/wareHouseMaterial.queries.general.hooks";
import { useWareHouseQuery } from "../../../graphql/queries/facility/warehouse.queries.hooks";
import useToast from "../../../hooks/useToast";

export function MaterialInfoTable() {
  const { t } = useTranslation(["common"]);
  const dtRef = useRef<any>(null);
  let params = useParams();
  let warehouseId = params.id;

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderByColumn: ["createdAt"],
    sortField: "createdAt",
    sortOrder: 1,
    filters: {},
  });

  const [warehousesData, setWarehousesData] = useState<any>([]);
  const [warehouseCounts, setWarehouseCounts] = useState(0);
  const [searchKey, setSearchKey] = useState("");
  const [materialHistory, setMaterialHistory] = useState([]);
  const [loadingCount, setLoadingCount] = useState<boolean>(false); //will be added
  const [materialDetailDia, setMaterialDetailDia] = useState<boolean>(false);

  const { toast } = useToast();

  // const types = [
  //   { name: t("Component") },
  //   { name: t("Resource") },
  //   { name: t("Spare") },
  // ];

  // const {
  //   data,
  //   //loading: warehouseLoading,
  //   // error,
  //   refetch,
  // } = useWareHouseQuery({
  //   variables: {
  //     wareHouseId: Number(warehouseId),
  //   },
  // });

  const {
    data: warehouseMaterialData,
    loading: warehouseMaterialLoading,
    error: warehouseMaterialErr,
  } = useWareHousesGeneralQuery({
    variables: {
      where: {
        id: Number(warehouseId),
      },
      options: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        sort: [
          {
            [`${lazyParams.sortField}`]: lazyParams.sortOrder === 1 ? "DESC" : "ASC",
          },
        ],
      },
    },
  });
  //! my side of the code
  const mapStoredData = (item: any, type: string) => {
    console.log("***********************************************",item?.node?.updatedAt)
    return {
      ...item,
      //name: originalProps?.properties?.name || "", //spareOriginal değeri null dönmeye başlamış item.name'e dönüştürdüm
       name: item?.node?.name,
      count: item?.amount || 0,
      reserved: item?.reserved || 0,
      type: t(type),
      //createdAt: moment(originalProps?.createdAt).format("DD-MM-YYYY"),
      //updatedAt: moment(originalProps?.updatedAt).format("DD-MM-YYYY"),
       createdAt: moment(item?.node?.createdAt).format("DD-MM-YYYY"),
       updatedAt: moment(item?.node?.updatedAt).format("DD-MM-YYYY"),
    };
  };

  const newWareHouseMaterialData = (res: any) => {
    console.log("====================================================",res)
    const warehouseNewMaterialData = [
      ...(res?.wareHouses[0]?.storedInSparesConnection?.edges || [])?.map((item: any) => mapStoredData(item, "Spare")),
      ...(res?.wareHouses[0]?.storedInResourcesConnection?.edges || [])?.map((item: any) => mapStoredData(item, "Resource")),
    ];

    return warehouseNewMaterialData;
  };

  const memorizedWareHouseMaterialData = useMemo(
    () => newWareHouseMaterialData(warehouseMaterialData),
    [warehouseMaterialData, searchKey],
  );

  //! end  of my side of the code

  // useEffect(() => {
  //   // Call the refetch function whenever the data changes
  //   if (data) {
  //     refetch();
  //   }
  // }, [data, refetch]);

  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];

  const handleFindInPageSearch = async (event: any) => {
    const options = {
      keys: ["name", "referenceLabel", "updatedAt", "createdAt"],
      threshold: 0.1,
      location: 0,
      distance: 100,
    };
    // const fuse = new Fuse(warehousesData, options);
    const fuse = new Fuse(warehousesData, options);

    if (event.key === "Enter") {
      event.preventDefault();
      let _searchKey = await event.target.value;
      if (_searchKey !== "") {
        setSearchKey(_searchKey);

        let results = fuse.search(_searchKey);
        setWarehouseCounts(results.length);
        let _data = results.map((result: any) => result.item);
        // setData(_data);
        setWarehousesData(_data);
      }
    }
  };

  const handleReset = async () => {
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }
    setSearchKey("");
  };

  const countTemplate = () => {
    const typesString = t("Showing {first} to {last} of {totalRecords} records");
    return loadingCount === true ? t("Loading...") : typesString;
  };

  const customizedMarker = (item: any) => {
    return item.return === "X" ? (
      <span
        className="bg-gray-400 flex w-2rem h-2rem align-items-center justify-content-center text-white border-circle z-1 shadow-1"
        style={{ backgroundColor: "" }}
      >
        <i className="pi pi-sign-out"></i>
      </span>
    ) : (
      <span
        className="bg-green-400 flex w-2rem h-2rem align-items-center justify-content-center text-white border-circle z-1 shadow-1"
        style={{ backgroundColor: "" }}
      >
        <i className="pi pi-sign-in"></i>
      </span>
    );
  };

  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };
  const warehouseCount =
    (warehouseMaterialData?.wareHouses?.[0]?.storedInSparesConnection?.totalCount ?? 0) +
    (warehouseMaterialData?.wareHouses?.[0]?.storedInResourcesConnection?.totalCount ?? 0);
  return (
    <>
      <div className="col-12">
        <h3>{t("Material Information")}</h3>
        {/* TO DO SEARCH VEYA FİLTRE GELİRSE AÇILACAK */}
        {/* <div className="flex" style={{ width: "100%", overflow: "auto" }}>
            <div className="field" style={{ width: "100%", marginRight: "3%" }}>

              <Dropdown
                value={selectedType}
                onChange={(e) => {
                  setSelectedType(e.value);
                }}
                options={types}
                optionLabel="name"
                style={{ width: "100%" }}
                placeholder={t("Select Material Type")}
              />
            </div>
            <div className="field" style={{ alignSelf: "flex-end", width: "50%", marginRight: "3%" }}>

              <Button
                label={t("List By Material Type")}
                icon="pi pi-search"
                className="p-button-raised p-button-rounded p-button-secondary"
                onClick={() => {
                  getAllMaterialsByLabelWithPagination(selectedType);
                }}
                style={{ width: "100%" }}
              />
            </div>

            <div className="field" style={{ alignSelf: "flex-end", width: "50%" }}>

              <Button
                label={t("Show All Materials")}
                icon="pi pi-list"
                className="p-button-raised p-button-rounded p-button-secondary"
                onClick={() => {
                  getAllMaterialsWithPagination();
                  setSelectedType(null);
                }}
                style={{ width: "100%" }}
              />
            </div>
          </div> */}
        <div className="card">
          <SignumDataTable
            title={t("Material")}
            value={memorizedWareHouseMaterialData || []}
            // value={data?.wareHouse?.materials || []}
            tableHeader={t("Material List")}
            emptyMessage={t("Materials Not Found")}
            handleFindInPageSearch={handleFindInPageSearch}
            handleReset={handleReset}
            loading={warehouseMaterialLoading}
            rows={lazyParams.rows}
            onPage={onPage}
            onSort={onSort}
            first={lazyParams.first}
            totalRecords={warehouseCount}
            sortField={lazyParams.sortField}
            sortOrder={lazyParams.sortOrder}
            sortable={true}
            // selection={selectedWarehouses}
            // onSelectionChange={(e: any) => {
            //   setSelectedWarehouses(e.value);
            // }}
            isMoreColumnShow={false}
            isSelectionBoxPassive={true}
            currentPageReportTemplate={countTemplate()}
            // // onColumnToggle={onColumnToggle}
            // selectedColumns={selectedColumns}
            // handleColumnSelect={() => setColumnShowDia(true)}
            ref={dtRef}
            // filterMatchModeOptions={matchModes}
            // onFilterApplyClick={onFilterApplyClick}
            // onFilterClear={handleReset}
            // sortable={true}
            isActionBodyTemplatePassive={true}
            selectionMode={undefined}
            // handleDetails={async (rowData: any) => {
            //   if (warehouseId && warehouseId?.length > 0) {
            //     getMaterialHistory(rowData.id, warehouseId.toString());
            //   }
            // }} //TO DO  HandleDetail göz'ü detayı hazırlanınca açılacak
          >
            {SignumColumn("name", t("Name"), "name", {
              sortable: false,
              isFilter: false,
            })}
            {SignumColumn("count", t("Total Count"), "count", {
              sortable: false,
              isFilter: false,
            })}
            {SignumColumn("reserved", t("Reserved"), "reserved", { sortable: false, isFilter: false })}
            {SignumColumn("type", t("Material Type"), "referenceLabel", {
              sortable: false,
              isFilter: false,
            })}
            {SignumColumn("createdAt", t("Created At"), "createdAt", {
              sortable: false,
              isFilter: false,
            })}
            {SignumColumn("updatedAt", t("Updated At"), "updatedAt", {
              sortable: false,
              isFilter: false,
            })}
          </SignumDataTable>
        </div>
      </div>
      <Dialog
        header={t("Material History")}
        visible={materialDetailDia}
        position={"right"}
        style={{ width: "30vw" }}
        onHide={() => {
          setMaterialDetailDia(false);
        }}
      >
        <div className="card">
          <Timeline
            value={materialHistory}
            opposite={(item) => t("Count of Material: ") + item.count}
            content={(item) => <small className="text-color-secondary">{item.createdAt}</small>}
            marker={customizedMarker}
          />
        </div>
      </Dialog>
    </>
  );
}

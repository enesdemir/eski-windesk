import { t } from "i18next";
import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { useEffect, useMemo, useRef, useState } from "react";

// Import the InputText component for filter inputs
import { SignumDataTable, SignumLoading } from "../../../components/SignumComponents";
import { SignumColumnComponent } from "../../../components/SignumComponents/SignumDataTable";
import { useAssetServerComponentsByContactLazyQuery } from "../../../graphql/queries/asset/assetComponentByContact.queries.general.hooks";
import { useAssetServerComponentsLazyQuery } from "../../../graphql/queries/asset/componentsByRefId.queries.general.hooks";
import { useLocationLazyQuery } from "../../../graphql/queries/facility/facilityLocation.queries.general.hooks";
import { useContactsLazyQuery } from "../../../graphql/queries/facility/facilityTypesByRefId.queries.general.hooks";
import { AssetServerComponentsByContactQuery } from "../../../graphql/types/asset.generalTypes";
import { LocationQuery } from "../../../graphql/types/facility.generalTypes";
import useToast from "../../../hooks/useToast";
import { AssetCompAdvanceSearch } from "./AssetCompAdvanceSearch";

interface IColumn {
  field: string;
  header: string;
}
export const AssetCompTable = () => {
  const [searchKey, setSearchKey] = useState("");
  const [columnSearchKey, setColumnSearchKey] = useState<string>("");
  let refColumnSearchField: any = useRef("name_CONTAINS");
  const { toast } = useToast();
  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];
  const columns = [{ field: "serialNo", header: t("Serial No") }];

  const [selectedColumns, setSelectedColumns] = useState<IColumn[]>();
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const [selectSearchType, setselectSearchType] = useState<string>("MATCHES");
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderByColumn: ["name"],
    sortField: "createdAt",
    sortOrder: 1,
    filters: {},
  });
  // const fetchData = async () => {
  //   await handleGetAsset();
  //   // Once handleGetAsset is complete, proceed to handleGetFacilityLocation
  //   await handleGetFacilityLocation();
  // };
  // useEffect(() => {
  //   fetchData();

  //   // Add any dependencies as needed
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [lazyParams]);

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
          },
          {
            name_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
          },

          {},
        ];
  //! ----------------------------------------- GETTING Data From Asset -----
  const [getAsset, { data: AssetData, loading: AssetLoading, error: AssetError, refetch: assetRefetch }] =
    useAssetServerComponentsLazyQuery({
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
        where: {
          isDeleted: false,
          isActive: true,
          OR: [...(generalSearch ? generalSearch : []), ...(columnSearch ? [columnSearch] : [])],
        },
      },
    });

  const handleGetAsset = () => {
    getAsset()
      .then((res: any) => {
        if (res?.error) {
          throw res.error;
        }
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };

  useEffect(() => {
    if (lazyParams.orderByColumn[0] === "name" || searchKey === "name") {
      handleGetAsset();
    }
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lazyParams, searchKey]);

  //! ---------------------------------------- MAPPING the Data From Asset -----
  const assetDataArray: any[] = [];
  const assetcompDataArray: any[] = [];
  const assetLocMap: any[] = [];
  AssetData?.assetServerComponents.forEach((cp: any) => {
    const compData = {
      id: cp.id,
      name: cp.name,
      createdBy: cp.createdByContacts[0]?.name,
      locationRefId: cp.hasVirtualRelationFacilityStructures[0].referenceId,
    };
    assetcompDataArray.push(compData);

    cp.hasVirtualRelationFacilityStructures.forEach((structure: any) => {
      assetLocMap.push({
        assetId: compData.id,
        facilityId: structure.referenceId,
        facilityLabel: structure.referenceLabel,
      });
    });
  });
  //! ---------------------------------------- GETTING the Data From Facility -----

  const [
    getFacilityLocation,
    { data: locationQueryData, loading: locationQueryLoading, error: locationQueryError, refetch: Refetch },
  ] = useLocationLazyQuery({
    variables: {
      blocksWhere: {
        id_IN: assetLocMap
          .filter((assetLoc) => assetLoc.facilityLabel?.includes("Block"))
          .map((assetLoc) => assetLoc.facilityId),
      }, // value for 'blocksWhere'
      buildingsWhere: {
        id_IN: assetLocMap
          .filter((assetLoc) => assetLoc.facilityLabel?.includes("Building"))
          .map((assetLoc) => parseInt(assetLoc.facilityId, 10)),
      }, // value for 'buildingsWhere'
      floorswhere: {
        id_IN: assetLocMap
          .filter((assetLoc) => assetLoc.facilityLabel?.includes("Floor"))
          .map((assetLoc) => parseInt(assetLoc.facilityId, 10)),
      }, // value for 'floorswhere'
      spaceswhere: {
        id_IN: assetLocMap
          .filter((assetLoc) => assetLoc.facilityLabel?.includes("Space"))
          .map((assetLoc) => parseInt(assetLoc.facilityId, 10)),
      }, // value for 'spaceswhere'
      zoneswhere: {
        id_IN: assetLocMap
          .filter((assetLoc) => assetLoc.facilityLabel?.includes("Zone"))
          .map((assetLoc) => parseInt(assetLoc.facilityId, 10)),
      }, // value for 'zoneswhere'
      jointSpaceswhere: {
        id_IN: assetLocMap
          .filter((assetLoc) => assetLoc.facilityLabel?.includes("JointSpace"))
          .map((assetLoc) => parseInt(assetLoc.facilityId, 10)),
      }, // value for 'jointSpaceswhere'
      wareHouseswhere: {
        id_IN: assetLocMap
          .filter((assetLoc) => assetLoc.facilityLabel?.includes("WareHouse"))
          .map((assetLoc) => parseInt(assetLoc.facilityId, 10)),
      }, // value for 'wareHouseswhere'
    },
  });

  const handleGetFacilityLocation = () => {
    getFacilityLocation()
      .then((res: any) => {
        if (res?.error) {
          throw res.error;
        }
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };
  useEffect(() => {
    handleGetFacilityLocation();
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lazyParams]);
  //! ------------------------------------------------- MATCHING datas by using ids -----
  const memorizedCombinedData = (res: any) => {
    if (!locationQueryData) return [];

    const locations = Object.keys(locationQueryData as LocationQuery).map((locationKey) => {
      return ((locationQueryData as any)?.[locationKey] as any).map((loc: any) => ({
        id: loc.id,
        name: loc.name,
        givenName: loc.createdByContacts.map((item: any) => item.givenName),
      }));
    });

    return assetcompDataArray.map((asset) => {
      // Find all locations matching the asset's locationRefId
      const assetLocations = locations.flat().filter((loc) => asset.locationRefId == loc.id);

      // Extract unique givenName values from all matched locations
      const uniqueGivenNames = new Set(assetLocations.flatMap((item) => item.givenName).flat());

      return {
        ...asset,
        locationName: assetLocations.map((item) => item.name),
        givenName: Array.from(uniqueGivenNames),
      };
    });
  };

  const memorizedLocationData = useMemo(() => memorizedCombinedData(locationQueryData), [locationQueryData, searchKey]);

  const dtRef = useRef<any>(null);

  const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);
  //!

  //!------------------------------Seconf part of the query ----------------------
  //! ----------------------------------------- GETTING Data From Facility -----
  const [
    getFacilityAssetType,
    { data: facilityassetTypeData, loading: facilityassetTypeLoading, error: facilityassetTypeError },
  ] = useContactsLazyQuery({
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
      where: {
        isDeleted: false,
        isActive: true,
        OR: [...(generalSearch ? generalSearch : []), ...(columnSearch ? [columnSearch] : [])],
      },
    },
  });
  const handleGetFacilityAssetType = () => {
    getFacilityAssetType()
      .then((res: any) => {
        if (res?.error) {
          throw res.error;
        }
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };
  useEffect(() => {
    handleGetFacilityAssetType();
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lazyParams]);
  //! ---------------------------------------- MAPPING the Data From Facility -----

  const facilityData: any[] = [];

  // Mapping over contacts and their warrantyGuarantorLaborByTypes to push referenceIds
  facilityassetTypeData?.contacts.map((contact: any) => {
    contact.warrantyGuarantorLaborByComponents.forEach((item: any) => {
      facilityData.push({
        givenName: contact.givenName,
        referenceId: item.referenceId,
      });
    });
  });

  // Printing the referenceIds array
  //-
  //! ----------------------------------------- GETTING Data From Asset By Using Ref ID -----
  const [
    getComponentByContact,
    { data: componentByContactData, loading: componentByContactLoading, error: componentByContactError },
  ] = useAssetServerComponentsByContactLazyQuery({
    variables: {
      where: {
        isDeleted: false,
        isActive: true,
        id_IN: facilityData.map((item) => item.referenceId),
      },
    },
  });
  const handleGetComponentByContact = () => {
    getComponentByContact()
      .then((res: any) => {
        if (res?.error) {
          throw res.error;
        }
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };

  useEffect(() => {
    handleGetComponentByContact();
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lazyParams]);

  //! ------------------------------------ MATCING ----------------------------------------------------------------

  // console.log("componentByContactData", componentByContactData);
  // const memorizedAssetData = (componentByContact: any) => {
  //   if (!componentByContact) return [];

  //   // Flatten the array of arrays into a single array
  //   const flattenedContact = Object.values(componentByContact as AssetServerComponentsByContactQuery).flatMap(
  //     (component: any) => (Array.isArray(component) ? component : []),
  //   );
  //   const uniqueIds = new Set();

  //   // Map over the flattened array to transform each item
  //   const transformedContact = flattenedContact.flatMap((item: any) => ({
  //     id: item.id,
  //     name: item?.name,
  //     createdBy: item.createdByContacts.map((by: any) => by.name),
  //   }));

  //   console.log("transformedContact", transformedContact);

  //   // Process facilityData and map it to the transformed contact
  //   return facilityData.map((x: any) => {
  //     const assetContact = transformedContact.filter((item) => x.referenceId == item.id && item.name !== "");

  //     let name = null;
  //     let createdBy = null;

  //     // Iterate through assetContact to find the first non-empty name and createdBy
  //     for (let i = 0; i < assetContact.length; i++) {
  //       if (assetContact[i]?.name && assetContact[i].name.trim() !== null) {
  //         name = assetContact[i].name;
  //         break;
  //       }
  //     }

  //     for (let i = 0; i < assetContact.length; i++) {
  //       if (assetContact[i]?.createdBy) {
  //         createdBy = assetContact[i].createdBy[0]; // Assuming createdBy is an array
  //         break;
  //       }
  //     }

  //     return {
  //       ...x,
  //       name,
  //       createdBy,
  //     };
  //   });
  // };

  //!----------------------------------------

  const memorizedAssetData = (res: any) => {
    if (!res) return [];

    // Flatten the array of arrays into a single array
    const flattenedContact = Object.values(res as AssetServerComponentsByContactQuery).flatMap((component: any) =>
      Array.isArray(component) ? component : [],
    );
    const uniqueIds = new Set();

    // Map over the flattened array to transform each item
    const transformedContact = flattenedContact.flatMap((item: any) => ({
      id: item.id,
      name: item?.name,
      createdBy: item.createdByContacts.map((by: any) => by.name),
    }));

    let filteredData = transformedContact?.map((tItem: any) => {
      let founds = facilityData?.find((fItem: any) => fItem?.referenceId === tItem?.id);

      return {
        ...founds,
        name: tItem.name,
        createdBy: tItem.createdBy[0],
      };
    });

    return filteredData;

    // Process facilityData and map it to the transformed contact
    // return facilityData.map((x: any) => {
    //   const assetContact = transformedContact.filter((item) => x.referenceId == item.id);
    //   if (assetContact) {
    //     return {
    //       ...x,
    //       name: assetContact.flatMap((item) => item.name).flat()[0] || null,
    //       createdBy: assetContact.flatMap((item) => item.createdBy).flat()[0] || null,
    //     };
    //   }
    // });
  };

  const memorizedFacilityCombinedData = useMemo(
    () => memorizedAssetData(componentByContactData),
    [componentByContactData, searchKey],
  );

  //!------------------------------ End Seconf part of the query ----------------------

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
      sortField: "name",
      sortOrder: 1,
      filters: {},
      orderByColumn: ["name"],
    });

    Refetch();
  };
  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };
  const onFilterApplyClick = (e: any) => {
    if (e && e.constraints && e.constraints.constraints && e.constraints.constraints.length > 0) {
      let _searchKey = e.constraints.constraints[0].value;

      let searchType = e.constraints.constraints[0].matchMode.toUpperCase();
      if (searchType === "STARTSWITH") {
        searchType = "STARTS_WITH";
      }

      if (searchType === "ENDSWITH") {
        searchType = "ENDS_WITH";
      }

      if (searchType === "CONTAINS") {
        searchType = "MATCHES";
      }
      setselectSearchType(searchType);
      setColumnSearchKey(_searchKey);

      refColumnSearchField.current = e.field + "_" + searchType;

      assetRefetch();
    } else {
      // Handle the case where constraints are not available or do not have the expected structure.
      console.error("Invalid filter constraints:", e);
    }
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
        onClick={() => options.filterClearCallback}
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
        filter
        filterField={col.field}
        filterMatchModeOptions={matchModes}
        onFilterApplyClick={onFilterApplyClick}
        onFilterClear={handleReset}
        showFilterOperator={false}
        filterPlaceholder={t("Search")}
        filterClear={filterClearTemplate}
        filterApply={filterApplyTemplate}
        showAddButton={false}
        body={col.field === "tag" ? tagTemplate : null}
      />
    );
  });
  const countTemplate = () => {
    const counts = t("Showing {first} to {last} of {totalRecords} records");
    return AssetLoading === true ? "Loading..." : counts;
  };
  const onColumnToggle = (event: any) => {
    let selectedColumns = event.value;
    let orderedSelectedColumns = columns.filter((col) =>
      selectedColumns.some((sCol: { field: string }) => sCol.field === col.field),
    );
    setSelectedColumns(orderedSelectedColumns);
  };
  // memorizedFacilityCombinedData
  // memorizedLocationData
  //! ---------------- Changing Data in order to wich filter selected -------

  let wholeData: any; // or the type of memorizedLocationData or memorizedFacilityCombinedData
  let totalCount: any;
  if (Array.isArray(lazyParams.orderByColumn)) {
    // If orderByColumn is an array, you need to handle it appropriately
    // For example, you might want to access its elements or handle the case differently
    // Here, I'm simply assuming you want to use the first element of the array
    if (lazyParams.orderByColumn[0] == "name" || searchKey == "name") {
      wholeData = memorizedLocationData;
      totalCount = AssetData?.assetServerComponentsAggregate?.count;
    } else {
      wholeData = memorizedFacilityCombinedData;
      //totalCount = AssetData?.assetServerComponentsAggregate?.count;
    }
  } else {
    // If orderByColumn is a string
    if (lazyParams.orderByColumn == "name" || searchKey == "name") {
      wholeData = memorizedLocationData;
    } else {
      wholeData = memorizedFacilityCombinedData;
    }
  }

  return (
    <>
      {locationQueryLoading ? (
        <SignumLoading />
      ) : (
        <>
          <div className="card">
            <AssetCompAdvanceSearch
              handleGlobalReset={handleReset}
              setSearchKey={setSearchKey}
              visible={advancedSearchVisible}
              setVisible={setAdvancedSearchVisible}
            ></AssetCompAdvanceSearch>

            <SignumDataTable
              value={wholeData} //
              loading={facilityassetTypeLoading || locationQueryLoading}
              rows={lazyParams.rows} //
              tableHeader={t("Asset Component Table")} //
              handleReset={handleReset} //
              //loading={locationQueryLoading} //
              ref={dtRef} //
              onSort={onSort} //
              onPage={onPage} //
              first={lazyParams.first} //
              totalRecords={totalCount} //
              sortField={lazyParams.sortField} //
              sortOrder={lazyParams.sortOrder} //
              filterMatchModeOptions={matchModes} //
              onFilterApplyClick={onFilterApplyClick} //
              onFilterClear={handleReset} //
              currentPageReportTemplate={countTemplate()} //
              isMoreColumnShow={false}
              sortable={true}
              onColumnToggle={onColumnToggle}
              selectedColumns={selectedColumns}
              tagTemplate={tagTemplate}
              style={{ width: "100%" }}
            >
              <SignumColumnComponent
                field="name"
                header={t("Name")}
                filterField="name"
                filterMatchModeOptions={matchModes}
                onFilterApplyClick={onFilterApplyClick}
                onFilterClear={handleReset}
                sortable={true}
                style={{ with: "20%" }}
                isFilter={true}
                filter
              />
              <SignumColumnComponent
                field="createdBy"
                header={t("Created By")}
                filterField="createdBy"
                filterMatchModeOptions={matchModes}
                onFilterApplyClick
                onFilterClear={handleReset}
                style={{ with: "30%" }}
              />
              {/* <SignumColumnComponent
                field="locationName"
                header={t("Location Name")}
                filterField="locationName"
                filterMatchModeOptions={matchModes}
                onFilterApplyClick
                onFilterClear={handleReset}
                sortable={true}
                style={{ with: "50%" }}
              /> */}
              <SignumColumnComponent
                field="givenName"
                header={t("Contact")}
                filterField="givenName"
                filterMatchModeOptions={matchModes}
                onFilterApplyClick
                onFilterClear={handleReset}
                sortable={true}
                style={{ with: "50%" }}
                isFilter={true}
                filter
              />
              {columnComponents}
            </SignumDataTable>
          </div>
        </>
      )}
    </>
  );
};

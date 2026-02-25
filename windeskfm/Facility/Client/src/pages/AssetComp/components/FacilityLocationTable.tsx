import { t } from "i18next";
import { useEffect, useMemo, useState } from "react";
import { SignumDataTable } from "../../../components/SignumComponents";
import { SignumColumnComponent } from "../../../components/SignumComponents/SignumDataTable";
import { useAssetServerComponentsByContactLazyQuery } from "../../../graphql/queries/asset/assetComponentByContact.queries.general.hooks";
import { useContactsLazyQuery } from "../../../graphql/queries/facility/facilityTypesByRefId.queries.general.hooks";
import { AssetServerComponentsByContactQuery } from "../../../graphql/types/asset.generalTypes";
import useToast from "../../../hooks/useToast";

export default function FacilityLocationTable() {
  const { toast } = useToast();
  const [searchKey, setSearchKey] = useState("");

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderByColumn: ["name"],
    sortField: "createdAt",
    sortOrder: 1,
    filters: {},
  });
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
      options: null, // value for 'options'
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
  console.log("facilityData", facilityData);

  const memorizedAssetData = (res: any) => {
    if (!componentByContactData) return [];

    // Flatten the array of arrays into a single array
    const flattenedContact = Object.values(componentByContactData as AssetServerComponentsByContactQuery).flatMap(
      (component: any) => (Array.isArray(component) ? component : []),
    );
    const uniqueIds = new Set();

    // Map over the flattened array to transform each item
    const transformedContact = flattenedContact.flatMap((item: any) => ({
      id: item.id,
      name: item?.name,
      createdBy: item.createdByContacts.map((by: any) => by.name),
    }));
    console.log("transformedContact", transformedContact);

    // Process facilityData and map it to the transformed contact
    return transformedContact.map((x: any) => {
      const assetContact = facilityData.filter((item) => x.id == item.referenceId);

      if (assetContact) {
        return {
          ...x, // Assuming facilityData holds necessary properties
          itemName: assetContact.flatMap((item) => item.name).flat(), // Adjust accordingly
          createdBy: assetContact.flatMap((item) => item.createdBy).flat(), // Adjust accordingly
        };
      }
    });
  };

  const memorizedLocationData = useMemo(
    () => memorizedAssetData(componentByContactData),
    [componentByContactData, searchKey],
  );

  console.log("memorizedLocationData", memorizedLocationData);
  //! ------------------------------------

  // console.log("memorizedCombinedData", memorizedAssetData);
  return (
    <>
      <div>
        <SignumDataTable value={memorizedLocationData} rows={lazyParams.rows}>
          <SignumColumnComponent
            field="itemName"
            header={t("Name")}
            filterField="itemName"
            // filterMatchModeOptions={matchModes}
            // onFilterApplyClick
            // onFilterClear={handleReset}
            style={{ with: "30%" }}
          />
          <SignumColumnComponent
            field="createdBy"
            header={t("Created By")}
            filterField="createdBy"
            // filterMatchModeOptions={matchModes}
            // onFilterApplyClick
            // onFilterClear={handleReset}
            sortable={true}
            style={{ with: "50%" }}
          />

          <SignumColumnComponent
            field="givenName"
            header={t("Contact")}
            filterField="givenName"
            // filterMatchModeOptions={matchModes}
            // onFilterApplyClick={onFilterApplyClick}
            // onFilterClear={handleReset}
            sortable={true}
            style={{ with: "20%" }}
            isFilter={true}
            filter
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
        </SignumDataTable>
      </div>
    </>
  );
}

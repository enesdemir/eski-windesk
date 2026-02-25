import { yupResolver } from "@hookform/resolvers/yup";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import CustomLocation from "../../../components/CustomLocation/CustomLocation";
import CustomTypeGraphql from "../../../components/CustomTypeGraphql/CustomTypeGraphql";
import { SignumAdvanceSearch } from "../../../components/SignumComponents";
import useToast from "../../../hooks/useToast";
import ComponentService from "../../../services/components";
import ContactService from "../../../services/contact";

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
  code: string;
}

interface Params {
  setData: any;
  setComponentCounts: any;
  setLoadingCount: any;
  setIsSortable: any;
  setLazyParamsMain: any;
  //getComponents: (isClear?: boolean) => void;
  AssetsRefetch: (variables: any) => void;
  setSearchKey: (searchKey: string) => void;
  searchKey: string;
  advancedSearchKey: any;
  setAdvancedSearchKey: any;
  visible: boolean; //todo apply to other advance search components
  setVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

export const ComponentAdvanceSearch = ({
  setData,
  setComponentCounts,
  setLoadingCount,
  setIsSortable,
  setLazyParamsMain,
  searchKey,
  setSearchKey,
  //getComponents,
  AssetsRefetch,
  advancedSearchKey,
  setAdvancedSearchKey,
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

  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const [selectedType, setSelectedType] = useState("");
  const [selectedSpace, setSelectedSpace] = useState("");
  const [contacts, setContacts] = useState<Node[]>([]);
  const [selectedCreatedBy, setSelectedCreatedBy] = useState("");
  const [searchTypeData, setSearchTypeData] = useState<{ labels: []; filters: {}; relationName: string }>({
    labels: [],
    filters: {},
    relationName: "",
  });
  const [searchSpaceData, setSearchSpaceData] = useState<{ labels: []; filters: {}; relationName: string }>({
    labels: [],
    filters: {},
    relationName: "",
  });
  const [searchCreatedByData, setSearchCreatedByData] = useState<{ labels: []; filters: {}; relationName: string }>({
    labels: [],
    filters: {},
    relationName: "",
  });
  const [isReset, setIsReset] = useState<boolean>(false);
  const [toggle, setToggle] = useState<boolean>(false);
  const [globalFilterValue, setGlobalFilterValue] = useState(""); //todo apply to other advance search components

  const schema = yup.object({});

  const {
    formState: { errors, isDirty },
    control,
    reset,
  } = useForm({
    defaultValues: {},
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    setSearchTypeData((prevState) => ({ ...prevState, filters: { ...prevState.filters, id: Number(selectedType) } }));
  }, [selectedType]);

  useEffect(() => {
    setSearchSpaceData((prevState) => ({
      ...prevState,
      filters: { ...prevState.filters, id: selectedSpace.toString() },
    }));
  }, [selectedSpace]);

  useEffect(() => {
    setSearchCreatedByData((prevState) => ({
      ...prevState,
      filters: { ...prevState.filters, id: selectedCreatedBy.toString() },
    }));
  }, [selectedCreatedBy]);

  useEffect(() => {
    getContact();
    getRelation();
  }, [isReset]);

  // CretaedBy Search

  const getContact = async () => {
    ContactService.findAll({ page: 1, limit: 1000, orderBy: "ASC", orderByColumn: ["email"] }).then((res) => {
      let temp = res.data.children.map((child: any) => ({
        email: child.email,
        key: child.key,
        id: child.id,
      }));
      setContacts(temp);
    });
  };

  const handleKeyDownContact = async (e: any) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await e.target.value;
      // console.log(_searchKey);
      ContactService.findSearchByColumn({
        page: 1,
        limit: 100,
        orderBy: "ASC",
        orderByColumn: "email",
        searchColumn: "email",
        searchString: _searchKey,
        searchType: "CONTAINS",
      })
        .then((response) => {
          // console.log(response.data);
          setContacts(
            response.data.children.map((child: any) => ({
              email: child.email,
              key: child.key,
              id: child.id,
            })),
          );

          _searchKey = "";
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

  const handleChangeContact = (e: any) => {
    if (e.target.value === "") {
      getContact();
    }
  };

  const filterTemplateCreatedBy = (event: any, options: any) => {
    return (
      <span className="p-input-icon-left" style={{ width: "100%" }} id="SearchInputSpan">
        <i className="pi pi-search" id="SearchInputI" />
        <InputText
          id="SearchInputInputText"
          style={{ width: "100%" }}
          onKeyDown={handleKeyDownContact}
          onChange={handleChangeContact}
          placeholder={t("Search")}
        />
      </span>
    );
  };

  // Get Relation Info and set to state

  const getRelation = () => {
    ComponentService.getRelation().then((res) => {
      res.data.forEach((item: any) => {
        if (item.type === "Type" && item.relationName === "PARENT_OF") {
          delete item.type;
          // console.log(item, "item")
          setSearchTypeData(item);
        }
        if (item.type === "FacilityStructure" && item.relationName === "LOCATED_IN") {
          delete item.type;
          setSearchSpaceData(item);
        }
        if (item.type === "Contact" && item.relationName === "CREATED_BY") {
          delete item.type;
          setSearchCreatedByData(item);
        }
      });
    });
  };

  // console.log(searchTypeData, "serach type data")
  const handleRelationalReset = async () => {
    setSelectedType("");
    setSelectedSpace("");
    setSelectedCreatedBy("");
    reset({});
    setAdvancedSearchKey([]);
    //getComponents(true);
    AssetsRefetch({
      options: {
        limit: 10,
        offset: 0,
        sort: [{ createdAt: "DESC" }],
      },
      where: {
        isDeleted: false,
      },
    });
    setIsReset(true);
    setToggle(!toggle);
  };

  const handleRelationalSearch = async () => {
    let tempAdvancedSearchKey = JSON.parse(JSON.stringify(advancedSearchKey));

    if (selectedType !== "") {
      tempAdvancedSearchKey.push(searchTypeData);
      setAdvancedSearchKey(tempAdvancedSearchKey);
    }
    if (selectedSpace !== "") {
      tempAdvancedSearchKey.push(searchSpaceData);
      setAdvancedSearchKey(tempAdvancedSearchKey);
    }
    if (selectedCreatedBy !== "") {
      tempAdvancedSearchKey.push(searchCreatedByData);
      setAdvancedSearchKey(tempAdvancedSearchKey);
    }

    setLoadingCount(true);
    setIsSortable(false);

    AssetsRefetch({
      options: {
        limit: 10,
        offset: 0,
        sort: [{ createdAt: "DESC" }],
      },
      where: {
        isDeleted: false,
        OR: tempAdvancedSearchKey,
      },
    });

  };

  // General Search

  const handleGlobalSearch = async (event: any) => {
    if (event.key === "Enter" || event.type === "click") {
      //todo apply to other advance search components
      event.preventDefault();
      let _searchKey = await event.target.value;
      if (_searchKey !== "" || globalFilterValue !== "") {
        //todo apply to other advance search components
        // setSearchKey(_searchKey);
        setSearchKey(globalFilterValue); //todo apply to other advance search components

        setLoadingCount(true);
        setIsSortable(false);
        ComponentService.getSearchTotalCounts({
          searchString: globalFilterValue, //todo apply to other advance search components
        }).then((response) => {
          setComponentCounts(response.data.totalCount);
          setLoadingCount(false);
        });

        ComponentService.findSearch({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
          searchString: globalFilterValue, //todo apply to other advance search components
        })
          .then((response) => {
            setData(response.data.children);
            _searchKey = "";
            setGlobalFilterValue(""); //todo apply to other advance search components
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
          });
      } else if ((event.key === "Enter" || event.type === "click") && event.target.value === "") {
        //todo apply to other advance search components
        handleGlobalReset();
      }
    }
  };

  const handleGlobalReset = async () => {
    setGlobalFilterValue(""); //todo apply to other advance search components
    setSearchKey("");

    setLoadingCount(true);
    setIsSortable(false);
    ComponentService.getComponentCounts().then((response) => {
      setComponentCounts(response.data.totalCount);
      setLoadingCount(false);

      setLazyParamsMain({
        first: 0,
        rows: 10,
        page: 0,
        sortField: null || undefined,
        sortOrder: null,
        filters: {},
      });
    });

    ComponentService.findAll({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : [],
    })
      .then((response) => {
        setData(response.data.children);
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

  const relationalSearch = () => {
    return (
      <>
        <div className="field col-12 md:col-3" id="TypesBox">
          <CustomTypeGraphql
            fieldLabel="Component Type"
            name="type"
            placeholder={t("Select Type")}
            control={control}
            errors={errors}
            setSelectedType={setSelectedType}
            className=""
            superSet={"All"}
          />
        </div>

        <div className="field col-12 md:col-3" id="SpaceBox">
          <CustomLocation
            fieldLabel={t("Location")}
            name="location"
            placeholder={t("Select Location")}
            control={control}
            errors={errors}
            setSelectedSpace={setSelectedSpace}
            className=""
            toggle={toggle}
          />
        </div>

        <div className="field col-12 md:col-3" id="CreatedByBox">
          <h5 style={{ marginBottom: "0.5em" }} id="CreatedByTitle">
            {t("Created By")}
          </h5>
          <Dropdown
            id="CreatedByDropdown"
            value={selectedCreatedBy}
            options={contacts}
            optionLabel="email"
            optionValue="id"
            onChange={(e) => {
              setSelectedCreatedBy(e.value);
            }}
            filter
            filterTemplate={filterTemplateCreatedBy}
            placeholder=""
            style={{ width: "100%" }}
            emptyMessage={t("No Data Found")}
          />
        </div>
      </>
    );
  };

  return (
    <div id="SearchComponentsBox">
      <SignumAdvanceSearch
        handleGlobalSearch={handleGlobalSearch}
        handleGlobalReset={handleGlobalReset}
        relationalSearch={relationalSearch()}
        globalFilterValue={globalFilterValue} //todo apply to other advance search components
        setGlobalFilterValue={setGlobalFilterValue}
        visible={visible} //todo apply to other advance search components
        setVisible={setVisible}

        handleRelationalSearch={handleRelationalSearch}
        handleRelationalReset={handleRelationalReset}
        isRelationalSearch={true} //
      />
    </div>
  );
};

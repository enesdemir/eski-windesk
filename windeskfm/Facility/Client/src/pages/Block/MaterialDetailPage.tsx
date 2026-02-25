import { FilterMatchMode } from "primereact/api";
import { Divider } from "primereact/divider";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

// import PurchasingForm from "../forms/PurchasingForm";
// import RequestForm from "../forms/MaterialForm";
import useToast from "../../hooks/useToast";
// import PurchasingFormEdit from "../forms/PurchasingFormEdit";
import BlockService from "../../services/block";
// import SAPService from "../../services/sat";
import TypesService from "../../services/types";
import { MaterialAddTable, MaterialSubmitTable } from "./components";
import { QueryForm } from "./forms/QueryForm";
import { RequestFormEdit } from "./forms/RequestFormEdit";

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

  className: string;
  canDelete: boolean;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  realm: string;
  children: Node[];
}

interface PurchasingNode {
  id?: string;
  topic: string;
  orderType: string;
  requesting: string;
  requesterName: string;
  orderTime: string;
  description: string;
  status?: string;
  documentNo: string;
  className?: string;
  canDelete?: boolean;
  isActive?: boolean;
  isDeleted?: boolean;
  etNumber?: string;
  key?: string;
}
interface IColumn {
  field: string;
  header: string;
}

interface Params {
  setSelectedTypes?: any;
  children?: any;
  isToolbarActive?: boolean;
  showPurchasingForm?: boolean;
  setShowPurchasingForm?: any;
  requestIdProp?: string;
  setActiveIndex?: any;
  purchasingEdit?: boolean;
  setRequestEdit?: any;
}

export const MaterialDetailPage = React.forwardRef(
  (
    {
      children,
      setSelectedTypes,
      isToolbarActive = true,
      showPurchasingForm,
      setShowPurchasingForm,
      requestIdProp,
      setActiveIndex,
      purchasingEdit,
      setRequestEdit,
    }: Params,
    ref: React.Ref<any>,
  ) => {
    const [lazyParams, setLazyParams] = useState({
      first: 0,
      rows: 10,
      page: 0,
      sortField: null || undefined,
      sortOrder: 1,
      filters: {},
    });

    // let emptyMaterial = {
    //   id: "",
    //   purGroup: "",
    //   itemCat: "",
    //   material: "",
    //   quantity: "",
    //   preqPrice: "",
    //   currency: "",
    //   shortText: "",
    //   componentName: "",
    // };
    const columns: any = [
      // { field: 'features', header: 'Features' },
    ];

    const { t } = useTranslation(["common"]);
    const { toast } = useToast();
    const [materialsData, setMaterialsData] = useState<Node[]>([]);
    // const [isUpdate, setIsUpdate] = useState<boolean>(false);
    // const [editDia, setEditDia] = useState<boolean>(false);
    // const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
    // const [selectedNodeId, setSelectedNodeId] = useState<any>("");
    // const [material, setMaterial] = useState(emptyMaterial);
    // const [delDia, setDelDia] = useState<boolean>(false);
    const [materialCounts, setMaterialCounts] = useState(0);
    const [isSortable, setIsSortable] = useState<boolean>(true);
    const [searchKey, setSearchKey] = useState("");
    const [loading, setLoading] = useState<boolean>(false);
    const dtRef = useRef<any>(null);
    const [isClear, setIsClear] = useState<boolean>(false); //will be added
    const [selectedColumn, setSelectedColumn] = useState<string>(""); //will be added
    // const [selectedData, setSelectedData] = useState(null);
    const [loadingCount, setLoadingCount] = useState<boolean>(false); //will be added
    const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
    // const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
    const [columnSearchKey, setColumnSearchKey] = useState<string>("");
    const [searchType, setSearchType] = useState<string>("");
    // const [submitted, setSubmitted] = useState(false);
    const [addDia, setAddDia] = useState(false);
    const [purchasingId, setpurchasingId] = useState(requestIdProp);
    // const [status, setStatus] = useState("");
    const [requestData, setRequestData] = useState<PurchasingNode>({
      id: "",
      topic: "",
      orderType: "",
      requesting: "",
      requesterName: "",
      orderTime: "",
      description: "",
      status: "",
      documentNo: "",
      etNumber: "",
    });

    const [selectedMaterial, setSelectedMaterial] = useState([]);
    const [unselectedMaterial, setUnselectedMaterial] = useState([]);

    const [allMaterialsList, setAllMaterialsList] = useState([]);
    const [selectedQueryType, setSelectedQueryType] = useState<any>("");
    const [selectedQueryMaterial, setSelectedQueryMaterial] = useState<any>("");
    const [materialStatus, setMaterialStatus] = useState<any>("");

    const matchModes = [
      { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
      { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
      { label: t("Contains"), value: FilterMatchMode.CONTAINS },
    ];

    useEffect(() => {
      getMaterials();
      // setSelectedData(null);
    }, [lazyParams]);

    useEffect(() => {
      getMaterials();
      setMaterialsData(materialsData);
    }, [purchasingId]);

    useEffect(() => {
      setSelectedColumns([]);
    }, []);

    useEffect(() => {
      console.log("requestIdProp", requestIdProp);
    }, [requestIdProp]);

    useEffect(() => {
      getRequestMaterials(purchasingId);
    }, []);

    const sortable = (count: number) => {
      if (count > 10000) {
        setIsSortable(false);
      } else {
        setIsSortable(true);
      }
    };

    const getMaterials = () => {
      if (searchKey === "" && selectedColumn === "") {
        if (!isClear) {
          setLoading(true);
        }

        if (purchasingId !== "") {
          setLoading(true);
          setLoadingCount(true);
          BlockService.findMaterials(
            {
              page: lazyParams.page + 1,
              limit: lazyParams.rows,
              orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
              orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : addDia ? ["createdAt"] : ["name"],
            },
            purchasingId,
          )
            .then((res) => {
              // let temp = res.data.children?.map((child: any) => ({
              //   ...child,
              // }));
              // setMaterialsData(temp);
              setMaterialCounts(res.data.totalCount);
              setRequestData(res.data);
              if (res.data.status === "Yeni") {
                //todo check if it works with is not "Yeni" status

                setRequestEdit(true);
              }
              setLoading(false);
              setLoadingCount(false);
              setMaterialStatus(res.data.status);
            })
            .catch((err) => {
              toast?.current?.show({
                severity: "error",
                summary: "Error",
                detail: err.response ? err.response.data.message : err.message,
                life: 2000,
              });
              setLoading(false);
            });
        } else {
          setLoading(false);
        }
      } else if (searchKey === "" && selectedColumn !== "") {
        setLoadingCount(true);
        setIsSortable(false);
        setLoading(true);

        TypesService.findSearchByColumnOrder({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
          searchColumn: selectedColumn,
          searchString: columnSearchKey,
          searchType: searchType,
          searchedStringTotalCount: materialCounts,
        })
          .then((response: any) => {
            // setData(response.data.children);
            // setMaterialsData(response.data.children);
            setLoading(false);
            setLoadingCount(false);
            sortable(materialCounts);
          })
          .catch((err: any) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 2000,
            });
            setLoading(false);
          });
      } else {
        setLoadingCount(true);
        setIsSortable(false);
        setLoading(true);

        TypesService.findSearchOrder({
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
          searchString: searchKey,
          searchedStringTotalCount: materialCounts,
        })
          .then((response) => {
            // setData(response.data.children);
            // setMaterialsData(response.data.children);
            setLoading(false);
            setLoadingCount(false);
            sortable(materialCounts);
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 2000,
            });
            setLoading(false);
          });
      }
    };

    // const handleReset = async () => {
    //   if (dtRef.current !== null) {
    //     dtRef.current.reset();
    //   }

    //   setIsClear(true);
    //   setSearchKey("");

    //   setLoadingCount(true);
    //   setIsSortable(false);
    //   TypesService.getTypeCounts().then((response) => {
    //     setMaterialCounts(response.data.totalCount);
    //     sortable(response.data.totalCount);
    //     setLoadingCount(false);

    //     setLazyParams({
    //       first: 0,
    //       rows: 10,
    //       page: 0,
    //       // orderBy: "ASC",
    //       // orderByColumn: ["email"],
    //       sortField: null || undefined,
    //       sortOrder: 1,
    //       filters: {},
    //     });

    //     setSelectedColumn("");
    //   });
    //   setLoading(true);
    //   TypesService.findAll({
    //     page: lazyParams.page + 1,
    //     limit: lazyParams.rows,
    //     orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
    //     orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : [],
    //   })
    //     .then((response) => {
    //       // setData(response.data.children);
    //       // setMaterialsData(response.data.children)
    //       setLoading(false);
    //     })
    //     .catch((err) => {
    //       toast?.current?.show({
    //         severity: "error",
    //         summary: t("Error"),
    //         detail: err.response ? err.response.data.message : err.message,
    //         life: 2000,
    //       });
    //       setLoading(false);
    //     });
    // };

    // const handleApproval = async () => {
    //   let params = {
    //     status: "onay bekliyor",
    //   };
    //   await SAPService.updateApproval(purchasingId, params)
    //     .then(async (res) => {
    //       getMaterials();
    //       toast?.current?.show({
    //         severity: "success",
    //         summary: t("Successful"),
    //         detail: t("Submit to the approval"),
    //         life: 3000,
    //       });
    //     })
    //     .catch((err) => {
    //       toast?.current?.show({
    //         severity: "error",
    //         summary: t("Error"),
    //         detail: err.response ? err.response.data.message : err.message,
    //         life: 2000,
    //       });
    //     });
    // };

    // const handleRequest = () => {
    //   SAPService.sendRequest(purchasingId)
    //     .then((res) => {
    //       getMaterials();
    //       toast?.current?.show({
    //         severity: "success",
    //         summary: t("Successful"),
    //         detail: res.data,
    //         life: 3000,
    //       });
    //     })
    //     .catch((err) => {
    //       toast?.current?.show({
    //         severity: "error",
    //         summary: t("Error"),
    //         detail: err.response ? err.response.data.message : err.message,
    //         life: 2000,
    //       });
    //     });
    // };

    const getRequestMaterials = (headerId: any) => {
      BlockService.getMaterialsOfRequest(headerId, {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
      })
        .then((res) => {
          setMaterialsData(
            res.data.children.map((material: any) => {
              return {
                Matnr: material.type_code,
                Lgort: material.storage,
                Labst: material.stock,
                Charg: material.description,
                Quantity: material.quantity || 1, //? quantity ? Quantity
                materialId: material.materialId,
                type_code: material.type_code,
                type: material.type,
                status: material.status,
                id: material?.id, //?
              };
            }),
          );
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

    return (
      <div className="grid crud-demo">
        <div className="col-12">
          <div>
            {requestData?.orderType ? (
              <RequestFormEdit
                requestData={requestData}
                purchasingId={purchasingId}
                purchasingEdit={purchasingEdit}
                setActiveIndex={setActiveIndex}
                materialStatus={materialStatus}
                setMaterialStatus={setMaterialStatus}
              />
            ) : (
              <div></div>
            )}
          </div>
          <Divider type="dashed" />

          {/* //?------------------------------------------------------------------ */}

          <QueryForm // the form that we can query by type code (Query By Super Set)
            setAllMaterialsList={setAllMaterialsList}
            loading={loading}
            setLoading={setLoading}
            setSelectedQueryType={setSelectedQueryType}
            selectedQueryType={selectedQueryType}
            setSelectedQueryMaterial={setSelectedQueryMaterial}
          />

          {/* //?------------------------------------------------------------------ */}

          <MaterialAddTable
            allMaterialsList={allMaterialsList}
            setAllMaterialsList={setAllMaterialsList}
            selectedMaterial={selectedMaterial}
            setSelectedMaterial={setSelectedMaterial}
            loading={loading}
            setLoading={setLoading}
            unselectedMaterial={unselectedMaterial}
            setUnselectedMaterial={setUnselectedMaterial}
            selectedQueryType={selectedQueryType}
            selectedQueryMaterial={selectedQueryMaterial}
            materialStatus={materialStatus}
            submitMaterialsData={materialsData}
          />

          <MaterialSubmitTable
            selectedMaterial={selectedMaterial}
            // setSelectedMaterial={setSelectedMaterial}
            unselectedMaterial={unselectedMaterial}
            setUnselectedMaterial={setUnselectedMaterial}
            headerId={requestIdProp}
            materialStatus={materialStatus}
            setMaterialStatus={setMaterialStatus}
            materialsData={materialsData}
            setMaterialsData={setMaterialsData}
            getRequestMaterials={getRequestMaterials}
            getMaterials={getMaterials}
          />
        </div>
      </div>
    );
  },
);

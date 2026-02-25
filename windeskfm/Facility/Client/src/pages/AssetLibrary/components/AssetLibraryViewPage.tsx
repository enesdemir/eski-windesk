import { t } from "i18next";
import { Button } from "primereact/button";
import { DataView, DataViewLayoutOptions } from "primereact/dataview";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import { SignumGeneralDialog, SignumLoading } from "../../../components/SignumComponents";
import useToast from "../../../hooks/useToast";
import TypesService from "../../../services/types";
import { AssetLibTypeAdvanceSearch } from "./AssetLibTypeAdvanceSearch";
import { DocumentsAssetLib } from "./DocumentsAssetLib";
import { MaintenancePlanAssetLib } from "./MaintenancePlanAssetLib";
import bgHeader from "../../../../public/images/assetLibrary/diamond-landing-bg-header.svg";


const AssetLibraryViewPage = () => {
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const category = new URLSearchParams(location.search).get("category");
  useEffect(() => {
    setLoading(true);
    const categoryString = category || "";

    TypesService.findAll({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : [],
      superSet: categoryString,
    })
      .then((response) => {
        setProducts(response.data.children);
        setLoading(false);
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
  }, []);
  const [Products, setProducts] = useState<any[]>([]);
  const [layout, setLayout] = useState<"grid" | "list">("grid"); // Update the type of layout state
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null); // Added state for the selected product
  const [visible, setVisible] = useState(false);
  const [docDetailVisible, setDocDetailVisible] = useState(false);
  const [flag, setFlag] = useState(false);
  const [flagDoc, setFlagDoc] = useState(false);
  const [selectedDocUrl, setSelectedDocUrl] = useState<any>("");
  const [selectedDoc, setSelectedDoc] = useState<any>("");
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 1000,
    page: 0,
    // orderBy: "ASC",
    orderByColumn: ["name"],
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });

  const { toast } = useToast();

  const openViewImage = (url: any) => {
    setDocDetailVisible(true);
    setSelectedDocUrl(url);
  };

  const openViewDocument = (doc: any, url: any) => {
    setDocDetailVisible(true);
    setSelectedDoc(doc);
    setSelectedDocUrl(url);
  };
  //   ---------------------------------------------------------------------------------------LIST
  const listItem = (product: any) => {
    return (
      <>
        {loading ? (
          <SignumLoading></SignumLoading>
        ) : (
          <div className="col-12">
            <div
              className="flex flex-column xl:flex-row xl:align-items-start p-4 gap-4"
              style={{ cursor: "pointer" }}
              onClick={(e) => {
                setSelectedProduct(product);
                setVisible(true);
              }}
            >
              {product?.images && product?.images?.length > 0 ? (
                <img
                  className="shadow-2 block xl:block mx-auto border-round bg-contain"
                  src={product?.images?.filter((image: any) => image.main === true)[0]?.url}
                  style={{ objectFit: "contain" }}
                  width="150" // Set a maximum width
                  height="150" // Set a maximum height
                  alt=""
                />
              ) : (
                <img
                  className=" shadow-2 block xl:block mx-auto border-round"
                  src={
                    "https://png.pngtree.com/png-vector/20190828/ourlarge/pngtree-flat-setting-gear-icon-vector-png-image_1706335.jpg"
                  }
                  style={{ objectFit: "contain" }}
                  width="150" // Set a maximum width
                  height="150"
                  alt=""
                />
              )}

              <div className="flex flex-column sm:flex-row justify-content-between align-items-center xl:align-items-start flex-1 gap-4">
                <div className="flex flex-column align-items-center sm:align-items-start gap-3">
                  <div className="text-2xl font-bold text-900">{product.name}</div>

                  <div className="flex align-items-center gap-3">
                    <span className="flex align-items-center gap-2">
                      <i className="pi pi-tag"></i>
                      <span className="font-semibold">{t(product.superSet)}</span>
                    </span>
                  </div>
                </div>
                <div className="flex sm:flex-column align-items-center sm:align-items-end gap-3 sm:gap-2"></div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  };
  //   -------------------------------------------------------------------------GRID
  const gridItem = (product: any) => {
    return (
      <>
        {loading ? (
          <SignumLoading></SignumLoading>
        ) : (
          <div className="col-12 sm:col-6 lg:col-12 xl:col-2 p-2">
            <div
              className="p-4 border-1 surface-border surface-card border-round"
              style={{ cursor: "pointer", height: "340px" }}
              onClick={(e) => {
                setSelectedProduct(product);
                setVisible(true);
              }}
            >
              <div className="flex flex-wrap align-items-center justify-content-between gap-2">
                <div className="flex align-items-center gap-2">
                  <i className="pi pi-tag"></i>
                  <span className="font-semibold">{t(product.superSet)}</span>
                </div>
              </div>
              <div className="flex flex-column align-items-center gap-3 py-5">
                {product?.images && product?.images?.length > 0 ? (
                  <img
                    className="shadow-2 block xl:block mx-auto border-round bg-contain"
                    src={product?.images?.filter((image: any) => image.main === true)[0]?.url}
                    style={{ objectFit: "contain" }}
                    width="150" // Set a maximum width
                    height="150" // Set a maximum height
                  />
                ) : (
                  <img
                    className=" shadow-2 block xl:block mx-auto border-round"
                    src={
                      "https://png.pngtree.com/png-vector/20190828/ourlarge/pngtree-flat-setting-gear-icon-vector-png-image_1706335.jpg"
                    }
                    style={{ objectFit: "contain" }}
                    width="150" // Set a maximum width
                    height="150"
                  />
                )}
                <div className="text-base font-bold">{product.name}</div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  };
  const itemTemplate = (product: any, layout: "grid" | "list") => {
    if (!product) {
      return;
    }

    if (layout === "list") return listItem(product);
    else if (layout === "grid") return gridItem(product);
  };
  const header = () => {
    return (
      <div className="flex justify-content-end">
        <DataViewLayoutOptions layout={layout} onChange={(e) => setLayout(e.value as "grid" | "list")} />
      </div>
    );
  };

  const handleClick = () => {
    setFlag(!flag); // Toggle the value of flag (true to false, or false to true)
    if (flagDoc === true) {
      setFlagDoc(!flagDoc);
    }
  };
  const handleClickDoc = () => {
    setFlagDoc(!flagDoc); // Toggle the value of flag (true to false, or false to true)
    if (flag === true) {
      setFlag(!flag);
    }
  };
  const openNewTab = () => {
    // Replace 'your-url-here' with the URL of the page you want to open in the new tab
    {
      selectedProduct?.superSet === "Component" && window.open(`/asset-components/?type=${selectedProduct?.id}`);
      // Focus on the new tab (optional)
    }
    {
      selectedProduct?.superSet === "Spare" && window.open(`/spares/?type=${selectedProduct?.id}`);
      // Focus on the new tab (optional)
    }
    {
      selectedProduct?.superSet === "Resource" && window.open(`/Resource/?type=${selectedProduct?.id}`);
      // Focus on the new tab (optional)
    }
    //DEPLOYMENT BUG'INDA "Nested block is redundant" UYARISI İÇİN AŞAĞIDAKİ BLOĞA ÇEVİREBİLİRİZ
    // if (selectedProduct?.superSet === "Component") {
    //   window.open(`/asset-components/?type=${selectedProduct?.id}`);
    //   // Focus on the new tab (optional)
    // } else if (selectedProduct?.superSet === "Spare") {
    //   window.open(`/spares/?type=${selectedProduct?.id}`);
    //   // Focus on the new tab (optional)
    // } else if (selectedProduct?.superSet === "Resource") {
    //   window.open(`/Resource/?type=${selectedProduct?.id}`);
    //   // Focus on the new tab (optional)
    // }
  };
  // Assuming `selectedProduct.id` contains the value you want to search for
  //const searchTerm = selectedProduct.id;
  // const matchingDocument = selectedProduct?.documents?.find(
  //   (document: { name: string }) => document?.name === `${selectedProduct?.id}`,
  // );

  const matchingDocument =
    selectedProduct?.documents && Array.isArray(selectedProduct.documents) && selectedProduct.documents.length > 0
      ? selectedProduct?.documents.filter((doc: { name: string }) => doc.name === `${selectedProduct?.id}`)
      : null;
  //----------------------------- Search ---------------
  const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);
  const [searchKey, setSearchKey] = useState("");
  const dtRef = useRef<any>(null);

  const handleReset = async () => {
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }
  };
  const [typeCounts, setTypeCounts] = useState(0);
  const [loadingCount, setLoadingCount] = useState<boolean>(false); //will be added
  const [isSortable, setIsSortable] = useState<boolean>(true);

  const sortable = (count: number) => {
    if (count > 10000) {
      setIsSortable(false);
    } else {
      setIsSortable(true);
    }
  };

  return (
    <>
      <div className="card">
        <AssetLibTypeAdvanceSearch
          categoryString={category}
          setData={setProducts}
          setItemCounts={setTypeCounts}
          setLoadingCount={setLoadingCount}
          setIsSortable={setIsSortable}
          getItems={AssetLibraryViewPage}
          sortable={sortable}
          handleGlobalReset={handleReset}
          setTypeCounts={setTypeCounts}
          lazyParams={lazyParams}
          setSearchKey={setSearchKey}
          visible={advancedSearchVisible}
          setVisible={setAdvancedSearchVisible}
        />
        <DataView value={Products} itemTemplate={itemTemplate} layout={layout} header={header()} loading={loading} />
      </div>
      <SignumGeneralDialog
        show={visible}
        setShow={setVisible}
        onHide={() => {
          setFlag(false);
          setFlagDoc(false);
          setVisible(false);
        }}
        dialogStyle={{
          width: "94rem",
          height: "80rem",
          backgroundImage: `url(${bgHeader})`,
          backgroundPosition: "top",
        }}
      >
        {selectedProduct && (
          <>
            <div style={{ height: "25px" }}></div>
            <div
              style={{
                height: "27rem",
                backgroundSize: "cover",
                backgroundImage: `url(${bgHeader})`,
              }}
            >
              <div className="grid">
                <div className="col-8" style={{ color: "white" }}>
                  <div className=" align-content-center	">
                    <h2 className="flex align-items-cente ml-5 mt-5">{selectedProduct?.name}</h2>
                    <h5 className="flex align-items-cente ml-5">
                      {t("Category")}: {t(selectedProduct?.superSet)}
                    </h5>
                    <h5 className="flex align-items-cente ml-5">Id: {selectedProduct?.id}</h5>
                  </div>
                </div>

                <div className="col-4 flex justify-content-center align-items-center">
                  {selectedProduct?.images && selectedProduct?.images?.length > 0 ? (
                    <img
                      className=" shadow-2 block xl:block mx-auto border-round bg-contain"
                      src={selectedProduct?.images?.filter((image: any) => image.main === true)[0]?.url}
                      style={{ objectFit: "contain" }}
                      width="200px" // Set a maximum width
                      height="200px" // Set a maximum height
                      alt=""
                    />
                  ) : (
                    <img
                      className="  shadow-2 block xl:block mx-auto border-round"
                      src={
                        "https://png.pngtree.com/png-vector/20190828/ourlarge/pngtree-flat-setting-gear-icon-vector-png-image_1706335.jpg"
                      }
                      style={{ objectFit: "contain" }}
                      width="200px" // Set a maximum width
                      height="200px"
                      alt=""
                    />
                  )}
                </div>
              </div>
              {/* -------------------------------------------------------------- */}
              <div style={{ height: "25px" }}></div>
              {/* --------------------------------------------------------BUTTONS */}
              <div className="flex flex-column justify-content-center ml-5 mr-5">
                <div className="grid">
                  {/* {console.log("selectedProduct?.superSet", selectedProduct?.superSet)} */}
                  <div className="col-4 flex flex-column justify-content-center">
                    {selectedProduct?.superSet === "Component" && (
                      <Button onClick={openNewTab} style={{ display: "flex", justifyContent: "center" }}>
                        <p className="text-center">{t("Component List")}</p>
                      </Button>
                    )}
                    {selectedProduct?.superSet === "Spare" && (
                      <Button onClick={openNewTab} style={{ display: "flex", justifyContent: "center" }}>
                        <p className="text-center">{t("Spare List")}</p>
                      </Button>
                    )}
                    {selectedProduct?.superSet === "Resource" && (
                      <Button onClick={openNewTab} style={{ display: "flex", justifyContent: "center" }}>
                        <p className="text-center">{t("Resource List")}</p>
                      </Button>
                    )}
                  </div>

                  <div className=" col-4 flex flex-column justify-content-center">
                    <Button onClick={handleClick} style={{ display: "flex", justifyContent: "center" }}>
                      {t("Sample Maintenance Plan")}
                    </Button>
                  </div>

                  <div className=" col-4 flex flex-column justify-content-center">
                    <Button onClick={handleClickDoc} style={{ display: "flex", justifyContent: "center" }}>
                      {t("Documents")}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <h3>{t("Description")}</h3>
              <p>{selectedProduct?.description}</p>

              {/* <img src={selectedProduct.image} alt="Product Image" /> */}
            </div>
            <div style={{ height: "50px" }}></div>
            {/* --------------------------------------------------------------Documents */}

            {flagDoc === true && selectedProduct?.documents && selectedProduct?.documents?.length > 0 && (
              <DocumentsAssetLib
                loading={loading}
                selectedProduct={selectedProduct}
                openViewDocument={openViewDocument}
                docDetailVisible={docDetailVisible}
                setDocDetailVisible={setDocDetailVisible}
                openViewImage={openViewImage}
                selectedDocUrl={selectedDocUrl}
                selectedDoc={selectedDoc}
                matchingDocuments={matchingDocument}
              ></DocumentsAssetLib>
            )}

            {/* --------------------------------------------------------------Sample Maintenance Plan */}
            {flag === true && (
              <MaintenancePlanAssetLib
                selectedProduct={selectedProduct}
                matchingDocuments={matchingDocument}
              ></MaintenancePlanAssetLib>
            )}
          </>
        )}
      </SignumGeneralDialog>
    </>
  );
};

export default AssetLibraryViewPage;

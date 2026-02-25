import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";
import { t } from "i18next";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";

import { SignumLoading } from "@/components/SignumComponents";

interface Params {
  loading: any;
  selectedProduct: any;
  openViewDocument: any;
  docDetailVisible: any;
  openViewImage: any;
  setDocDetailVisible: any;
  selectedDocUrl: any;
  selectedDoc: any;
  matchingDocuments: any;
}
export const DocumentsAssetLib = ({
  openViewImage,
  loading,
  selectedProduct,
  openViewDocument,
  docDetailVisible,
  setDocDetailVisible,
  selectedDocUrl,
  selectedDoc,
  matchingDocuments,
}: Params) => {
  return (
    <>
      <div>
        <div className="container">
          {loading ? (
            <SignumLoading />
          ) : (
            <div className="document-list">
              {selectedProduct?.documents
                ?.filter((doc: any) => doc.name !== matchingDocuments?.[0]?.name)
                .map((doc: any, i: any) => (
                  <div
                    className="p-3 mb-3"
                    key={i}
                    style={{ background: "#F7F8F9", width: "98%", borderRadius: "8px" }}
                  >
                    <div className="grid">
                      <div className="col-3" style={{ textAlign: "center" }}>
                        {doc.url.split(".").pop() === "jpg" ||
                        doc.url.split(".").pop() === "jpeg" ||
                        doc.url.split(".").pop() === "png" ? (
                          <img
                            src={doc.url}
                            className="w-full cursor-pointer"
                            onClick={() => openViewImage(doc.url)}
                            alt=""
                          />
                        ) : null}
                        {doc.url.split(".").pop() === "pdf" ||
                        doc.url.split(".").pop() === "doc" ||
                        doc.url.split(".").pop() === "docx" ||
                        doc.url.split(".").pop() === "xlsx" ||
                        doc.url.split(".").pop() === "xls" ? (
                          <>
                            <img
                              onClick={() => openViewDocument(doc, doc.url)}
                              src={"/documentIcons/" + doc.url.split(".").pop() + ".png"}
                              className="w-6 cursor-pointer"
                              alt=""
                            />
                          </>
                        ) : null}
                      </div>
                      <div className="col-8" onClick={() => openViewImage(doc.url)}>
                        {doc.name}
                      </div>

                      {docDetailVisible && (
                        <div className="card flex justify-content-center">
                          <Dialog
                            header={t("Document")}
                            visible={docDetailVisible}
                            style={{ width: "50vw" }}
                            onHide={() => setDocDetailVisible(false)}
                          >
                            <img src={selectedDocUrl} style={{ width: "100%" }} alt="" />
                            <Button
                              onClick={(e) => {
                                e.preventDefault();
                                window.location.href = selectedDocUrl;
                              }}
                            >
                              {t("Download")}
                            </Button>
                          </Dialog>
                        </div>
                      )}
                      {docDetailVisible && (
                        <div className="card flex justify-content-center">
                          <Dialog
                            header={t("Document")}
                            visible={docDetailVisible}
                            style={{ width: "60vw" }}
                            onHide={() => setDocDetailVisible(false)}
                          >
                            <DocViewer
                              pluginRenderers={DocViewerRenderers}
                              prefetchMethod="GET"
                              documents={[
                                {
                                  uri: `${selectedDocUrl}`,
                                  //@cyntler/react-doc-viewer package requests https for doc and excel files. Example;
                                  //MINIO HTTPS OLDUĞUNDA HEPSİNİ GÖSTERECEK
                                  // uri:  "https://calibre-ebook.com/downloads/demos/demo.docx",
                                  // uri: "https://sample-videos.com/xls/Sample-Spreadsheet-10-rows.xls",
                                  fileType: `${selectedDocUrl.split(".").pop()}`, //this viewer does not show the file without seeing the type
                                  fileName: `${selectedDoc.name}`,
                                },
                              ]}
                              style={{ height: "35vw" }}
                            />
                          </Dialog>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

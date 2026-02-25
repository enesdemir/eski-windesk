import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog } from "@/components/SignumComponents";
import { SignumLoading } from "@/components/SignumComponents";
import FileViewerComponent from "@/pages/WorkOrderGraphQL/components/FileViewer/FileViewerComponent";
import ExcelViewerComponent from "@/pages/WorkOrderGraphQL/components/FileViewer/ExcelFileViewerComponent";
import { Divider } from "primereact/divider";
// import "../../styles/Detail.css";
// import "../../styles/MyWorks.css";

interface Params {
  fileData: any;
  loading?: any;
  delDia?: boolean;
  setDelDia?: React.Dispatch<React.SetStateAction<boolean>>;
  handleDeleteNodeFromTask?: any;
  showButton?: boolean;
  deleteNodeLoading?: boolean;
}

export const DocumentsForCall = ({ fileData, loading, delDia, setDelDia, handleDeleteNodeFromTask, showButton, deleteNodeLoading }: Params) => {
  const { t } = useTranslation(["common"]);

  const [visible, setVisible] = useState<boolean>(false);
  const [selectedDocUrl, setSelectedDocUrl] = useState<any>("");
  const [docVisible, setDocVisible] = useState<boolean>(false);
  const [selectedDoc, setSelectedDoc] = useState<any>("");
  const [...combinedFiles] = [...(fileData?.edges?.map((edge: any) => edge.node) || [])];

  const openViewImage = (url: any) => {
    setVisible(true);
    setSelectedDocUrl(url);
  };

  const openViewDocument = (doc: any, url: any) => {
    setDocVisible(true);
    setSelectedDoc(doc);
    setSelectedDocUrl(url);
  };

  return (
    <div className="container">
      {combinedFiles?.length > 0 && loading ? (
        <SignumLoading />
      ) : combinedFiles?.length === 0 ? (
        <> {t("Documents Not Found")} </>
      ) : (
        <div className="document-list">
          {combinedFiles?.map((doc: any, index: any) => (
            <div className="p-3 mb-3" key={index} style={{ width: "98%", borderRadius: "8px" }}>
              <div className="grid">
                <div className="col-3" style={{ textAlign: "center" }}>
                  <div onClick={() => openViewImage(doc.url)}>
                    {doc?.url?.split(".").pop() === "jpg" ||
                    doc?.url?.split(".").pop() === "jpeg" ||
                    doc?.url?.split(".").pop() === "png" ? (
                      <img src={doc.url} className="w-6 cursor-pointer" />
                    ) : null}
                  </div>
                  <div onClick={() => openViewDocument(doc, doc.url)}>
                    {doc?.url?.split(".").pop() === "docx" ||
                    doc?.url?.split(".").pop() === "xlsx" ||
                    doc?.url?.split(".").pop() === "pdf" ? (
                      <img
                        src={"/documentIcons/" + doc?.url?.split(".").pop() + ".png"}
                        className="w-6 cursor-pointer"
                      />
                    ) : null}
                  </div>
                  <div
                    onClick={(e) => {
                      e.preventDefault();
                      window.location.href = doc.url;
                    }}
                  >
                    {doc?.url?.split(".").pop() === "doc" || doc?.url?.split(".").pop() === "xls" ? (
                      <img
                        src={"/documentIcons/" + doc?.url?.split(".").pop() + ".png"}
                        className="w-6 cursor-pointer"
                      />
                    ) : null}
                  </div>

                  <div
                    onClick={(e) => {
                      e.preventDefault();
                      window.location.href = doc.url;
                    }}
                  >
                    {doc?.url?.split(".").pop() !== "doc" &&
                      doc?.url?.split(".").pop() !== "docx" &&
                      doc?.url?.split(".").pop() !== "xlsx" &&
                      doc?.url?.split(".").pop() !== "xls" &&
                      doc?.url?.split(".").pop() !== "pdf" &&
                      doc?.url?.split(".").pop() !== "jpg" &&
                      doc?.url?.split(".").pop() !== "jpeg" &&
                      doc?.url?.split(".").pop() !== "png" && (
                        <img src={"/documentIcons/" + "null-doc.png"} className="w-6 cursor-pointer" />
                      )}
                  </div>
                </div>
                <div className="col-8">{doc.name}</div>
                {/* <div className="col-1 flex justify-content-center flex-wrap">
                  <Button
                    id="DisplayItemBtn"
                    icon="pi pi-trash"
                    size="large"
                    className="p-button-rounded p-button-danger p-button-text flex  justify-content-center  mt-2"
                    aria-label="Display Item"
                    onClick={() => {
                      setSelectedDoc(doc);
                      setDelDia && setDelDia(true);
                    }}
                    title={t("Delete Document")}
                    visible={showButton === false ? false : true}
                  />
                </div> */}
              </div>
              {index < combinedFiles?.length - 1 && <Divider />}
            </div>
          ))}

          {visible && (
            <div className="card flex justify-content-center">
              <Dialog
                header={t("Document")}
                visible={visible}
                style={{ width: "95%" }}
                onHide={() => setVisible(false)}
              >
                <img src={selectedDocUrl} style={{ width: "100%" }} />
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

          {docVisible && (
            <div className="card flex justify-content-center">
              <Dialog
                header={t("Document")}
                visible={docVisible}
                style={{ width: "95%" }}
                onHide={() => setDocVisible(false)}
              >
                {selectedDocUrl.split(".").pop() === "pdf" && (
                  <DocViewer
                    pluginRenderers={DocViewerRenderers}
                    prefetchMethod="GET"
                    documents={[
                      {
                        uri: `${selectedDocUrl}`,
                        //@cyntler/react-doc-viewer package requests https for doc and excel files. Example;
                        //MINIO HTTPS OLDUĞUNDA HEPSİNİ GÖSTERECEK
                        // uri:  "https://calibre-ebook.com/downloads/demos/demo.docx",
                        // uri: "https://minio-server.ifm.gov.tr/ifm/8e4939a8-2424-4dfa-b7c4-be5edf296b03/documents/00ada456030a768103625d76fada9a0c.docx",
                        // uri: "https://sample-videos.com/xls/Sample-Spreadsheet-10-rows.xls",
                        fileType: `${selectedDocUrl.split(".").pop()}`, //this viewer does not show the file without seeing the type
                        fileName: `${selectedDoc.name}`,
                      },
                    ]}
                    style={{ width: "95%" }}
                  />
                )}

                {selectedDocUrl.split(".").pop() === "docx" && (
                  <FileViewerComponent
                    selectedFilePath={selectedDocUrl}
                    selectedFileType={selectedDocUrl.split(".").pop()}
                  />
                )}

                {selectedDocUrl.split(".").pop() === "xlsx" && (
                  <ExcelViewerComponent
                    selectedFilePath={selectedDocUrl}
                    downloadMessage={t("Document has been Downloaded.")}
                  />
                )}
              </Dialog>
            </div>
          )}
        </div>
      )}

      <SignumDeleteDialog
        delDia={delDia ?? false}
        setDelDia={setDelDia ?? (() => {})}
        handleDeleteItem={() => handleDeleteNodeFromTask(selectedDoc?.id?.toString(), selectedDoc?.labels, selectedDoc?.variableName)}
        itemName={selectedDoc?.name}
        loading={deleteNodeLoading || undefined}
      />
    </div>
  );
};

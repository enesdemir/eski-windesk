import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumGeneralDialog } from "@/components/SignumComponents";
import { SignumLoading } from "@/components/SignumComponents";
import "../../../styles/Detail.css";

interface Params {
  loading: any;
  images?: any;
  documents?: any;
  showFilesDialog: boolean;
  setShowFilesDialog: React.Dispatch<React.SetStateAction<boolean>>;
  fileType: string;
  title: string;
}
export const MaintenanceTaskScopeFilesDialog = ({
  loading,
  images,
  documents,
  showFilesDialog,
  setShowFilesDialog,
  fileType,
  title,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const [visible, setVisible] = useState<boolean>(false);
  const [selectedDocUrl, setSelectedDocUrl] = useState<any>("");
  const [docVisible, setDocVisible] = useState<boolean>(false);
  const [selectedDoc, setSelectedDoc] = useState<any>("");

  const dialogData = fileType === "image" ? images : documents;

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
    <SignumGeneralDialog show={showFilesDialog} setShow={setShowFilesDialog} title={title}>
      <div>
        {loading ? (
          <SignumLoading />
        ) : (
          <div className="document-list">
            {dialogData.map((doc: any, i: any) => (
              <div className="p-3 mb-3" key={i} style={{ background: "#F7F8F9", width: "98%", borderRadius: "8px" }}>
                <div className="grid">
                  <div className="col-3" style={{ textAlign: "center" }}>
                    {doc.url.split(".").pop() === "jpg" ||
                      doc.url.split(".").pop() === "jpeg" ||
                      doc.url.split(".").pop() === "png" ? (
                      <img src={doc.url} className="w-full cursor-pointer" onClick={() => openViewImage(doc.url)} />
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
                        />
                      </>
                    ) : null}
                  </div>
                  <div className="col-8 flex align-items-center flex-wrap">
                    <p className="text-lg">{doc.name}</p>
                  </div>

                  <SignumGeneralDialog
                    show={visible}
                    setShow={setVisible}
                    dialogStyle={{ width: "50vw" }}
                    onHide={() => setVisible(false)}
                    handleDownload={(e: any) => {
                      e.preventDefault();
                      window.location.href = selectedDocUrl;
                    }}
                  >
                    <img src={selectedDocUrl} style={{ width: "100%", height: "100%" }} />
                  </SignumGeneralDialog>

                  {docVisible && (
                    <div className="card flex justify-content-center">
                      <SignumGeneralDialog
                        show={docVisible}
                        setShow={setDocVisible}
                        dialogStyle={{ width: "60vw" }}
                        onHide={() => setDocVisible(false)}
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
                      </SignumGeneralDialog>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </SignumGeneralDialog>
  );
};

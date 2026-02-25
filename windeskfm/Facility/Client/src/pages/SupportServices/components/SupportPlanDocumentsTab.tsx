import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

interface Params {
  supportDocuments: any;
}

export const SupportPlanDocumentsTab = ({ supportDocuments }: Params) => {
  const { t } = useTranslation(["common"]);
  const [visible, setVisible] = useState<boolean>(false);
  const [selectedDocUrl, setSelectedDocUrl] = useState<any>("");
  const [docVisible, setDocVisible] = useState<boolean>(false);

  const openViewDocument = (doc: any, url: any) => {
    setDocVisible(true);
    setSelectedDocUrl(url);
  };

  const openViewImage = (url: any) => {
    setVisible(true);
    setSelectedDocUrl(url);
  };
  return (
    <div className="card">
      <Accordion
      // activeIndex={0}
      >
        <AccordionTab header={t("Documents")}>
          {/* {maintenanceDocuments.workSpaceMaintenanceMains[0].documents.map((doc: any, d: any) => (
            <div key={d}>{doc.url}</div>
          ))} */}

          <div className="document-list">
            {supportDocuments?.supportMains?.[0]?.WorkSpaceSupportMains?.[0]?.documents.map((doc: any, i: any) => (
              <div className="p-3 mb-3" key={i} style={{ background: "#F7F8F9" }}>
                <div className="grid">
                  <div className="col-3" style={{ textAlign: "center" }}>
                    {doc.url.split(".").pop() === "pdf" ||
                      doc.url.split(".").pop() === "doc" ||
                      doc.url.split(".").pop() === "docx" ||
                      doc.url.split(".").pop() === "xlsx" ||
                      doc.url.split(".").pop() === "xls" ? (
                      <>
                        <img
                          onClick={() => openViewDocument(doc, doc.url)}
                          // onClick={(e) => {
                          //   e.preventDefault();
                          //   window.location.href = doc.url;
                          // }}
                          src={"/documentIcons/" + doc.url.split(".").pop() + ".png"}
                          className="w-6 cursor-pointer"
                        />
                      </>
                    ) : null}
                  </div>
                  <div className="col-8" onClick={() => openViewImage(doc.url)}>
                    {doc.name}
                  </div>
                  {/* SİL HAZIRLANDIĞINDA DELETE BUTTON AÇILACAK */}
                  {/* <div className="col-1 flex justify-content-center flex-wrap">
                    <Button
                      id="DisplayItemBtn"
                      icon="pi pi-trash"
                      size="large"
                      className="p-button-rounded p-button-danger p-button-text flex  justify-content-center  mt-2"
                      aria-label="Display Item"
                      title={t("Delete Document")}
                      // visible={showButton === false ? false : true}
                    />
                  </div> */}
                  {visible && (
                    <div className="card flex justify-content-center">
                      {/* <Button label="Show" icon="pi pi-external-link" onClick={() => setVisible(true)} /> */}
                      <Dialog
                        header={t("Document")}
                        visible={visible}
                        style={{ width: "50vw" }}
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
                      {/* <Button label="Show" icon="pi pi-external-link" onClick={() => setDocVisible(true)} /> */}
                      <Dialog
                        header={t("Document")}
                        visible={docVisible}
                        style={{ width: "60vw" }}
                        onHide={() => setDocVisible(false)}
                      >
                        <DocViewer
                          pluginRenderers={DocViewerRenderers}
                          prefetchMethod="GET"
                          documents={[
                            {
                              uri: `${selectedDocUrl}`,
                              //@cyntler/react-doc-viewer package requests https for doc and excel files. Example;
                              // uri:  "https://calibre-ebook.com/downloads/demos/demo.docx",
                              // uri: "https://sample-videos.com/xls/Sample-Spreadsheet-10-rows.xls",
                              fileType: `${selectedDocUrl.split(".").pop()}`, //this viewer does not show the file without seeing the type
                              //   fileName: `${selectedDoc.name}`,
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
        </AccordionTab>
        <AccordionTab header={t("Images")}>
          {supportDocuments?.supportMains?.[0]?.WorkSpaceSupportMains?.[0]?.images.map((doc: any, i: any) => (
            <div className="p-3 mb-3" key={i} style={{ background: "#F7F8F9" }}>
              <div className="grid">
                <div className="col-3" style={{ textAlign: "center" }}>
                  {doc.url.split(".").pop() === "jpg" ||
                    doc.url.split(".").pop() === "jpeg" ||
                    doc.url.split(".").pop() === "png" ? (
                    <img src={doc.url} className="w-full cursor-pointer" onClick={() => openViewImage(doc.url)} />
                  ) : null}
                </div>
                <div className="col-8" onClick={() => openViewImage(doc.url)}>
                  {doc.name}
                </div>
                {/* SİL HAZIRLANDIĞINDA DELETE BUTTON AÇILACAK */}
                {/* <div className="col-1 flex justify-content-center flex-wrap">
                    <Button
                      id="DisplayItemBtn"
                      icon="pi pi-trash"
                      size="large"
                      className="p-button-rounded p-button-danger p-button-text flex  justify-content-center  mt-2"
                      aria-label="Display Item"
                      title={t("Delete Document")}
                      // visible={showButton === false ? false : true}
                    />
                  </div> */}
                {visible && (
                  <div className="card flex justify-content-center">
                    {/* <Button label="Show" icon="pi pi-external-link" onClick={() => setVisible(true)} /> */}
                    <Dialog
                      header={t("Image")}
                      visible={visible}
                      style={{ width: "40vw" }}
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
              </div>
            </div>
          ))}
        </AccordionTab>
      </Accordion>
    </div>
  );
};

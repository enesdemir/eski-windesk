import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Tag } from "primereact/tag";
import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { SignumDeleteDialog } from "@/components/SignumComponents";
import { SignumLoading } from "@/components/SignumComponents";
import { useAppSelector } from "@/app/hook";
import { useGetUsersLazyQuery } from "@/graphql/queries/user/userMain.gueries.general.hooks";
import useToast from "@/hooks/useToast";
import FileViewerComponent from "../../components/FileViewer/FileViewerComponent";
import ExcelViewerComponent from "../../components/FileViewer/ExcelFileViewerComponent";
import { Divider } from "primereact/divider";
import "../../styles/Detail.css";
import "../../styles/MyWorks.css";

interface Params {
  taskData: any;
  loading: any;
  delDia?: boolean;
  setDelDia?: React.Dispatch<React.SetStateAction<boolean>>;
  handleDeleteNodeFromTask?: any;
  showButton?: boolean;
  deleteNodeLoading?: boolean;
}

export const Documents = ({ taskData, loading, delDia, setDelDia, handleDeleteNodeFromTask, showButton, deleteNodeLoading }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const auth = useAppSelector((state: any) => state.auth);

  const [visible, setVisible] = useState<boolean>(false);
  const [selectedDocUrl, setSelectedDocUrl] = useState<any>("");
  const [docVisible, setDocVisible] = useState<boolean>(false);
  const [selectedDoc, setSelectedDoc] = useState<any>("");
  const [mappedFiles, setMappedFiles] = useState<any>([]);
  const combinedFiles = [...(taskData?.documents || []), ...(taskData?.images || [])];

  const [getUsersInfo, { data: getUsersInfoData, loading: getUsersInfoLoading }] =
    useGetUsersLazyQuery({
      variables: {
        where: {
          isDeleted: false,
          realm: auth?.auth?.realm,
          isActive: true,
        },
        parentOfUsersWhere2: {
          isDeleted: false,
          isActive: true,
          referenceId_IN: [],
        },
      },
    });

  useEffect(() => {
    mappedFilesWithRealUsers();
  }, [taskData]);

  const getDocumentUsers = async (files: any) => {
    let users: any = [];
    let fileUsersIDs = files
      .map((file: any) => file?.user?.[0]?.referenceId)
      .filter(Boolean);

    if (fileUsersIDs.length === 0) return [];

    let params = {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
        isActive: true,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        isActive: true,
        referenceId_IN: fileUsersIDs,
      },
    };

    await getUsersInfo({ variables: params })
      .then((res) => {
        users = res.data?.users?.[0]?.parentOfUsers;
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        console.error("ERROR", err);
      });

    return users || [];
  };

  const mappedFilesWithRealUsers = async () => {
    let fileUserIDs = await getDocumentUsers(combinedFiles);
    let files = combinedFiles?.map((file: any) => {
      let user = fileUserIDs?.find(
        (user: any) => user?.referenceId === file?.user?.[0]?.referenceId
      );
      return {
        ...file,
        userName: user ? `${user?.firstName} ${user?.lastName}` : `${user?.username}`,
      };
    });

    setMappedFiles(files);
    return files;
  };
  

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
      {combinedFiles?.length > 0 && (loading || getUsersInfoLoading) ? (
        <SignumLoading />
      ) : combinedFiles?.length === 0 ? (
        <> {t("Documents Not Found")} </>
      ) : (
        <div className="document-list">
          {mappedFiles?.map((doc: any, index: any) => (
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
                <div className="col-6" style={{ display: "flex", alignItems: "flex-start" }}>
                  <div>{doc.name}</div>
                </div>
                <div className="col-3" style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.25rem" }}>
                  {doc?.state?.[0]?.name && (
                    <Tag 
                      value={t("State: {{stateName}}", { stateName: doc?.state?.[0]?.name })}
                      severity="info"
                      style={{ fontSize: "0.75rem", whiteSpace: "nowrap" }}
                    />
                  )}
                  <div style={{ textAlign: "right", fontSize: "10px", lineHeight: "1.2" }}>
                    <div>{convertToLocalDateTimeFromUTC(doc?.createdAt, taskData?.timeZone)}</div>
                    <div>{doc?.userName}</div>
                  </div>
                </div>
              </div>
              <div className="grid" style={{ marginTop: "0.5rem" }}>
                <div className="col-11"></div>
                <div className="col-1 flex justify-content-end">
                  <Button
                    id="DisplayItemBtn"
                    icon="pi pi-trash"
                    className="p-button-rounded p-button-danger p-button-text"
                    aria-label="Display Item"
                    onClick={() => {
                      setSelectedDoc(doc);
                      setDelDia && setDelDia(true);
                    }}
                    title={t("Delete Document")}
                    visible={showButton === false ? false : true}
                  />
                </div>
              </div>
              {index < mappedFiles?.length - 1 && <Divider />}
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

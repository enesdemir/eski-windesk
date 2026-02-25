import parse from "html-react-parser";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { Divider } from "primereact/divider";
import { useAppSelector } from "../../../../app/hook";
import { SignumDeleteDialog, SignumLoading } from "../../../../components/SignumComponents";
import { useGetUsersLazyQuery } from "../../../../graphql/queries/user/userMain.gueries.general.hooks";
import useToast from "../../../../hooks/useToast";

interface Params {
  taskData: any;
  loading: any;
  delDia: boolean;
  setDelDia: React.Dispatch<React.SetStateAction<boolean>>;
  handleDeleteNodeFromTask: any;
  showButton?: boolean;
  deleteNodeLoading?: boolean;
}

export const Notes = ({ taskData, loading, delDia, setDelDia, handleDeleteNodeFromTask, showButton, deleteNodeLoading }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const auth = useAppSelector((state: any) => state.auth);

  const [selectedNode, setSelectedNode] = React.useState<any>(null);
  const [notes, setNotes] = React.useState<any>([]);

  const [getUsersInfo, { data: getUsersInfoData, loading: getUsersInfoLoading, error: getUsersInfoError }] =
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
          referenceId_IN: [], //users ids array
        },
      },
    });

  useEffect(() => {
    // if (taskData?.notes?.length > 0) {
      mappedNotesWithRealUsers();
    // }
  }, [taskData]);

  const getNoteUsers = async (notes: any) => {
    let users: any = [];
    let noteUsersIDs = notes.map((note: any) => {
      return note?.userReferenceId;
    });

    let params = {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
        isActive: true,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        isActive: true,
        referenceId_IN: noteUsersIDs,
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

  const mappedNotesWithRealUsers = async () => {
    let noteUserIDs = await getNoteUsers(taskData?.notes);
    let notes = taskData?.notes?.map((note: any) => {
      let user = noteUserIDs?.find((user: any) => user?.referenceId === note?.userReferenceId);
      return {
        ...note,
        user: user?.firstName + " " + user?.lastName,
      };
    });

    setNotes(notes);
    return notes;
  };

  return (
    <div className="container	">
      <div>
        {taskData?.notes?.lentgh > 0 && (loading || getUsersInfoLoading )?(
          <SignumLoading />
        ) : (
          <>
            {notes?.length === 0 ? (
              <> {t("Notes Not Found")} </>
            ) : (
              <div className="note-list">
                {notes?.map((noteItem: any, index: any) => (
                  <div
                    key={index}
                    className="mb-3 formgroup-inline"
                    style={{ borderRadius: "8px", width: "98%"}}
                  >
                    <div className="col-11">
                      <div className="col" style={{ wordWrap: "break-word", marginRight:0, display: "flex", alignItems: "flex-start", gap: "0.5rem" }}>
                        <div style={{ flex: 1 }}>
                          {parse(noteItem?.note)}
                        </div>
                        {noteItem?.hasStateChangeConnection?.edges?.[0]?.node?.name && (
                          <Tag 
                            value={t("State: {{stateName}}", { stateName: noteItem?.hasStateChangeConnection?.edges?.[0]?.node?.name })}
                            severity="info"
                            style={{ fontSize: "0.75rem", whiteSpace: "nowrap" }}
                          />
                        )}
                      </div>
                      <div className="col " style={{ textAlign: "right", fontSize: "10px" }}>
                        {convertToLocalDateTimeFromUTC(noteItem?.noteDate, taskData?.timeZone)} - {noteItem?.user}
                      </div>
                    </div>
                    <div className="col-1 flex justify-content-center flex-wrap">
                      <Button
                        id="DisplayItemBtn"
                        icon="pi pi-trash"
                        size="large"
                        className="p-button-rounded p-button-danger p-button-text flex  justify-content-center  mt-2"
                        aria-label="Display Item"
                        onClick={() => {
                          setSelectedNode(noteItem);
                          setDelDia(true);
                        }}
                        title={t("Delete Note")}
                        visible={showButton === false ? false : true}
                      />
                    </div>
                    {index < notes?.length - 1 && <Divider />}
                    <br/>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <SignumDeleteDialog
        delDia={delDia}
        setDelDia={setDelDia}
        handleDeleteItem={() => handleDeleteNodeFromTask(selectedNode?.id?.toString(), "Note", "note")}
        itemName={t("Selected Note")}
        cancel
        loading={deleteNodeLoading || undefined}
      />
    </div>
  );
};

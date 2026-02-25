import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Paginator } from "primereact/paginator";
import { Dialog } from "primereact/dialog";
import { useCallListQuery } from "@/graphql/queries/workorder/callList.queries.general.hooks";
import { SortDirection } from "@/Enums/Common/common.enum";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { useAppSelector } from "@/app/hook";
import { ProgressSpinner } from "primereact/progressspinner";
import { CallListQuery } from "@/graphql/types/workorder.generalTypes";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";
import useGetUsersByIdMultiple from "@/hooks/useGetUsersMultiple";
import useGetAssetComponentsByIdMultiple from "@/hooks/useGetAssetComponentsMultiple";
import { useGetWorkorderIssueRequestTypeMultiple } from "@/hooks/useGetWorkorderClassification";
import { CallChannel, CallStatus, CallDirection } from "@/graphql/types/workorder.types.d";
import KarelService from "@/services/karel";
import env from "@env";
import { MenuRole } from "@/Enums/User/user.enum";
import useToast from "@/hooks/useToast";

interface Params {
  taskData: any;
}

type LazyParams = {
  first: number;
  rows: number;
  page: number;
  orderBy: "ASC" | "DESC";
  orderByColumn: string[];
  sortField: string;
  sortOrder: number;
  filters: Record<string, any>;
};

export const IssueTaskRelatedCall = ({ taskData }: Params) => {
  const language = useAppSelector((state) => state.language.language);
  const { t } = useTranslation(["common"]);
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const { toast } = useToast();
  const [lazyParams, setLazyParams] = useState<LazyParams>({
    first: 0,
    rows: 10,
    page: 0,
    orderBy: "DESC",
    orderByColumn: ["no"],
    sortField: "no",
    sortOrder: -1,
    filters: {},
  });

  const [documentsDialogVisible, setDocumentsDialogVisible] = useState(false);
  const [selectedDocuments, setSelectedDocuments] = useState<any[]>([]);
  const [loadingVoiceRecord, setLoadingVoiceRecord] = useState(false);
  const auth = useAppSelector((state) => state.auth);
  const sessionUserRoles = auth.auth.roles || [];
  const hasAudioRecordingUserRole = sessionUserRoles.some((role: string) => role === MenuRole.AudioRecordingUser);

  const {
    data: callData,
    loading: callLoading,
    error,
  } = useCallListQuery({
    skip: !taskData?.id,
    variables: {
      options: {
        limit: lazyParams?.rows,
        offset: lazyParams?.first,
        sort: [
          {
            [`${lazyParams.sortField}`]: lazyParams.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
          },
        ],
      },
      requestedByConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      assigneeConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      issueRequestTypeConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      requestedSpaceFromConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      createdByConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      where: {
        isDeleted: false,
        isCanceled: false,
        task_SOME: {
          id: taskData?.id,
          isDeleted: false,
        },
      },
      callsConnectionWhere2: {
        isDeleted: false,
        isCanceled: false,
        task_SOME: {
          id: taskData?.id,
          isDeleted: false,
        },
      },
    },
  });

  const mappedCalls = (call: CallListQuery) => {
    let mappedCalls = call?.calls?.map((call) => {
      const requestedSpaceFromReferenceIds =
        call?.requestedSpaceFromConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];

      const requestedSpaceToReferenceIds =
        call?.requestedSpaceToConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];

      const requestedByReferenceIds =
        call?.requestedByConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];

      const requestedComponentReferenceIds =
        call?.requestedComponentConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];

      const createdByReferenceIds =
        call?.createdByConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];

      const assigneeReferenceIds =
        call?.assigneeConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];

      const issueRequestTypeCodes =
        call?.issueRequestTypeConnection?.edges?.map((edge: any) => edge?.node?.code).filter(Boolean) || [];

      return {
        id: call?.id,
        uid: call?.uid,
        no: call?.no,
        code: call?.code,
        ANI: call?.ANI,
        IVRDigits: call?.IVRDigits,
        appointmentDate: call?.appointmentDate,
        callCode: call?.callCode,
        channel: call?.channel,
        requestedComponent: requestedComponentReferenceIds,
        createdBy: createdByReferenceIds,
        assignee: assigneeReferenceIds,
        requestedSpaceFrom: requestedSpaceFromReferenceIds,
        requestedSpaceTo: requestedSpaceToReferenceIds,
        requestedBy: requestedByReferenceIds,
        issueRequestType: call?.issueRequestTypeConnection?.edges?.[0]?.node,
        issueRequestTypeMultiple: issueRequestTypeCodes,
        patientFullName: call?.patientFullName,
        patientProtocolNumber: call?.patientProtocolNumber,
        resultCode: call?.resultCode,
        status: call?.status,
        voiceRecordId: call?.voiceRecordId,
        createdAt: call?.createdAt,
        description: call?.description,
        hasAssignedToUser: call?.hasAssignedToUser,
        documents: call?.documentsConnection?.edges?.map((edge) => edge.node) || [],
        direction: call?.direction,
      };
    });

    return mappedCalls;
  };

  const memoizedCalls = useMemo(() => (callData ? mappedCalls(callData) : []), [callData, lazyParams]);

  // Get requestedSpaceFrom information

  // const allRequestedSpaceFromReferenceIds = useMemo(() => {
  //   return callData?.calls?.flatMap((call) => {
  //     return (
  //       call?.requestedSpaceFromConnection?.edges?.map((edge: any) => +edge?.node?.referenceId).filter(Boolean) || []
  //     );
  //   });
  // }, [callData]);

  // const { data: requestedSpaceFromData, loading: requestedSpaceFromLoading } = useGetSpacesByIdMultiple(
  //   allRequestedSpaceFromReferenceIds || [],
  // );

  // const getRequestedSpaceFromData = (spaceReferenceId: string) => {
  //   return requestedSpaceFromData?.find((space) => space.space.id === Number(spaceReferenceId)) || null;
  // };

  // Get requestedSpaceTo information

  // const allRequestedSpaceToReferenceIds = useMemo(() => {
  //   return callData?.calls?.flatMap((call) => {
  //     return (
  //       call?.requestedSpaceToConnection?.edges?.map((edge: any) => +edge?.node?.referenceId).filter(Boolean) || []
  //     );
  //   });
  // }, [callData]);

  // const { data: requestedSpaceToData, loading: requestedSpaceToLoading } = useGetSpacesByIdMultiple(
  //   allRequestedSpaceToReferenceIds || [],
  // );

  // const getRequestedSpaceToData = (spaceReferenceId: string) => {
  //   return requestedSpaceToData?.find((space) => space.space.id === Number(spaceReferenceId)) || null;
  // };

  // Get requestedBy user information

  const allRequestedByReferenceIds = useMemo(() => {
    return callData?.calls?.flatMap((call) => {
      return call?.requestedByConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];
    });
  }, [callData]);

  const { data: requestedByData, loading: requestedByLoading } = useGetUsersByIdMultiple(
    allRequestedByReferenceIds || [],
  );

  const getRequestedByData = (userReferenceId: string) => {
    return requestedByData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  // Get requestedComponent information
  const allRequestedComponentReferenceIds = useMemo(() => {
    return callData?.calls?.flatMap((call) => {
      return (
        call?.requestedComponentConnection?.edges?.map((edge: any) => +edge?.node?.referenceId).filter(Boolean) || []
      );
    });
  }, [callData]);

  const { data: requestedComponentData, loading: requestedComponentLoading } = useGetAssetComponentsByIdMultiple(
    allRequestedComponentReferenceIds || [],
  );

  const getRequestedComponentData = (componentReferenceId: string) => {
    return requestedComponentData?.find((component) => component.id === Number(componentReferenceId)) || null;
  };

  // Get createdBy information
  const allCreatedByReferenceIds = useMemo(() => {
    return callData?.calls?.flatMap((call: any) => {
      return call?.createdByConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];
    });
  }, [callData]);

  const { data: createdByData, loading: createdByLoading } = useGetUsersByIdMultiple(allCreatedByReferenceIds || []);

  const getCreatedByData = (userReferenceId: string) => {
    return createdByData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  // Get assignee information
  const allAssigneeReferenceIds = useMemo(() => {
    return callData?.calls?.flatMap((call: any) => {
      return call?.assigneeConnection?.edges?.map((edge: any) => edge?.node?.referenceId).filter(Boolean) || [];
    });
  }, [callData]);

  const { data: assigneeData, loading: assigneeLoading } = useGetUsersByIdMultiple(allAssigneeReferenceIds || []);

  const getAssigneeData = (userReferenceId: string) => {
    return assigneeData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  // Get issueRequestType information

  // const allIssueRequestTypeCodes = useMemo(() => {
  //   return callData?.calls?.flatMap((call: any) => {
  //     return call?.issueRequestTypeConnection?.edges?.map((edge: any) => edge?.node?.code).filter(Boolean) || [];
  //   });
  // }, [callData]);

  // const { data: issueRequestTypeData, loading: issueRequestTypeLoading } = useGetWorkorderIssueRequestTypeMultiple(
  //   allIssueRequestTypeCodes || [],
  // );

  // const getIssueRequestTypeData = (issueRequestTypeCode: string) => {
  //   return (
  //     issueRequestTypeData?.find((issueRequestType: any) => issueRequestType?.code === issueRequestTypeCode) || null
  //   );
  // };

  const finalMappedCalls = useMemo(() => {
    return Array.isArray(memoizedCalls)
      ? memoizedCalls.map((call) => {
          // const requestedSpaceFrom = call.requestedSpaceFrom?.map((spaceReferenceId: string) => {
          //   return getRequestedSpaceFromData(spaceReferenceId);
          // });

          // const requestedSpaceTo = call.requestedSpaceTo?.map((spaceReferenceId: string) => {
          //   return getRequestedSpaceToData(spaceReferenceId);
          // });

          const requestedBy = call.requestedBy?.map((userReferenceId: string) => {
            return getRequestedByData(userReferenceId);
          });

          const requestedComponents = call.requestedComponent?.map((componentReferenceId: string) => {
            return getRequestedComponentData(componentReferenceId);
          });

          const createdBy = call.createdBy?.map((userReferenceId: string) => {
            return getCreatedByData(userReferenceId);
          });

          const assignee = call.assignee?.map((userReferenceId: string) => {
            return getAssigneeData(userReferenceId);
          });

          // const issueRequestTypeMultiple = call.issueRequestTypeMultiple?.map((issueRequestTypeCode: string) => {
          //   return getIssueRequestTypeData(issueRequestTypeCode);
          // });

          return {
            ...call,
            // requestedSpaceFrom: requestedSpaceFrom,
            // requestedSpaceTo: requestedSpaceTo,
            requestedBy: requestedBy,
            assignee: assignee,
            requestedComponent: requestedComponents,
            createdBy: createdBy,
            // issueRequestTypeMultiple: issueRequestTypeMultiple,
          };
        })
      : [];
  }, [
    memoizedCalls,
    // requestedSpaceFromData,
    // requestedSpaceToData,
    requestedByData,
    requestedComponentData,
    createdByData,
    assigneeData,
    // issueRequestTypeData,
  ]);

  const mappedCallsTotalCount = (call: CallListQuery) => {
    let totalCount = call?.callsConnection?.totalCount || 0;
    return totalCount;
  };

  const memoizedCallsTotalCount = useMemo(() => (callData ? mappedCallsTotalCount(callData) : 0), [callData]);

  const onSort = (event: any) => {
    setLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const onPage = (event: any) => {
    setLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const onPageChange = (event: any) => {
    setLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const callNoTemplate = (rowData: any) => {
    return <span>{rowData?.code ? rowData?.code : "-"}</span>;
  };

  const createdOnTemplate = (rowData: any) => {
    return <span>{rowData?.createdAt ? convertToLocalDateTimeFromUTC(rowData?.createdAt, timeZone) : "-"}</span>;
  };

  const ownerTemplate = (rowData: any) => {
    const userData = rowData?.requestedBy?.[0];

    if (userData) {
      let user = "-";
      if (userData?.firstName && userData?.lastName) {
        user = `${userData.firstName} ${userData.lastName}`;
      } else if (userData?.username) {
        user = userData.username;
      } else if (userData?.name) {
        user = userData.name;
      }

      return <span>{user}</span>;
    }

    return <span>-</span>;
  };

  const locationTemplate = (rowData: any) => {
    const location = rowData?.requestedSpaceFrom?.[0];

    if (location) {
      const { space, floor, block, building } = location;
      const locationName = [building?.name, block?.name, floor?.name, space?.name].filter(Boolean).join(" / ");

      return <span>{locationName || "-"}</span>;
    }

    return <span>-</span>;
  };

  const descriptionTemplate = (rowData: any) => {
    return <span>{rowData?.description ? rowData?.description : "-"}</span>;
  };

  const assignUserTemplate = (rowData: any) => {
    const userData = rowData?.assignee?.[0];

    if (userData) {
      let user = "-";
      if (userData?.firstName && userData?.lastName) {
        user = `${userData.firstName} ${userData.lastName}`;
      } else if (userData?.username) {
        user = userData.username;
      } else if (userData?.name) {
        user = userData.name;
      }

      return <span>{user}</span>;
    }

    return <span>-</span>;
  };

  const statusTemplate = (rowData: any) => {
    if (!rowData?.status) {
      return <span>-</span>;
    }
    const getStatusTranslationKey = (status: CallStatus) => {
      switch (status) {
        case CallStatus.Open:
          return "Open";
        case CallStatus.WorkInProgress:
          return "Work In Progress";
        case CallStatus.Closed:
          return "Closed";
        default:
          return status;
      }
    };

    const translationKey = getStatusTranslationKey(rowData.status);
    return <span>{t(translationKey)}</span>;
  };

  const callChannelTemplate = (rowData: any) => {
    if (!rowData?.channel) {
      return <span>-</span>;
    }

    const getChannelTranslationKey = (channel: CallChannel) => {
      switch (channel) {
        case CallChannel.Phone:
          return "Phone";
        case CallChannel.Web:
          return "Web";
        case CallChannel.Email:
          return "Email";
        case CallChannel.Manual:
          return "Manual";
        case CallChannel.Dispute:
          return "Dispute";
        case CallChannel.Complaint:
          return "Complaint";
        default:
          return channel;
      }
    };

    const translationKey = getChannelTranslationKey(rowData.channel);
    return <span>{t(translationKey)}</span>;
  };

  const documentsTemplate = (rowData: any) => {
    if (!rowData?.documents || rowData.documents.length === 0) {
      return <span>-</span>;
    }

    return (
      <div className="flex gap-2 align-items-center justify-content-center">
        <i
          className="pi pi-paperclip cursor-pointer text-primary"
          style={{ fontSize: "1.2rem" }}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedDocuments(rowData.documents);
            setDocumentsDialogVisible(true);
          }}
          title={t("View Documents")}
        ></i>
        <span className="text-sm font-semibold">{rowData.documents.length}</span>
      </div>
    );
  };

  const directionTemplate = (rowData: any) => {
    if (!rowData?.direction) {
      return <span>-</span>;
    }

    const getDirectionTranslationKey = (direction: CallDirection) => {
      switch (direction) {
        case CallDirection.Inbound:
          return "Inbound";
        case CallDirection.Outbound:
          return "Outbound";
        default:
          return direction;
      }
    };

    const translationKey = getDirectionTranslationKey(rowData.direction);
    return <span>{t(translationKey)}</span>;
  };

  //  const directionTemplate = (rowData: any) => {
  //   return <span>{rowData?.direction ? rowData?.direction : "-"}</span>;
  // };

  const handlePlayVoiceRecord = async (voiceRecordId: string) => {
    try {
      setLoadingVoiceRecord(true);
      const tokenParam = {
        username: env.VITE_API_N8N_TOKEN_USERNAME,
        password: env.VITE_API_N8N_TOKEN_PASSWORD,
      };

      const tokenResponse = await KarelService.getToken(tokenParam);
      const token = tokenResponse?.data?.token;

      if (!token) {
        console.error("Token could not be retrieved");
        setLoadingVoiceRecord(false);
        return;
      }

      const voiceRecordParam = {
        token,
        CallId: voiceRecordId,
      };

      const response = await KarelService.getVoiceRecord(voiceRecordParam);

      if (!response?.data?.data) {
        console.error("Failed to get voice record URL");
        setLoadingVoiceRecord(false);
        return;
      }

      window.open(response.data.data, "_blank");
      setLoadingVoiceRecord(false);
    } catch (error) {
      console.error("Error interacting with Karel service:", error);
      setLoadingVoiceRecord(false);
    }
  };

  const voiceRecordingTemplate = (rowData: any) => {
    if (!rowData?.voiceRecordId) {
      return <span>-</span>;
    }

    return (
      <div className="flex gap-2 align-items-center justify-content-center">
        {loadingVoiceRecord ? (
          <i className="pi pi-spin pi-spinner text-primary" style={{ fontSize: "1.2rem" }}></i>
        ) : (
          <i
            className="pi pi-play cursor-pointer text-primary"
            style={{ fontSize: "1.2rem" }}
            onClick={(e) => {
              e.stopPropagation();
              if (hasAudioRecordingUserRole) {
                handlePlayVoiceRecord(rowData.voiceRecordId);
              } else {
                toast.current?.show({
                  severity: "warn",
                  summary: t("Warning"),
                  detail: t("You do not have permission to access voice recordings"),
                  life: 3000,
                });
              }
            }}
            title={t("Play Voice Record")}
          ></i>
        )}
      </div>
    );
  };

  if (callLoading) {
    return (
      <div className="flex align-items-center justify-content-center w-full h-full">
        <ProgressSpinner strokeWidth="1" style={{ width: "20%", height: "20%" }} />
      </div>
    );
  }

  return (
    <div className="col-12 pl-0">
      <DataTable
        value={finalMappedCalls || []}
        tableStyle={{
          minWidth: "50rem",
          color: "#1F8CE3",
        }}
        size="normal"
        showGridlines
        // selectionMode="single"
        emptyMessage={t("No Data Found")}
        loading={callLoading}
        sortField={lazyParams?.sortField}
        onSort={onSort}
        rows={lazyParams.rows}
        totalRecords={memoizedCallsTotalCount}
        first={lazyParams.first}
        onPage={onPage}
      >
        {/* Call No */}
        <Column field="callNo" body={callNoTemplate} header={t("Task No")} style={{ width: "10%" }}></Column>
        <Column
          field="assignUser"
          body={assignUserTemplate}
          header={t("Assigned User")}
          style={{ width: "10%" }}
        ></Column>
        {/* Oluşturulma Tarihi */}
        <Column field="createdAt" body={createdOnTemplate} header={t("Created At")}></Column>
        {/* Durum */}
        <Column field="callChannel" body={callChannelTemplate} header={t("Call Channel")}></Column>
        {/* Durum */}
        <Column field="currentState" body={statusTemplate} header={t("Status")}></Column>
        {/* Talep Sahibi */}
        <Column field="requestedBy" body={ownerTemplate} header={t("Requested By")} style={{ width: "10%" }}></Column>
        {/* Subject - Definition */}
        {/* <Column
                field="issueRequestedBy"
                body={subjectTemplate}
                header={t("Subject")}
                style={{ width: "10%" }}
              ></Column> */}
        {/* Description */}
        <Column field="description" body={descriptionTemplate} header={t("Description")}></Column>
        <Column field="direction" body={directionTemplate} header={t("Call Direction")}></Column>
        {/* Documents */}
        <Column
          field="documents"
          body={documentsTemplate}
          header={t("Documents")}
          style={{ width: "12%", textAlign: "center" }}
          bodyStyle={{ textAlign: "center", verticalAlign: "middle" }}
        ></Column>

        <Column
          field="voiceRecordId"
          body={voiceRecordingTemplate}
          header={t("Voice Recording")}
          style={{ width: "12%", textAlign: "center" }}
          bodyStyle={{ textAlign: "center", verticalAlign: "middle" }}
        ></Column>
        {/* Location */}
        {/* <Column
          field="requestedSpaces"
          body={locationTemplate}
          header={t("Location")}
          style={{ width: "10%" }}
        ></Column> */}

        {/* Created By */}
        {/* <Column field="createdBy" body={createdByTemplate} header={t("Created By")} style={{ width: "10%" }}></Column> */}
        {/* {hasHelpDeskManagerRole && (
            <Column header={t("")} body={actionsTemplate} style={{ width: "10%", textAlign: "center" }} />
          )} */}
      </DataTable>

      <div>
        <Paginator
          first={lazyParams?.first}
          rows={lazyParams?.rows}
          totalRecords={memoizedCallsTotalCount || 0}
          onPageChange={onPageChange}
          currentPageReportTemplate={t("Showing {first} to {last} of {totalRecords} records")}
          template={{
            layout:
              "CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown",
          }}
          rowsPerPageOptions={[10, 25, 50]}
        />
      </div>

      <Dialog
        header={t("Documents")}
        visible={documentsDialogVisible}
        style={{ width: "50vw" }}
        onHide={() => setDocumentsDialogVisible(false)}
        dismissableMask
      >
        <div className="flex flex-column gap-3">
          {selectedDocuments.map((doc: any, index: number) => {
            const isImage = doc?.url?.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i);

            return (
              <div
                key={doc?.id || index}
                className="flex align-items-center gap-3 p-3 border-1 border-round surface-border"
              >
                <div
                  style={{
                    width: "60px",
                    height: "60px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1px solid #dee2e6",
                    borderRadius: "8px",
                    overflow: "hidden",
                    backgroundColor: "#f8f9fa",
                  }}
                >
                  {isImage ? (
                    <img src={doc?.url} alt={doc?.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <i className="pi pi-file" style={{ fontSize: "2rem", color: "#6c757d" }}></i>
                  )}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-900">{doc?.name || "Document"}</div>
                  <div className="text-sm text-600 mt-1">{isImage ? t("Image") : t("Document")}</div>
                </div>
                <a
                  href={doc?.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-button p-button-text p-button-sm"
                >
                  <i className="pi pi-download mr-2"></i>
                  {t("Download")}
                </a>
              </div>
            );
          })}
        </div>
      </Dialog>
    </div>
  );
};

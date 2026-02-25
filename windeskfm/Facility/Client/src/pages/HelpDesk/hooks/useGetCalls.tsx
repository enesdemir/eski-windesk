import { SortDirection } from "@/Enums/Common/common.enum";
import { useMemo } from "react";
import { useAppSelector } from "@/app/hook";
import { IFilterIssue } from "../interfaces";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";
import useGetUsersByIdMultiple from "@/hooks/useGetUsersMultiple";
import useGetAssetComponentsByIdMultiple from "@/hooks/useGetAssetComponentsMultiple";
import { useGetWorkorderIssueRequestTypeMultiple } from "@/hooks/useGetWorkorderClassification";
import { useCallListQuery } from "@/graphql/queries/workorder/callList.queries.general.hooks";
import { CallListQuery } from "@/graphql/types/workorder.generalTypes";
import { CallChannel, CallStatus } from "@/graphql/types/workorder.types.d";
import { CallListSource } from "@/Enums/Call/call.enum";
import { convertToUTCDateTime } from "@/utils/timezone.utils";
import { sumTimeStrings } from "@/utils/duration.utils";

export type LazyParams = {
  first: number;
  rows: number;
  page: number;
  orderBy: "ASC" | "DESC";
  orderByColumn: string[];
  sortField?: string;
  sortOrder?: number;
  filters: Record<string, any>;
};

interface Params {
  lazyParams: LazyParams;
  filter?: IFilterIssue;
  setFilter?: React.Dispatch<React.SetStateAction<IFilterIssue>>;
  callListSource?: CallListSource;
  channels?: string[];
}

const useGetCalls = ({ lazyParams, filter, setFilter, callListSource, channels }: Params) => {
  const language = localStorage.getItem("i18nextLng")?.toString();
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

  const getPrimeFilterFirst = (field: string): { value: any; matchMode?: string } => {
    const meta = (lazyParams?.filters || {})[field];
    if (!meta) return { value: null };
    // PrimeReact can send { value, matchMode } OR { constraints: [{ value, matchMode }] }
    if (
      Object.prototype.hasOwnProperty.call(meta, "constraints") &&
      Array.isArray(meta.constraints) &&
      meta.constraints[0]
    ) {
      return { value: meta.constraints[0].value, matchMode: meta.constraints[0].matchMode };
    }
    return { value: meta.value, matchMode: meta.matchMode };
  };

  const columnTaskNo = getPrimeFilterFirst("code");
  const columnDescription = getPrimeFilterFirst("description");
  const columnCreatedAt = getPrimeFilterFirst("createdAt");
  const columnStatus = getPrimeFilterFirst("status");
  const columnCallChannel = getPrimeFilterFirst("callChannel");

  const columnTaskNoRaw = typeof columnTaskNo.value === "string" ? columnTaskNo.value.trim() : "";
  const columnTaskNoParsed =
    columnTaskNoRaw.length > 0 && !Number.isNaN(Number(columnTaskNoRaw)) ? Number(columnTaskNoRaw) : null;

  const columnTaskNoClause =
    columnTaskNoRaw.length > 0
      ? {
          OR: [
            ...(columnTaskNoParsed !== null ? [{ no: columnTaskNoParsed }] : []),
            // fallback to code for non-numeric / partial matches
            { code_CONTAINS: columnTaskNoRaw },
            { code_MATCHES: `(?i).*${escapeRegExp(columnTaskNoRaw)}.*` },
          ],
        }
      : undefined;

  const columnDescriptionRaw = typeof columnDescription.value === "string" ? columnDescription.value.trim() : "";
  const columnDescriptionClause =
    columnDescriptionRaw.length > 0
      ? {
          description_MATCHES: `(?i).*${escapeRegExp(columnDescriptionRaw)}.*`,
        }
      : undefined;

  const columnCreatedAtClause = (() => {
    const v = columnCreatedAt.value;
    if (!v) return undefined;
    const d = v instanceof Date ? v : new Date(v);
    if (Number.isNaN(d.getTime())) return undefined;
    const start = new Date(d);
    start.setHours(0, 0, 0, 0);
    const end = new Date(d);
    end.setHours(23, 59, 59, 999);
    return {
      createdAt_GTE: convertToUTCDateTime(start as any, timeZone),
      createdAt_LTE: convertToUTCDateTime(end as any, timeZone),
    };
  })();

  const columnStatusClause =
    columnStatus?.value !== undefined && columnStatus?.value !== null && columnStatus?.value !== ""
      ? { status_IN: [columnStatus.value] }
      : undefined;

  const columnCallChannelClause =
    columnCallChannel?.value !== undefined && columnCallChannel?.value !== null && columnCallChannel?.value !== ""
      ? { channel_IN: [columnCallChannel.value] }
      : undefined;

  const filterCallChannelClause =
    filter &&
    (filter as any).callChannel !== undefined &&
    (filter as any).callChannel !== null &&
    (filter as any).callChannel !== ""
      ? { channel_IN: [(filter as any).callChannel] }
      : undefined;
  const taskCodeRaw = typeof filter?.taskCode === "string" ? filter.taskCode.trim() : "";
  const taskCodeOrClause =
    taskCodeRaw.length > 0
      ? {
          OR: [{ code_CONTAINS: taskCodeRaw }, { code_MATCHES: `(?i).*${escapeRegExp(taskCodeRaw)}.*` }],
        }
      : undefined;
  const descriptionMatch =
    filter && filter.summary && filter.summary !== "" && filter.summary !== null
      ? `(?i).*${escapeRegExp(filter.summary)}.*`
      : undefined;
  const createdAtStart =
    filter && filter.createdAt && filter.createdAt !== null
      ? convertToUTCDateTime(filter.createdAt[0], timeZone)
      : undefined;
  const createdAtEnd =
    filter && filter.createdAt && filter.createdAt !== null
      ? convertToUTCDateTime(filter.createdAt[1], timeZone)
      : undefined;

  const {
    data: callData,
    loading: callLoading,
    error: callError,
    refetch: callRefetch,
  } = useCallListQuery({
    fetchPolicy: "network-only",
    variables: {
      options: {
        limit: lazyParams?.rows,
        offset: lazyParams?.first,
        sort:
          lazyParams?.sortField &&
          lazyParams.sortField !== null &&
          lazyParams.sortField !== "" &&
          typeof lazyParams.sortOrder === "number" &&
          (lazyParams.sortOrder === 1 || lazyParams.sortOrder === -1)
            ? [
                {
                  [`${lazyParams.sortField}`]: lazyParams.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
                },
              ]
            : lazyParams?.orderByColumn &&
                Array.isArray(lazyParams.orderByColumn) &&
                lazyParams.orderByColumn.length > 0
              ? lazyParams.orderByColumn.map((col) => ({
                  [col]: lazyParams.orderBy === "ASC" ? SortDirection.Asc : SortDirection.Desc,
                }))
              : [],
      },
      requestedByConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      createdByConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      assigneeConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      requestedSpaceFromConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      requestedSpaceToConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      requestedComponentConnectionWhere2: {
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
      taskConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
        },
      },
      issueRequestTypeConnectionWhere3: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      documentsConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
        },
      },
      requestedSpacesConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
        },
      },
      rootCauseConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      completedByConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
        },
      },
      subSlaExtendedTimeConnectionWhere3: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      subSlaConnectionWhere3: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      parentOfSlaConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      blockStatesConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      subSlaConnectionWhere2: {
        edge: {
          isDeleted: false,
          isCanceled: false,
        },
        node: {
          isDeleted: false,
          isCanceled: false,
        },
      },
      sort: [
        {
          edge: {
            startDate: SortDirection.Desc,
          },
        },
      ],
      where: {
        isDeleted: false,
        ...(taskCodeOrClause || {}),
        ...(columnTaskNoClause || {}),
        ...(descriptionMatch && { description_MATCHES: descriptionMatch }),
        ...(columnDescriptionClause || {}),
        ...(createdAtStart && { createdAt_GTE: createdAtStart }),
        ...(createdAtEnd && { createdAt_LTE: createdAtEnd }),
        ...(columnCreatedAtClause || {}),
        ...(columnStatusClause || {}),
        ...(columnCallChannelClause || {}),
        ...(filterCallChannelClause || {}),
        ...(channels &&
          channels.length > 0 &&
          !columnCallChannelClause &&
          !filterCallChannelClause && {
            channel_IN: channels,
          }),
        ...(!channels &&
          !columnCallChannelClause &&
          !filterCallChannelClause && {
            channel_IN: [CallChannel.Email, CallChannel.Web, CallChannel.Dispute],
          }),
        ...(callListSource !== CallListSource.END_USER &&
          !(columnStatusClause && Object.keys(columnStatusClause).length > 0) && {
            status_IN: [CallStatus.Open],
          }),
        ...(callListSource === CallListSource.END_USER && {
          requestedByConnection_SOME: {
            node: {
              referenceId: sessionUser,
            },
          },
        }),
        ...(filter &&
          filter.requestedSpacesMultiple &&
          filter.requestedSpacesMultiple !== undefined &&
          filter.requestedSpacesMultiple !== null &&
          filter.requestedSpacesMultiple.length > 0 && {
            requestedSpaceFromConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                OR: [
                  {
                    referenceId_IN: filter.requestedSpacesMultiple,
                  },
                  {
                    referenceFloorId_IN: filter.requestedSpacesMultiple,
                  },
                  {
                    referenceBlockId_IN: filter.requestedSpacesMultiple,
                  },
                  {
                    referenceBuildingId_IN: filter.requestedSpacesMultiple,
                  },
                ],
              },
            },
          }),
      },
      callsConnectionWhere2: {
        isDeleted: false,
        ...(taskCodeOrClause || {}),
        ...(columnTaskNoClause || {}),
        ...(descriptionMatch && { description_MATCHES: descriptionMatch }),
        ...(columnDescriptionClause || {}),
        ...(createdAtStart && { createdAt_GTE: createdAtStart }),
        ...(createdAtEnd && { createdAt_LTE: createdAtEnd }),
        ...(columnCreatedAtClause || {}),
        ...(columnStatusClause || {}),
        ...(columnCallChannelClause || {}),
        ...(filterCallChannelClause || {}),
        ...(channels &&
          channels.length > 0 &&
          !columnCallChannelClause &&
          !filterCallChannelClause && {
            channel_IN: channels,
          }),
        ...(!channels &&
          !columnCallChannelClause &&
          !filterCallChannelClause && {
            channel_IN: [CallChannel.Email, CallChannel.Web, CallChannel.Dispute],
          }),
        ...(callListSource !== CallListSource.END_USER &&
          !(columnStatusClause && Object.keys(columnStatusClause).length > 0) && {
            status_IN: [CallStatus.Open],
          }),
        ...(callListSource === CallListSource.END_USER && {
          requestedByConnection_SOME: {
            node: {
              referenceId: sessionUser,
            },
          },
        }),
        ...(filter &&
          filter.requestedSpacesMultiple &&
          filter.requestedSpacesMultiple !== undefined &&
          filter.requestedSpacesMultiple !== null &&
          filter.requestedSpacesMultiple.length > 0 && {
            requestedSpaceFromConnection_SOME: {
              edge: {
                isDeleted: false,
              },
              node: {
                OR: [
                  {
                    referenceId_IN: filter.requestedSpacesMultiple,
                  },
                  {
                    referenceFloorId_IN: filter.requestedSpacesMultiple,
                  },
                  {
                    referenceBlockId_IN: filter.requestedSpacesMultiple,
                  },
                  {
                    referenceBuildingId_IN: filter.requestedSpacesMultiple,
                  },
                ],
              },
            },
          }),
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

      const taskIssueRequestTypeCodes = call?.taskConnection?.edges
        ?.flatMap((edge: any) =>
          edge?.node?.issueRequestTypeConnection?.edges?.map((innerEdge: any) => innerEdge?.node?.code).filter(Boolean),
        )
        .filter(Boolean);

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
        updatedAt: call?.updatedAt,
        description: call?.description,
        hasAssignedToUser: call?.hasAssignedToUser,
        taskIssueRequestTypeMultiple: taskIssueRequestTypeCodes,
        task: call?.taskConnection?.edges,
      };
    });

    return mappedCalls;
  };

  const memoizedCalls = useMemo(() => (callData ? mappedCalls(callData) : []), [callData, lazyParams]);

  // Get requestedSpaceFrom information

  const allRequestedSpaceFromReferenceIds = useMemo(() => {
    return callData?.calls?.flatMap((call) => {
      return (
        call?.requestedSpaceFromConnection?.edges?.map((edge: any) => +edge?.node?.referenceId).filter(Boolean) || []
      );
    });
  }, [callData]);

  const { data: requestedSpaceFromData, loading: requestedSpaceFromLoading } = useGetSpacesByIdMultiple(
    allRequestedSpaceFromReferenceIds || [],
  );

  const getRequestedSpaceFromData = (spaceReferenceId: string) => {
    return requestedSpaceFromData?.find((space) => space.space.id === Number(spaceReferenceId)) || null;
  };

  // Get requestedSpaceTo information

  const allRequestedSpaceToReferenceIds = useMemo(() => {
    return callData?.calls?.flatMap((call) => {
      return (
        call?.requestedSpaceToConnection?.edges?.map((edge: any) => +edge?.node?.referenceId).filter(Boolean) || []
      );
    });
  }, [callData]);

  const { data: requestedSpaceToData, loading: requestedSpaceToLoading } = useGetSpacesByIdMultiple(
    allRequestedSpaceToReferenceIds || [],
  );

  const getRequestedSpaceToData = (spaceReferenceId: string) => {
    return requestedSpaceToData?.find((space) => space.space.id === Number(spaceReferenceId)) || null;
  };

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
  const allIssueRequestTypeCodes = useMemo(() => {
    return callData?.calls?.flatMap((call: any) => {
      return call?.issueRequestTypeConnection?.edges?.map((edge: any) => edge?.node?.code).filter(Boolean) || [];
    });
  }, [callData]);

  const { data: issueRequestTypeData, loading: issueRequestTypeLoading } = useGetWorkorderIssueRequestTypeMultiple(
    allIssueRequestTypeCodes || [],
  );

  const getIssueRequestTypeData = (issueRequestTypeCode: string) => {
    return (
      issueRequestTypeData?.find((issueRequestType: any) => issueRequestType?.code === issueRequestTypeCode) || null
    );
  };

  // Get taskIssueRequestType information
  const allTaskIssueRequestTypeCodes = useMemo(() => {
    return callData?.calls?.flatMap((call: any) => {
      return call?.taskConnection?.edges
        ?.flatMap((edge: any) =>
          edge?.node?.issueRequestTypeConnection?.edges?.map((innerEdge: any) => innerEdge?.node?.code).filter(Boolean),
        )
        .filter(Boolean);
    });
  }, [callData]);

  const { data: taskIssueRequestTypeData, loading: taskIssueRequestTypeLoading } =
    useGetWorkorderIssueRequestTypeMultiple(allTaskIssueRequestTypeCodes || []);

  const getTaskIssueRequestTypeData = (issueRequestTypeCode: string) => {
    return (
      taskIssueRequestTypeData?.find((issueRequestType: any) => issueRequestType?.code === issueRequestTypeCode) || null
    );
  };

  // Get task completedBy information
  const allCompletedByReferenceIds = useMemo(() => {
    return callData?.calls?.flatMap((call: any) => {
      return call?.taskConnection?.edges
        ?.flatMap((edge: any) =>
          edge?.node?.completedByConnection?.edges
            ?.map((innerEdge: any) => innerEdge?.node?.referenceId)
            .filter(Boolean),
        )
        .filter(Boolean);
    });
  }, [callData]);

  const { data: completedByData, loading: completedByLoading } = useGetUsersByIdMultiple(
    allCompletedByReferenceIds || [],
  );

  const getCompletedByData = (userReferenceId: string) => {
    return completedByData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  const finalMappedCalls = useMemo(() => {
    return Array.isArray(memoizedCalls)
      ? memoizedCalls.map((call) => {
          const requestedSpaceFrom = call.requestedSpaceFrom?.map((spaceReferenceId: string) => {
            return getRequestedSpaceFromData(spaceReferenceId);
          });

          const requestedSpaceTo = call.requestedSpaceTo?.map((spaceReferenceId: string) => {
            return getRequestedSpaceToData(spaceReferenceId);
          });

          const requestedBy = call.requestedBy?.map((userReferenceId: string) => {
            return getRequestedByData(userReferenceId);
          });

          // assignUser is already an array of user objects from getAssignedUsersForTask
          // const assignUser = task.assignUser;
          // const assignGroup = task.assignGroup?.map((groupId: any) => {
          //   return getAssignGroupData(groupId.toString());
          // });

          const requestedComponents = call.requestedComponent?.map((componentReferenceId: string) => {
            return getRequestedComponentData(componentReferenceId);
          });

          const createdBy = call.createdBy?.map((userReferenceId: string) => {
            return getCreatedByData(userReferenceId);
          });

          const assignee = call.assignee?.map((userReferenceId: string) => {
            return getAssigneeData(userReferenceId);
          });

          const issueRequestTypeMultiple = call.issueRequestTypeMultiple?.map((issueRequestTypeCode: string) => {
            return getIssueRequestTypeData(issueRequestTypeCode);
          });

          const finalTask = call.task?.map((taskEdge: any) => {
            const taskIssueRequestTypeMultiple = taskEdge?.node?.issueRequestTypeConnection?.edges?.map(
              (innerEdge: any) => {
                return getTaskIssueRequestTypeData(innerEdge?.node?.code);
              },
            );

            const completedBy = taskEdge?.node?.completedByConnection?.edges?.map((innerEdge: any) => {
              return getCompletedByData(innerEdge?.node?.referenceId);
            });

            const buildSlaCountDown = (taskNode: any) => {
              const result: any = {
                fxpp: null,
                rspp: null,
              };

              const currentStateId = taskNode?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id;
              const currentStateStartDate = taskNode?.workSpaceCurrrentStateConnection?.edges?.[0]?.startDate;

              taskNode?.subSlaConnection?.edges?.forEach((edge: any) => {
                const subSlaType = edge?.node?.subSlaType?.toLowerCase();
                if (subSlaType === "fxpp" || subSlaType === "rspp") {
                  const blockStates =
                    edge?.node?.parentOfSlaConnection?.edges?.[0]?.node?.blockStatesConnection?.edges || [];
                  const isBlockState = blockStates.some((blockEdge: any) => blockEdge?.node?.id === currentStateId);

                  result[subSlaType] = {
                    name: edge?.node?.name,
                    subSlaType: edge?.node?.subSlaType,
                    time: edge?.node?.time,
                    id: edge?.node?.id,
                    blockStatesTime: edge?.blockStatesTime,
                    delayPeriod: edge?.delayPeriod,
                    expectedEndTime: edge?.expectedEndTime,
                    isDone: edge?.isDone,
                    isSucces: edge?.isSucces,
                    realTime: edge?.realTime,
                    subSlaEndDate: edge?.subSlaEndDate,
                    subSlaStartDate: edge?.subSlaStartDate,
                    extendedTime: null,
                    deliveredTime: null,
                    totalTime: edge?.node?.time,
                    isBlockState: isBlockState,
                    currentStateStartDate: currentStateStartDate,
                  };
                }
              });

              taskNode?.subSlaExtendedTimeConnection?.edges?.forEach((extendedEdge: any) => {
                const extendedSubSlaId = extendedEdge?.node?.subSlaConnection?.edges?.[0]?.node?.id;
                const extendedTime = extendedEdge?.node?.time;
                const deliveredTime = extendedEdge?.node?.deliveredTime;

                Object.keys(result).forEach((key) => {
                  if (result[key] && result[key].id === extendedSubSlaId) {
                    result[key].extendedTime = extendedTime;
                    result[key].deliveredTime = deliveredTime;
                    result[key].totalTime = deliveredTime
                      ? sumTimeStrings(result[key].time, deliveredTime)
                      : result[key].time;
                  }
                });
              });

              return result;
            };

            return {
              ...taskEdge?.node,
              issueRequestTypeMultiple: taskIssueRequestTypeMultiple,
              currentState: taskEdge?.node?.workSpaceCurrrentStateConnection?.edges?.[0]?.node || null,
              closedAt:
                taskEdge?.node?.finished === true
                  ? taskEdge?.node?.workSpaceCurrrentStateConnection?.edges?.[0]?.endDate
                  : null,
              completedBy: completedBy,
              slaCountDown: buildSlaCountDown(taskEdge?.node),
            };
          });

          return {
            ...call,
            requestedSpaceFrom: requestedSpaceFrom,
            requestedSpaceTo: requestedSpaceTo,
            requestedBy: requestedBy,
            assignee: assignee,
            requestedComponent: requestedComponents,
            createdBy: createdBy,
            issueRequestTypeMultiple: issueRequestTypeMultiple,
            task: finalTask,
          };
        })
      : [];
  }, [
    memoizedCalls,
    requestedSpaceFromData,
    requestedSpaceToData,
    requestedByData,
    requestedComponentData,
    createdByData,
    assigneeData,
    issueRequestTypeData,
    taskIssueRequestTypeData,
    completedByData,
  ]);

  const mappedCallsTotalCount = (call: CallListQuery) => {
    let totalCount = call?.callsConnection?.totalCount || 0;
    return totalCount;
  };

  const memoizedCallsTotalCount = useMemo(() => (callData ? mappedCallsTotalCount(callData) : 0), [callData]);

  return {
    finalMappedCalls,
    memoizedCalls,
    memoizedCallsTotalCount,
    callRefetch,
    callLoading,
    callError,
    filter,
    setFilter,
  };
};

export default useGetCalls;

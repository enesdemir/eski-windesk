import { SortDirection } from "@/Enums/Common/common.enum";
import { useMemo, useEffect, useState, useRef, useCallback } from "react";
import { useAppSelector } from "@/app/hook";
import { IFilterIssue } from "../interfaces";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";
import useGetUsersByIdMultiple from "@/hooks/useGetUsersMultiple";
import useGetAssetComponentsByIdMultiple from "@/hooks/useGetAssetComponentsMultiple";
import { useGetWorkorderIssueRequestTypeMultiple } from "@/hooks/useGetWorkorderClassification";
import { useAppointmentTasksQuery } from "@/graphql/queries/workorder/callList.queries.general.hooks";
import { AppointmentTasksQuery } from "@/graphql/types/workorder.generalTypes";
import { CallListSource } from "@/Enums/Call/call.enum";
import { convertToUTCDateTime } from "@/utils/timezone.utils";
import { useSocketListener } from "@/socket/useSocketListener";
import { useSocket } from "@/socket/socket.provider";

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
  requestedBy?: string;
  issueRequestTypeCodes?: string[];
}

const useGetAppointmentTasks = ({ lazyParams, filter, setFilter, requestedBy, issueRequestTypeCodes }: Params) => {
  const language = localStorage.getItem("i18nextLng")?.toString();
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth.id;
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

  const memoizedVariables = useMemo(() => {
    const whereCondition = {
      appointmentDate_GT: convertToUTCDateTime(new Date().toISOString(), timeZone),
      isCanceled: false,
      ...(requestedBy && { requestedBy }),
      ...(issueRequestTypeCodes && issueRequestTypeCodes.length > 0 && {
        topRequestTypeConnection_SOME: {
          node : {
            code_IN: issueRequestTypeCodes
          }
        }
      }),
      taskCode_MATCHES:
          filter && filter.taskCode && filter.taskCode !== "" && filter.taskCode !== null
            ? `(?i).*${escapeRegExp(filter.taskCode)}.*`
            : undefined,
    };

    return {
      options: {
        limit: lazyParams?.rows,
        offset: lazyParams?.first,
        sort: lazyParams?.sortField && 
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
      where: whereCondition,
      appointmentTasksConnectionWhere2: whereCondition,
    };
  }, [lazyParams, timeZone, requestedBy, issueRequestTypeCodes, filter]);

  const {
    data: appointmentTaskData,
    loading: appointmentTaskLoading,
    error: appointmentTaskError,
    refetch: appointmentTaskRefetch,
  } = useAppointmentTasksQuery({
    variables: memoizedVariables,
  });

  // Socket functionality
  const { socketController } = useSocket();
  const [isRefetchingBySocket, setIsRefetchingBySocket] = useState(false);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const DEBOUNCE_DELAY = 1000; // 1 second debounce

  // Debounced refetch function
  const debouncedRefetch = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      setIsRefetchingBySocket(true);
      appointmentTaskRefetch().finally(() => {
        setIsRefetchingBySocket(false);
      });
    }, DEBOUNCE_DELAY);
  }, [appointmentTaskRefetch]);

  // Join task-list channel
  useEffect(() => {
    if (socketController?.socket) {
      socketController.joinChannel("task-list");

      return () => {
        socketController.leaveChannel("task-list");
      };
    }
  }, [socketController?.socket]);

  // Listen for task-created events
  useSocketListener("task-created", (data: any) => {
    console.log("Appointment task created event received:", data);
    debouncedRefetch();
  });

  // Listen for task-updated events
  useSocketListener("task-updated", (data: any) => {
    console.log("Appointment task updated event received:", data);
    debouncedRefetch();
  });

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const mappedAppointmentTasks = (appointmentTask: AppointmentTasksQuery) => {
    let mappedAppointmentTasks = appointmentTask?.appointmentTasks?.map((task: any) => {
      return {
        id: task?.id,
        uid: task?.uid,
        taskCode: task?.taskCode,
        key: task?.key,
        createdAt: task?.createdAt,
        appointmentDate: task?.appointmentDate,
        description: task?.description,
        requestedBy: task?.requestedBy,
        requestedSpaceFrom: task?.requestedSpaceFrom,
        requestedSpaceTo: task?.requestedSpaceTo,
        requestedComponent: task?.requestedComponent,
        issueRequestType: task?.issueRequestType,
        timeZone: task?.timeZone,
        callConnections: task?.callConnection?.edges?.map((callEdge: any) => callEdge?.node) || [],
        jobId: task?.jobId,
      };
    });

    return mappedAppointmentTasks;
  };

  const memoizedAppointmentTasks = useMemo(
    () => (appointmentTaskData ? mappedAppointmentTasks(appointmentTaskData) : []),
    [appointmentTaskData],
  );

  // Get requestedSpaceFrom information

  const allRequestedSpaceFromReferenceIds = useMemo(() => {
    return (
      (appointmentTaskData?.appointmentTasks
        ?.map((task) => {
          return task?.requestedSpaceFrom ? +task.requestedSpaceFrom : null;
        })
        .filter(Boolean) as number[]) || []
    );
  }, [appointmentTaskData]);

  const { data: requestedSpaceFromData, loading: requestedSpaceFromLoading } = useGetSpacesByIdMultiple(
    allRequestedSpaceFromReferenceIds || [],
  );

  const getRequestedSpaceFromData = (spaceReferenceId: string) => {
    return requestedSpaceFromData?.find((space) => space.space.id === Number(spaceReferenceId)) || null;
  };

  // Get requestedSpaceTo information

  const allRequestedSpaceToReferenceIds = useMemo(() => {
    return (
      (appointmentTaskData?.appointmentTasks
        ?.map((task) => {
          return task?.requestedSpaceTo ? +task.requestedSpaceTo : null;
        })
        .filter(Boolean) as number[]) || []
    );
  }, [appointmentTaskData]);

  const { data: requestedSpaceToData, loading: requestedSpaceToLoading } = useGetSpacesByIdMultiple(
    allRequestedSpaceToReferenceIds || [],
  );

  const getRequestedSpaceToData = (spaceReferenceId: string) => {
    return requestedSpaceToData?.find((space) => space.space.id === Number(spaceReferenceId)) || null;
  };

  // Get requestedBy user information

  const allRequestedByReferenceIds = useMemo(() => {
    return (
      (appointmentTaskData?.appointmentTasks
        ?.map((task) => {
          return task?.requestedBy ? task.requestedBy : null;
        })
        .filter(Boolean) as string[]) || []
    );
  }, [appointmentTaskData]);

  const { data: requestedByData, loading: requestedByLoading } = useGetUsersByIdMultiple(
    allRequestedByReferenceIds || [],
  );

  const getRequestedByData = (userReferenceId: string) => {
    return requestedByData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  // Get requestedComponent information
  const allRequestedComponentReferenceIds = useMemo(() => {
    return (
      (appointmentTaskData?.appointmentTasks
        ?.map((task) => {
          return task?.requestedComponent ? +task.requestedComponent : null;
        })
        .filter(Boolean) as number[]) || []
    );
  }, [appointmentTaskData]);

  const { data: requestedComponentData, loading: requestedComponentLoading } = useGetAssetComponentsByIdMultiple(
    allRequestedComponentReferenceIds || [],
  );

  const getRequestedComponentData = (componentReferenceId: string) => {
    return requestedComponentData?.find((component) => component.id === Number(componentReferenceId)) || null;
  };

  // Get issueRequestType information
  const allIssueRequestTypeCodes = useMemo(() => {
    return (
      (appointmentTaskData?.appointmentTasks
        ?.map((task) => {
          return task?.issueRequestType ? task.issueRequestType : null;
        })
        .filter(Boolean) as string[]) || []
    );
  }, [appointmentTaskData]);

  const { data: issueRequestTypeData, loading: issueRequestTypeLoading } = useGetWorkorderIssueRequestTypeMultiple(
    allIssueRequestTypeCodes || [],
  );

  const getIssueRequestTypeData = (issueRequestTypeCode: string) => {
    return (
      issueRequestTypeData?.find((issueRequestType: any) => issueRequestType?.code === issueRequestTypeCode) || null
    );
  };

  const finalMappedAppointmentTasks = useMemo(() => {
    return Array.isArray(memoizedAppointmentTasks)
      ? memoizedAppointmentTasks.map((task) => {
          const requestedSpaceFrom = getRequestedSpaceFromData(task.requestedSpaceFrom || "");

          const requestedSpaceTo = getRequestedSpaceToData(task.requestedSpaceTo || "");

          const requestedBy = getRequestedByData(task.requestedBy || "");

          const requestedComponents = getRequestedComponentData(task.requestedComponent || "");

          const issueRequestTypeMultiple = getIssueRequestTypeData(task.issueRequestType || "");

          return {
            ...task,
            requestedSpaceFrom: requestedSpaceFrom,
            requestedSpaceTo: requestedSpaceTo,
            requestedBy: requestedBy,
            requestedComponent: requestedComponents,
            issueRequestTypeMultiple: issueRequestTypeMultiple,
          };
        })
      : [];
  }, [
    memoizedAppointmentTasks,
    requestedSpaceFromData,
    requestedSpaceToData,
    requestedByData,
    requestedComponentData,
    issueRequestTypeData,
  ]);

  const mappedCallsTotalCount = (appointmentTask: AppointmentTasksQuery) => {
    let totalCount = appointmentTask?.appointmentTasksConnection?.totalCount || 0;
    return totalCount;
  };

  const memoizedAppointmentTasksTotalCount = useMemo(
    () => (appointmentTaskData ? mappedCallsTotalCount(appointmentTaskData) : 0),
    [appointmentTaskData],
  );

  return {
    finalMappedAppointmentTasks,
    memoizedAppointmentTasks,
    memoizedAppointmentTasksTotalCount,
    appointmentTaskRefetch,
    appointmentTaskLoading: isRefetchingBySocket ? false : appointmentTaskLoading,
    appointmentTaskError,
    filter,
    setFilter,
    isRefetchingBySocket,
  };
};

export default useGetAppointmentTasks;

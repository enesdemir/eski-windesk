/**
 * Export için özelleştirilmiş hook.
 * useGetTasks'tan dönen memoizedTasks'ı alıp, tüm çözümleme sorgularını yapar
 * ve tüm loading durumlarını birleştirip döndürür.
 */
import { useMemo, useCallback } from "react";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";
import useGetUsersByIdMultiple from "@/hooks/useGetUsersMultiple";
import useGetWSGroupByIdMultiple from "@/hooks/useGetWSGroupsMultiple";
import { useGetWorkorderIssueRequestTypeMultiple } from "@/hooks/useGetWorkorderClassification";

interface MemoizedTask {
  id?: string;
  taskCode?: string;
  description?: string;
  timeZone?: string;
  createdAt?: string;
  priority?: { name?: string | null; code?: string | null } | null;
  currentState?: { name?: string | null } | null;
  currentStateEdge?: { hasApproved?: boolean | null; hasDone?: boolean | null } | null;
  approveState?: unknown;
  requestedSpaces?: string[];
  requestedBy?: string[];
  assignUser?: string[];
  assignGroup?: (string | number)[];
  createdBy?: string[];
  issueRequestTypeMultiple?: string[];
  notes?: Array<{ id?: string; note?: string; noteDate?: string; userReferenceId?: string }>;
  originatedByIn?: Array<{ taskCode?: string }>;
  originatedByOut?: Array<{ taskCode?: string }>;
  sla?: unknown;
  slaCountDown?: unknown;
  [key: string]: unknown;
}

interface ResolvedTask {
  id?: string;
  taskCode?: string;
  description?: string;
  timeZone?: string;
  createdAt?: string;
  priority?: { name?: string | null; code?: string | null } | null;
  currentState?: { name?: string | null } | null;
  currentStateEdge?: { hasApproved?: boolean | null; hasDone?: boolean | null } | null;
  approveState?: unknown;
  requestedSpaces?: Array<{
    building?: { name?: string | null } | null;
    block?: { name?: string | null } | null;
    floor?: { name?: string | null } | null;
    space?: { name?: string | null } | null;
  }> | null;
  requestedBy?: Array<{
    firstName?: string | null;
    lastName?: string | null;
    username?: string | null;
    name?: string | null;
  }> | null;
  assignUser?: Array<{
    firstName?: string | null;
    lastName?: string | null;
    username?: string | null;
    name?: string | null;
  }> | null;
  assignGroup?: Array<{ name?: string | null }> | null;
  createdBy?: Array<{
    firstName?: string | null;
    lastName?: string | null;
    username?: string | null;
    name?: string | null;
  }> | null;
  issueRequestTypeMultiple?: Array<{ name?: string | null; code?: string | null }> | null;
  notes?: Array<{
    id?: string | null;
    note?: string | null;
    noteDate?: string | null;
    user?: { firstName?: string | null; lastName?: string | null; username?: string | null } | null;
  }> | null;
  originatedByIn?: Array<{ taskCode?: string | null }> | null;
  originatedByOut?: Array<{ taskCode?: string | null }> | null;
  sla?: unknown;
  slaCountDown?: unknown;
  [key: string]: unknown;
}

interface WorkSpaceStatesData {
  workSpaceWorkFlowStatesConnection?: {
    edges?: Array<{
      node?: {
        assignedUserConnection?: {
          edges?: Array<{
            taskId?: string | number;
            hasDone?: boolean;
            node?: {
              referenceId?: string;
              [key: string]: unknown;
            };
          }>;
        };
        [key: string]: unknown;
      };
    }>;
  };
}

interface UseExportTasksResolverParams {
  memoizedTasks: MemoizedTask[];
  workSpaceStatesData?: WorkSpaceStatesData | null;
  skip?: boolean;
}

interface UseExportTasksResolverResult {
  resolvedTasks: ResolvedTask[];
  isLoading: boolean;
  allDataLoaded: boolean;
}

export function useExportTasksResolver({
  memoizedTasks,
  workSpaceStatesData,
  skip = false,
}: UseExportTasksResolverParams): UseExportTasksResolverResult {
  // Extract all referenceIds from memoizedTasks
  const allRequestedSpaceReferenceIds = useMemo(() => {
    if (skip || !memoizedTasks?.length) return [];
    return memoizedTasks.flatMap((task) =>
      Array.isArray(task.requestedSpaces)
        ? task.requestedSpaces.map((id) => (typeof id === "string" ? Number(id) : id)).filter(Boolean)
        : [],
    );
  }, [memoizedTasks, skip]);

  const allRequestedByReferenceIds = useMemo(() => {
    if (skip || !memoizedTasks?.length) return [];
    return memoizedTasks.flatMap((task) =>
      Array.isArray(task.requestedBy) ? task.requestedBy.filter(Boolean) : [],
    );
  }, [memoizedTasks, skip]);

  // Helper: Get assigned users for a task from workSpaceStatesData (same logic as useGetTasks)
  const getAssignedUsersForTask = useCallback(
    (taskId: string | number) => {
      if (!workSpaceStatesData?.workSpaceWorkFlowStatesConnection?.edges) {
        return [];
      }
      const assignedUsers = workSpaceStatesData.workSpaceWorkFlowStatesConnection.edges.flatMap(
        (edge) =>
          edge?.node?.assignedUserConnection?.edges
            ?.filter((userEdge) => userEdge?.taskId == taskId && !userEdge?.hasDone)
            ?.map((userEdge) => userEdge?.node) || [],
      );
      // Remove duplicates based on referenceId
      const uniqueUsers = assignedUsers.filter(
        (user, index, self) =>
          user?.referenceId && index === self.findIndex((u) => u?.referenceId === user?.referenceId),
      );
      return uniqueUsers;
    },
    [workSpaceStatesData],
  );

  // Build task -> assignUser referenceIds mapping from workSpaceStatesData
  const taskAssignUserMap = useMemo(() => {
    if (skip || !memoizedTasks?.length || !workSpaceStatesData) return new Map<string, string[]>();
    const map = new Map<string, string[]>();
    for (const task of memoizedTasks) {
      if (!task.id) continue;
      const assignedUsers = getAssignedUsersForTask(task.id);
      const refIds = assignedUsers.map((u) => u?.referenceId).filter(Boolean) as string[];
      map.set(String(task.id), refIds);
    }
    return map;
  }, [memoizedTasks, workSpaceStatesData, skip, getAssignedUsersForTask]);

  const allAssignUserReferenceIds = useMemo(() => {
    if (skip || !memoizedTasks?.length) return [];
    // Collect all unique assignUser referenceIds from taskAssignUserMap
    const allRefIds: string[] = [];
    for (const refIds of taskAssignUserMap.values()) {
      allRefIds.push(...refIds);
    }
    return [...new Set(allRefIds)];
  }, [memoizedTasks, taskAssignUserMap, skip]);

  const allAssignGroupIds = useMemo(() => {
    if (skip || !memoizedTasks?.length) return [];
    return memoizedTasks.flatMap((task) =>
      Array.isArray(task.assignGroup)
        ? task.assignGroup.map((id) => (typeof id === "string" ? Number(id) : id)).filter(Boolean)
        : [],
    );
  }, [memoizedTasks, skip]);

  const allCreatedByReferenceIds = useMemo(() => {
    if (skip || !memoizedTasks?.length) return [];
    return memoizedTasks.flatMap((task) =>
      Array.isArray(task.createdBy) ? task.createdBy.filter(Boolean) : [],
    );
  }, [memoizedTasks, skip]);

  const allIssueRequestTypeCodes = useMemo(() => {
    if (skip || !memoizedTasks?.length) return [];
    return memoizedTasks.flatMap((task) =>
      Array.isArray(task.issueRequestTypeMultiple) ? task.issueRequestTypeMultiple.filter(Boolean) : [],
    );
  }, [memoizedTasks, skip]);

  const allNoteUserReferenceIds = useMemo(() => {
    if (skip || !memoizedTasks?.length) return [];
    return memoizedTasks.flatMap((task) =>
      Array.isArray(task.notes) ? task.notes.map((n) => n?.userReferenceId).filter(Boolean) : [],
    );
  }, [memoizedTasks, skip]);

  // Run resolution queries
  const { data: requestedSpaceData, loading: spacesLoading } = useGetSpacesByIdMultiple(
    skip ? [] : (allRequestedSpaceReferenceIds as number[]),
  );

  const { data: requestedByData, loading: requestedByLoading } = useGetUsersByIdMultiple(
    skip ? [] : (allRequestedByReferenceIds as string[]),
  );

  const { data: assignUserData, loading: assignUserLoading } = useGetUsersByIdMultiple(
    skip ? [] : (allAssignUserReferenceIds as string[]),
  );

  const { data: assignGroupData, loading: assignGroupLoading } = useGetWSGroupByIdMultiple(
    skip ? [] : (allAssignGroupIds as number[]),
  );

  const { data: createdByData, loading: createdByLoading } = useGetUsersByIdMultiple(
    skip ? [] : (allCreatedByReferenceIds as string[]),
  );

  const { data: issueRequestTypeData, loading: issueRequestTypeLoading } = useGetWorkorderIssueRequestTypeMultiple(
    skip ? [] : (allIssueRequestTypeCodes as string[]),
  );

  const { data: noteUserData, loading: noteUserLoading } = useGetUsersByIdMultiple(
    skip ? [] : (allNoteUserReferenceIds as string[]),
  );

  // Helper functions to get resolved data
  const getSpaceData = (spaceReferenceId: string | number) => {
    return requestedSpaceData?.find((space) => space.space.id === Number(spaceReferenceId)) || null;
  };

  const getRequestedByData = (userReferenceId: string) => {
    return requestedByData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  const getAssignUserData = (userReferenceId: string) => {
    return assignUserData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  const getAssignGroupData = (assignGroupId: string | number) => {
    const numericId = Number(assignGroupId);
    const allGroups =
      assignGroupData?.flatMap((workspace: unknown) =>
        (workspace as { usingWorkspaceAsUserGroupUserGroups?: unknown[] })?.usingWorkspaceAsUserGroupUserGroups || [],
      ) || [];
    return allGroups.find((group: unknown) => (group as { id?: number })?.id === numericId) || null;
  };

  const getCreatedByData = (userReferenceId: string) => {
    return createdByData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  const getIssueRequestTypeData = (issueRequestTypeCode: string) => {
    return (
      issueRequestTypeData?.find(
        (issueRequestType: { code?: string }) => issueRequestType?.code === issueRequestTypeCode,
      ) || null
    );
  };

  const getNoteUserData = (userReferenceId: string) => {
    return noteUserData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  // Combined loading state
  const isLoading =
    spacesLoading ||
    requestedByLoading ||
    assignUserLoading ||
    assignGroupLoading ||
    createdByLoading ||
    issueRequestTypeLoading ||
    noteUserLoading;

  // Check if all data is loaded (loading finished and we have data if we had IDs)
  // Skip durumunda veya memoizedTasks boşken allDataLoaded false olmalı
  const allDataLoaded =
    !skip &&
    memoizedTasks?.length > 0 &&
    !isLoading &&
    (allRequestedSpaceReferenceIds.length === 0 || requestedSpaceData !== undefined) &&
    (allRequestedByReferenceIds.length === 0 || requestedByData !== undefined) &&
    (allAssignUserReferenceIds.length === 0 || assignUserData !== undefined) &&
    (allAssignGroupIds.length === 0 || assignGroupData !== undefined) &&
    (allCreatedByReferenceIds.length === 0 || createdByData !== undefined) &&
    (allIssueRequestTypeCodes.length === 0 || issueRequestTypeData !== undefined);

  // Build resolved tasks
  const resolvedTasks = useMemo<ResolvedTask[]>(() => {
    if (skip || !memoizedTasks?.length) return [];

    return memoizedTasks.map((task) => {
      const requestedSpaces = Array.isArray(task.requestedSpaces)
        ? task.requestedSpaces.map((spaceRefId) => {
            const spaceData = getSpaceData(spaceRefId);
            if (!spaceData) return null;
            return {
              building: spaceData.building ? { name: spaceData.building.name } : null,
              block: spaceData.block ? { name: spaceData.block.name } : null,
              floor: spaceData.floor ? { name: spaceData.floor.name } : null,
              space: spaceData.space ? { name: spaceData.space.name } : null,
            };
          })
        : null;

      const requestedBy = Array.isArray(task.requestedBy)
        ? task.requestedBy.map((userRefId) => getRequestedByData(userRefId as string))
        : null;

      // Use taskAssignUserMap for assignUser (calculated from workSpaceStatesData)
      const taskAssignUserRefIds = task.id ? taskAssignUserMap.get(String(task.id)) : null;
      const assignUser = Array.isArray(taskAssignUserRefIds) && taskAssignUserRefIds.length > 0
        ? taskAssignUserRefIds.map((userRefId) => getAssignUserData(userRefId))
        : null;

      const assignGroup = Array.isArray(task.assignGroup)
        ? task.assignGroup.map((groupId) => getAssignGroupData(groupId))
        : null;

      const createdBy = Array.isArray(task.createdBy)
        ? task.createdBy.map((userRefId) => getCreatedByData(userRefId as string))
        : null;

      const issueRequestTypeMultiple = Array.isArray(task.issueRequestTypeMultiple)
        ? task.issueRequestTypeMultiple.map((code) => getIssueRequestTypeData(code as string))
        : null;

      const notes = Array.isArray(task.notes)
        ? task.notes.map((note) => ({
            ...note,
            user: note.userReferenceId ? getNoteUserData(note.userReferenceId) : null,
          }))
        : null;

      return {
        ...task,
        requestedSpaces,
        requestedBy,
        assignUser,
        assignGroup,
        createdBy,
        issueRequestTypeMultiple,
        notes,
      } as ResolvedTask;
    });
  }, [
    skip,
    memoizedTasks,
    taskAssignUserMap,
    requestedSpaceData,
    requestedByData,
    assignUserData,
    assignGroupData,
    createdByData,
    issueRequestTypeData,
    noteUserData,
  ]);

  return {
    resolvedTasks,
    isLoading,
    allDataLoaded,
  };
}

export default useExportTasksResolver;

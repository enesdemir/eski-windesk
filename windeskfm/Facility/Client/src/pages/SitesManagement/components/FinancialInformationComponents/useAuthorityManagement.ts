import { useCallback, useEffect, useMemo, useState } from "react";

export interface EmployeeItem {
  id: string;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  tag?: string | null;
}

interface UseAuthorityManagementArgs {
  siteUid?: string;
  authorityNode?: { uid?: string } | null;
  selectedIdsFromServer: string[];
  employeeList: EmployeeItem[];
  createAuthority: (args: { variables: any }) => Promise<any>;
  updateAuthority: (args: { variables: any }) => Promise<any>;
  refetchAuthority: () => Promise<any>;
  getNodeUidFromRefetch: (res: any) => string | undefined;
}

interface UseAuthorityManagementResult {
  available: EmployeeItem[];
  selected: EmployeeItem[];
  onChange: (event: { source: EmployeeItem[]; target: EmployeeItem[] }) => Promise<void>;
  isMutating: boolean;
}

export function useAuthorityManagement(args: UseAuthorityManagementArgs): UseAuthorityManagementResult {
  const {
    siteUid,
    authorityNode,
    selectedIdsFromServer,
    employeeList,
    createAuthority,
    updateAuthority,
    refetchAuthority,
    getNodeUidFromRefetch,
  } = args;

  const [isMutating, setIsMutating] = useState(false);
  const [selectedIdsLocal, setSelectedIdsLocal] = useState<string[]>([]);

  useEffect(() => {
    setSelectedIdsLocal(selectedIdsFromServer);
  }, [selectedIdsFromServer]);

  const selected = useMemo(() => {
    if (!selectedIdsLocal?.length) return [] as EmployeeItem[];
    const byId = new Map(employeeList.map((e) => [e.id, e] as const));
    return selectedIdsLocal.map((id) => byId.get(id) ?? { id, name: id }).filter(Boolean) as EmployeeItem[];
  }, [selectedIdsLocal, employeeList]);

  const available = useMemo(
    () => employeeList.filter((e) => !selectedIdsLocal.includes(e.id)),
    [employeeList, selectedIdsLocal],
  );

  const buildConnectOrCreate = useCallback(
    (added: string[]) =>
      added.map((referenceId) => {
        const emp = employeeList.find((e) => e.id === referenceId);
        return {
          where: { node: { referenceId } },
          onCreate: {
            node: {
              referenceId,
              firstName: emp?.firstName ?? null,
              lastName: emp?.lastName ?? null,
              name: emp?.name ?? referenceId,
              email: emp?.email ?? null,
              phone: emp?.phone ?? null,
              tag: emp?.tag ?? null,
            },
          },
        };
      }),
    [employeeList],
  );

  const buildDisconnect = (removed: string[]) => removed.map((referenceId) => ({ where: { node: { referenceId } } }));

  const onChange = useCallback(
    async (event: { source: EmployeeItem[]; target: EmployeeItem[] }) => {
      if (isMutating) return;
      if (!siteUid) return;

      // Compute changes first to avoid flicker when no-op
      const newTargetIds = event.target.map((e) => e.id);
      const prevIds = selectedIdsFromServer;
      const added = newTargetIds.filter((id) => !prevIds.includes(id));
      const removed = prevIds.filter((id) => !newTargetIds.includes(id));
      if (added.length === 0 && removed.length === 0) return;

      setIsMutating(true);
      try {
        let nodeUid = authorityNode?.uid;
        if (!nodeUid) {
          await createAuthority({
            variables: { input: [{ Site: { connect: { where: { node: { uid: siteUid } } } } }] },
          });
          const refreshed = await refetchAuthority();
          nodeUid = getNodeUidFromRefetch(refreshed);
          if (!nodeUid) throw new Error("Failed to create authority node");
        }

        // optimistic
        setSelectedIdsLocal(newTargetIds);

        await updateAuthority({
          variables: {
            where: { uid: nodeUid },
            update: {
              ...(added.length || removed.length
                ? {
                    VirtualEmployeeUsers: [
                      {
                        ...(added.length ? { connectOrCreate: buildConnectOrCreate(added) } : {}),
                        ...(removed.length ? { disconnect: buildDisconnect(removed) } : {}),
                      },
                    ],
                  }
                : {}),
            },
          },
        });

        await refetchAuthority();
      } catch (error) {
        // revert optimistic update and log error
        // eslint-disable-next-line no-console
        console.error("Error updating authority:", error);
        setSelectedIdsLocal(prevIds);
      } finally {
        setIsMutating(false);
      }
    },
    [
      isMutating,
      siteUid,
      authorityNode,
      selectedIdsFromServer,
      createAuthority,
      updateAuthority,
      refetchAuthority,
      buildConnectOrCreate,
      getNodeUidFromRefetch,
    ],
  );

  return { available, selected, onChange, isMutating };
}

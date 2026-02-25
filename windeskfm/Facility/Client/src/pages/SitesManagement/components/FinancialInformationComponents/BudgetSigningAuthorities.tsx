import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { PickList } from "primereact/picklist";
// no direct apollo gql/useQuery here; we use generated hooks
import {
  useCreateSigningAuthoritiesMutation,
  useDisconnectSigningVirtualUserMutation,
  useReorderSigningAuthoritiesMutation,
  useUpdateSigningAuthoritiesMutation,
} from "../../../../graphql/mutations/site/signing.mutation.general.hooks";
import { useEmployeesGuideQuery } from "../../../../graphql/queries/employee/employeeGuide.queries.general.hooks";
import * as Types from "../../../../graphql/types/employee.generalTypes";
import { useSigningAuthoritiesQuery } from "../../../../graphql/queries/site/signingAuthorities.queries.general.hooks";
import { useSiteListQuery } from "@/graphql/queries/site/siteList.queries.general.hooks";

// removed local query; using generated useSigningAuthoritiesQuery

// Minimal shape used in UI
type EmployeeItem = {
  id: string; // referenceId
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  tag?: string | null;
};

type BudgetSigningAuthoritiesProps = { siteId: string };

export default function BudgetSigningAuthorities({ siteId }: BudgetSigningAuthoritiesProps) {
  const { t } = useTranslation(["common"]);
  const [isMutating, setIsMutating] = useState(false);

  const authorityTag = "Yönetim";

  const {
    data: siteListData,
    loading: siteListLoading,
    error: siteListErr,
  } = useSiteListQuery({
    variables: {
      where: {
        workSpace_ALL: {
          referenceId: siteId || "",
        },
      },
    },
  });

  const siteUid = siteListData?.sites[0].uid;

  // Employees catalog (Available list source)
  const { data: employeeData, loading: employeesLoading } = useEmployeesGuideQuery({
    variables: {
      where: {
        isActive: true,
        isDeleted: false,
        workSpaces_ALL: { referenceId: siteId },
        tag: [authorityTag],
      },
    },
    fetchPolicy: "cache-and-network",
  });

  const availableEmployees: EmployeeItem[] = useMemo(() => {
    const list = (employeeData?.employees ?? []) as Types.EmployeesGuideQuery["employees"];
    return list
      .filter((emp) => emp?.pid != null)
      .map((emp: Types.EmployeesGuideQuery["employees"][number]) => ({
        id: String(emp.pid),
        name: emp.name ?? `${emp.firstName ?? ""} ${emp.lastName ?? ""}`.trim(),
        firstName: emp.firstName ?? null,
        lastName: emp.lastName ?? null,
        email: emp.email ?? null,
        phone: emp.phone ?? null,
        tag: Array.isArray(emp.tag) ? (emp.tag?.[0] ?? null) : (emp.tag ?? null),
      }));
  }, [employeeData]);

  // SigningAuthorities for this site via generated hook
  const {
    data: saData,
    refetch: refetchSiteSA,
    loading: saLoading,
  } = useSigningAuthoritiesQuery({
    variables: { where: { Site: { uid: siteUid } }, options: { sort: [{ referenceId: "ASC" as any }] } },
    fetchPolicy: "cache-and-network",
  });

  const saNode = saData?.signingAuthorities?.[0] ?? null;
  const signingAuthoritiesUid: string | undefined = saNode?.uid;
  const authoritiesRefIds: string[] = saNode?.authorities ?? [];

  // Mutations
  const [createSANode] = useCreateSigningAuthoritiesMutation();
  const [updateSA] = useUpdateSigningAuthoritiesMutation();
  const [disconnectUser] = useDisconnectSigningVirtualUserMutation();
  const [reorderSA] = useReorderSigningAuthoritiesMutation();

  // Lazy-create SA when first modification happens

  // Local optimistic selection to hide selected from Available immediately
  const [selectedIds, setSelectedIds] = useState<string[]>(authoritiesRefIds);

  const selectedEmployees: EmployeeItem[] = useMemo(() => {
    if (!selectedIds?.length) return [];
    const byId = new Map(availableEmployees.map((e) => [e.id, e] as const));
    return selectedIds.map((refId) => byId.get(refId) ?? { id: refId, name: refId }).filter(Boolean) as EmployeeItem[];
  }, [selectedIds, availableEmployees]);

  const sourceEmployees: EmployeeItem[] = useMemo(
    () => availableEmployees.filter((e) => !selectedIds.includes(e.id)),
    [availableEmployees, selectedIds],
  );

  // PickList handlers
  const onPickListChange = useCallback(
    async (event: { source: EmployeeItem[]; target: EmployeeItem[] }) => {
      setIsMutating(true);
      let saUidToUse = signingAuthoritiesUid;
      if (!saUidToUse) {
        try {
          const res = await createSANode({
            variables: {
              input: [
                {
                  authorities: [],
                  Site: { connect: { where: { node: { uid: siteUid } } } },
                },
              ],
            },
          });
          saUidToUse = res.data?.createSigningAuthorities?.signingAuthorities?.[0]?.uid;
          if (!saUidToUse) return;
        } catch (e) {
          setIsMutating(false);
          return;
        }
      }

      const newTargetIds = event.target.map((e) => e.id);
      setSelectedIds(newTargetIds);
      const prevTargetIds = authoritiesRefIds;

      const added = newTargetIds.filter((id) => !prevTargetIds.includes(id));
      const removed = prevTargetIds.filter((id) => !newTargetIds.includes(id));

      // Build connectOrCreate and disconnect arrays
      const connectOrCreate = added.map((referenceId) => {
        const emp = availableEmployees.find((e) => e.id === referenceId);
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
      });

      const disconnect = removed.map((referenceId) => ({ where: { node: { referenceId } } }));

      // Single mutation: update authorities + connectOrCreate + disconnect
      try {
        await updateSA({
          variables: {
            where: { uid: saUidToUse },
            update: {
              authorities: newTargetIds,
              ...(connectOrCreate.length || disconnect.length
                ? {
                    VirtualEmployeeUsers: [
                      {
                        ...(connectOrCreate.length ? { connectOrCreate } : {}),
                        ...(disconnect.length ? { disconnect } : {}),
                      },
                    ],
                  }
                : {}),
            },
          },
        });

        await refetchSiteSA();
      } finally {
        setIsMutating(false);
      }
    },
    [signingAuthoritiesUid, authoritiesRefIds, availableEmployees, updateSA, refetchSiteSA],
  );

  // Manual reorder (if needed elsewhere)
  const onReorder = useCallback(
    async (newOrder: string[]) => {
      if (!signingAuthoritiesUid) return;
      await reorderSA({ variables: { where: { uid: signingAuthoritiesUid }, update: { authorities: newOrder } } });
      await refetchSiteSA();
    },
    [reorderSA, signingAuthoritiesUid, refetchSiteSA],
  );

  const employeeTemplate = (employee: EmployeeItem) => (
    <div className="flex align-items-center p-2 gap-3" style={{ borderBottom: "1px solid var(--surface-border)" }}>
      <div
        className="flex align-items-center justify-content-center bg-primary text-white border-circle"
        style={{ width: 40, height: 40, fontSize: 14 }}
      >
        {employee.name?.charAt(0)}
      </div>
      <div className="flex-1">
        <div className="font-medium" style={{ color: "var(--text-color)" }}>
          {employee.name}
        </div>
        {employee.email && (
          <div className="text-sm" style={{ color: "var(--text-color-secondary)" }}>
            {employee.email}
          </div>
        )}
      </div>
    </div>
  );

  const selectedItemTemplate = (employee: EmployeeItem) => {
    const order = selectedIds.findIndex((id) => id === employee.id) + 1;
    return (
      <div className="flex align-items-center p-2 gap-3" style={{ borderBottom: "1px solid var(--surface-border)" }}>
        <div
          className="flex align-items-center justify-content-center bg-primary text-white border-circle"
          style={{ width: 40, height: 40, fontSize: 14 }}
        >
          {employee.name?.charAt(0)}
        </div>
        <div className="flex-1">
          <div className="font-medium" style={{ color: "var(--text-color)" }}>
            {employee.name}
            {order > 0 && (
              <span
                className="ml-2"
                style={{
                  background: "var(--primary-color)",
                  color: "var(--primary-color-text)",
                  borderRadius: 12,
                  padding: "2px 8px",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {order}. {t("Signing Authority")}
              </span>
            )}
          </div>
          {employee.email && (
            <div className="text-sm" style={{ color: "var(--text-color-secondary)" }}>
              {employee.email}
            </div>
          )}
        </div>
      </div>
    );
  };

  const isBusy = isMutating || saLoading || employeesLoading || siteListLoading;

  if (isBusy) {
    return (
      <div className="flex justify-content-center align-items-center p-4">
        <i className="pi pi-spin pi-spinner" style={{ fontSize: "1.5rem" }} />
        <span className="ml-2">{t("Loading...")}</span>
      </div>
    );
  }

  return (
    <PickList
      source={sourceEmployees}
      target={selectedEmployees}
      onChange={onPickListChange as any}
      sourceItemTemplate={employeeTemplate}
      targetItemTemplate={selectedItemTemplate}
      breakpoint="1400px"
      sourceHeader={t("Available")}
      targetHeader={t("Selected")}
      sourceStyle={{ height: "400px", width: "100%" }}
      targetStyle={{ height: "400px", width: "100%" }}
      showSourceControls={false}
      showTargetControls={false}
      className="w-full"
    />
  );
}

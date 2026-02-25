import React, { useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { TabView, TabPanel } from "primereact/tabview";
import { PickList } from "primereact/picklist";
import { ProgressSpinner } from "primereact/progressspinner";
import BudgetSigningAuthorities from "./BudgetSigningAuthorities";
import { Card } from "primereact/card";
import { useAuthorityManagement } from "./useAuthorityManagement";
import { useEmployeesGuideQuery } from "../../../../graphql/queries/employee/employeeGuide.queries.general.hooks";
import { useSiteListQuery } from "@/graphql/queries/site/siteList.queries.general.hooks";
import {
  useBoardMembersQuery,
  useCentralPersonnelAuthoritiesQuery,
  useSitePersonnelsQuery,
} from "../../../../graphql/queries/site/writtenInstructions.queries.general.hooks";
import {
  useCreateBoardMembersMutation,
  useUpdateBoardMembersMutation,
  useCreateCentralPersonnelAuthoritiesMutation,
  useUpdateCentralPersonnelAuthoritiesMutation,
  useCreateSitePersonnelsMutation,
  useUpdateSitePersonnelsMutation,
} from "../../../../graphql/mutations/site/writtenInstructions.mutation.general.hooks";
import * as Types from "../../../../graphql/types/employee.generalTypes";

type EmployeeItem = {
  id: string;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  tag?: string | null;
};

export const SigningAuthorities = ({ siteListData }: { siteListData?: any } = {}) => {
  const params = useParams();
  const siteId = params.id || "";
  const { t } = useTranslation(["common"]);

  const { data: siteListDataQuery, loading: siteListLoading } = useSiteListQuery({
    variables: {
      where: {
        workSpace_ALL: {
          referenceId: siteId || "",
        },
      },
    },
  });

  const siteUid = siteListDataQuery?.sites?.[0]?.uid;

  const {
    data: employeeData,
    loading: employeesLoading,
    error,
  } = useEmployeesGuideQuery({
    variables: {
      where: {
        isActive: true,
        isDeleted: false,
        workSpaces_ALL: { referenceId: siteId },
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

  // Tag constants for filtering
  const AUTHORITY_TAGS = {
    BOARD_MEMBER: "Yönetim",
    CENTRAL_PERSONNEL: "Merkezi Personel",
    SITE_PERSONNEL: "Site Personeli",
  };

  // Filter employees by tag for each authority type
  const boardEmployees = useMemo(
    () => availableEmployees.filter((emp) => emp.tag === AUTHORITY_TAGS.BOARD_MEMBER),
    [availableEmployees],
  );

  const centralEmployees = useMemo(
    () => availableEmployees.filter((emp) => emp.tag === AUTHORITY_TAGS.CENTRAL_PERSONNEL),
    [availableEmployees],
  );

  const sitePersEmployees = useMemo(
    () => availableEmployees.filter((emp) => emp.tag === AUTHORITY_TAGS.SITE_PERSONNEL),
    [availableEmployees],
  );

  // Mutating states are managed inside useAuthorityManagement hook per authority

  const {
    data: boardData,
    refetch: refetchBoard,
    loading: boardLoading,
  } = useBoardMembersQuery({
    variables: { where: { Site: { uid: siteUid } } },
    fetchPolicy: "cache-and-network",
    skip: !siteUid,
  });

  const {
    data: centralData,
    refetch: refetchCentral,
    loading: centralLoading,
  } = useCentralPersonnelAuthoritiesQuery({
    variables: { where: { Site: { uid: siteUid } } },
    fetchPolicy: "cache-and-network",
    skip: !siteUid,
  });

  const {
    data: sitePersData,
    refetch: refetchSitePers,
    loading: sitePersLoading,
  } = useSitePersonnelsQuery({
    variables: { where: { Site: { uid: siteUid } } },
    fetchPolicy: "cache-and-network",
    skip: !siteUid,
  });

  const boardNode = boardData?.boardMembers?.[0] ?? null;
  const centralNode = centralData?.centralPersonnelAuthorities?.[0] ?? null;
  const sitePersNode = sitePersData?.sitePersonnels?.[0] ?? null;

  const boardSelectedIds = useMemo(
    () => (boardNode?.VirtualEmployeeUsers ?? []).map((u: any) => String(u.referenceId)).filter(Boolean),
    [boardNode],
  );
  const centralSelectedIds = useMemo(
    () => (centralNode?.VirtualEmployeeUsers ?? []).map((u: any) => String(u.referenceId)).filter(Boolean),
    [centralNode],
  );
  const sitePersSelectedIds = useMemo(
    () => (sitePersNode?.VirtualEmployeeUsers ?? []).map((u: any) => String(u.referenceId)).filter(Boolean),
    [sitePersNode],
  );

  // Local selections and onChange handlers are fully managed by the hook

  const [createBoard] = useCreateBoardMembersMutation();
  const [updateBoard] = useUpdateBoardMembersMutation();
  const [createCentral] = useCreateCentralPersonnelAuthoritiesMutation();
  const [updateCentral] = useUpdateCentralPersonnelAuthoritiesMutation();
  const [createSitePers] = useCreateSitePersonnelsMutation();
  const [updateSitePers] = useUpdateSitePersonnelsMutation();

  const board = useAuthorityManagement({
    siteUid,
    authorityNode: boardNode,
    selectedIdsFromServer: boardSelectedIds,
    employeeList: boardEmployees,
    createAuthority: createBoard,
    updateAuthority: updateBoard,
    refetchAuthority: refetchBoard,
    getNodeUidFromRefetch: (res) => res?.data?.boardMembers?.[0]?.uid,
  });

  const central = useAuthorityManagement({
    siteUid,
    authorityNode: centralNode,
    selectedIdsFromServer: centralSelectedIds,
    employeeList: centralEmployees,
    createAuthority: createCentral,
    updateAuthority: updateCentral,
    refetchAuthority: refetchCentral,
    getNodeUidFromRefetch: (res) => res?.data?.centralPersonnelAuthorities?.[0]?.uid,
  });

  const site = useAuthorityManagement({
    siteUid,
    authorityNode: sitePersNode,
    selectedIdsFromServer: sitePersSelectedIds,
    employeeList: sitePersEmployees,
    createAuthority: createSitePers,
    updateAuthority: updateSitePers,
    refetchAuthority: refetchSitePers,
    getNodeUidFromRefetch: (res) => res?.data?.sitePersonnels?.[0]?.uid,
  });

  const employeeTemplate = (employee: EmployeeItem) => {
    return (
      <div className="flex align-items-center p-2 gap-3" style={{ borderBottom: "1px solid var(--surface-border)" }}>
        <div
          className="flex align-items-center justify-content-center bg-primary text-white border-circle"
          style={{ width: "40px", height: "40px", fontSize: "14px" }}
        >
          {employee.name.charAt(0)}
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
  };

  const $containerStyle = {
    padding: "1rem",
    maxWidth: "1200px",
    margin: "0 auto",
  };

  const $tabViewStyle = {
    marginTop: "0.5rem",
  };

  const $tabContentStyle = {
    padding: "1rem 0",
  };

  const $warningStyle = {
    backgroundColor: "#fff3cd",
    border: "1px solid #ffecb5",
    borderRadius: "6px",
    padding: "12px 16px",
    marginBottom: "20px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  };

  const $warningTextStyle = {
    color: "#856404",
    fontSize: "14px",
    fontWeight: "500",
  };

  const $formGroupStyle = {
    marginBottom: "1.5rem",
  };

  const $labelStyle = {
    fontWeight: "600",
    marginBottom: "0.5rem",
    display: "block",
    color: "var(--text-color)",
  };

  // Only block the page while initial base data is loading
  const isBusy = employeesLoading || siteListLoading;

  return (
    <div style={$containerStyle}>
      {isBusy && (
        <div className="flex justify-content-center align-items-center p-4">
          <i className="pi pi-spin pi-spinner" style={{ fontSize: "2rem" }}></i>
          <span className="ml-2">{t("Loading...")}</span>
        </div>
      )}

      {error && (
        <div
          className="p-3 mb-3"
          style={{ backgroundColor: "#fed7d7", border: "1px solid #feb2b2", borderRadius: "6px" }}
        >
          <div className="flex align-items-center">
            <i className="pi pi-exclamation-circle text-red-500 mr-2"></i>
            <span className="text-red-700">{t("Error loading employee data")}</span>
          </div>
        </div>
      )}

      {!isBusy && !error && (
        <TabView style={$tabViewStyle}>
          <TabPanel header={t("Budget Signing Authorities")}>
            <div style={$tabContentStyle}>
              <BudgetSigningAuthorities siteId={siteId} />
            </div>
          </TabPanel>

          <TabPanel header={t("Written Instructions Authorities")}>
            <div style={$tabContentStyle}>
              {/* <div style={$warningStyle}>
                <i className="pi pi-exclamation-triangle" style={{ color: "#856404" }}></i>
                <span style={$warningTextStyle}>
                  {t("Filter people to be selected in each combobox according to their position.") || 
                   "Her bir combobox'da seçilecek kişiler pozisyona göre filtrelenecek."}
                </span>
              </div> */}

              <div className="grid">
                <div className="col-12">
                  <div style={$formGroupStyle}>
                    <label style={$labelStyle}>{t("Central Personnel Authority")}</label>
                    {(centralLoading || central.isMutating) && (
                      <div className="form-spinner mb-2">
                        <ProgressSpinner />
                      </div>
                    )}
                    <PickList
                      source={central.available}
                      target={central.selected}
                      onChange={central.onChange}
                      itemTemplate={employeeTemplate}
                      breakpoint="1400px"
                      sourceHeader={t("Available")}
                      targetHeader={t("Selected")}
                      sourceStyle={{ height: "300px", width: "100%" }}
                      targetStyle={{ height: "300px", width: "100%" }}
                      showSourceControls={false}
                      showTargetControls={false}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="col-12">
                  <div style={$formGroupStyle}>
                    <label style={$labelStyle}>{t("Board Member")}</label>
                    {(boardLoading || board.isMutating) && (
                      <div className="form-spinner mb-2">
                        <ProgressSpinner />
                      </div>
                    )}
                    <PickList
                      source={board.available}
                      target={board.selected}
                      onChange={board.onChange}
                      itemTemplate={employeeTemplate}
                      breakpoint="1400px"
                      sourceHeader={t("Available")}
                      targetHeader={t("Selected")}
                      sourceStyle={{ height: "300px", width: "100%" }}
                      targetStyle={{ height: "300px", width: "100%" }}
                      showSourceControls={false}
                      showTargetControls={false}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="col-12">
                  <div style={$formGroupStyle}>
                    <label style={$labelStyle}>{t("Site Personnel")}</label>
                    {(sitePersLoading || site.isMutating) && (
                      <div className="form-spinner mb-2">
                        <ProgressSpinner />
                      </div>
                    )}
                    <PickList
                      source={site.available}
                      target={site.selected}
                      onChange={site.onChange}
                      itemTemplate={employeeTemplate}
                      breakpoint="1400px"
                      sourceHeader={t("Available")}
                      targetHeader={t("Selected")}
                      sourceStyle={{ height: "300px", width: "100%" }}
                      targetStyle={{ height: "300px", width: "100%" }}
                      showSourceControls={false}
                      showTargetControls={false}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          </TabPanel>
        </TabView>
      )}
    </div>
  );
};

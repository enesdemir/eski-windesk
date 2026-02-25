import React, { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { MultiSelect } from "primereact/multiselect";
import { Tag } from "primereact/tag";
import { Paginator } from "primereact/paginator";
import { Toast } from "primereact/toast";
import { useRef } from "react";
import { ApprovalStage } from "../types";
import { useGetUsersWithoutWorkspacesByIdLazyQuery } from "../../../../graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import {
  useUpdateStageReviewersMutation,
  useRemoveReviewerFromStageMutation,
} from "../../../../graphql/mutations/employee/jobApplicationFlow.mutation.hooks";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import { useGetAssignedStageReviewersQuery } from "@/graphql/queries/employee/jobApplication.queries.general.hooks";
import { SortDirection, type GetUsersWithoutWorkspacesByIdQuery } from "../../../../graphql/types/user.generalTypes.d";

interface ReviewerFormProps {
  stage: ApprovalStage | null;
  onSubmit: () => void;
  onCancel: () => void;
  dialogVisible?: boolean;
  title?: string;
  hideFooterButtons?: boolean; // optional, ignored; kept for compatibility
}

type ParentUser = GetUsersWithoutWorkspacesByIdQuery["users"][number]["parentOfUsers"][number];

export const ReviewerForm: React.FC<ReviewerFormProps> = ({ stage, onSubmit, onCancel, dialogVisible, title }) => {
  const { t } = useTranslation();
  const toast = useRef<Toast>(null);
  const [availableUsers, setAvailableUsers] = useState<ParentUser[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [updateStageReviewers] = useUpdateStageReviewersMutation();
  const [removeReviewerMutation, { loading: removing }] = useRemoveReviewerFromStageMutation();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(800); // Sayfa başına 20 kullanıcı
  const [totalCount, setTotalCount] = useState(0);
  const [allUsersLoaded, setAllUsersLoaded] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const [fetchUsers, { data: usersData }] = useGetUsersWithoutWorkspacesByIdLazyQuery();
  const { data: assignedData, refetch: refetchAssigned } = useGetAssignedStageReviewersQuery({
    variables: {
      where: { uid: stage?.uid as any },
      assignedReviewersWhere2: { assignedStagesConnection_SOME: { edge: { isDeleted: false } } },
    },
    skip: !stage?.uid,
    fetchPolicy: "network-only",
  });

  // Currently assigned reviewer ids of the stage
  const existingAssignedIds = useMemo(() => {
    const reviewers = assignedData?.approvalStages?.[0]?.assignedReviewers || [];
    return new Set(
      reviewers.map((r: any) => r?.uid).filter((x: any) => typeof x === "string" && x.length > 0) as string[],
    );
  }, [assignedData]);

  useEffect(() => {
    if (stage) {
      const presetIds = ((stage.assignedReviewers as any[]) || []).map((r: any) => r?.uid).filter(Boolean) as string[];
      setSelectedUserIds(presetIds);
      loadAvailableUsers(0, false); // İlk sayfayı yükle
    }
  }, [stage]);

  useEffect(() => {
    const reviewers = assignedData?.approvalStages?.[0]?.assignedReviewers || [];
    if (reviewers.length) {
      const uids = reviewers.map((r: any) => r?.uid).filter((x: any) => typeof x === "string" && x.length > 0);
      if (uids.length) setSelectedUserIds(uids as string[]);
      setAvailableUsers((prev) => {
        const byId = new Map(prev.map((u) => [u.uid, u] as const));
        for (const r of reviewers as any[]) {
          if (r?.uid && !byId.has(r.uid)) {
            byId.set(r.uid, {
              uid: r.uid,
              firstName: r.firstName || "",
              lastName: r.lastName || "",
              email: r.email || "",
              username: "",
              referenceId: "",
              __typename: "User",
              isSystemUser: null,
              company: "",
              phone: "",
              department: r.department || "",
              jobTitle: "",
              tag: [],
              isActive: null,
              image: [],
            } as any);
          }
        }
        return Array.from(byId.values());
      });
    }
  }, [assignedData]);

  // Note: Assigned reviewers can be pre-filled via stage prop when provided

  const loadAvailableUsers = async (page: number = 0, append: boolean = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      const offset = page * pageSize;

      const result = await fetchUsers({
        variables: {
          where: { isDeleted: false },
          parentOfUsersWhere2: { isDeleted: false },
          parentOfUsersAggregateWhere2: { isDeleted: false },
          options: {
            limit: pageSize,
            offset: offset,
            sort: [{ username: SortDirection.Asc }],
          },
        },
      });

      const source = result?.data?.users || usersData?.users || [];
      const fetched: ParentUser[] = ((source.flatMap((u: any) => u.parentOfUsers) || []) as ParentUser[]).filter(
        Boolean,
      );

      // Toplam kullanıcı sayısını aggregate'den al
      const totalCountFromAggregate = source[0]?.parentOfUsersAggregate?.count || 0;
      setTotalCount(totalCountFromAggregate);

      if (append) {
        // Mevcut listeye yeni kullanıcıları ekle, duplikasyonları önle
        setAvailableUsers((prev) => {
          const existingIds = new Set(prev.map((u) => u.uid));
          const newUsers = fetched.filter((u) => !existingIds.has(u.uid));
          return [...prev, ...newUsers];
        });
      } else {
        setAvailableUsers(fetched);
      }

      // Preserve already selected ids from assigned reviewers; only set from fetched when nothing is selected yet
      if (!selectedUserIds.length && stage?.assignedReviewers?.length) {
        const assignedUids = new Set((stage.assignedReviewers as any[]).map((r: any) => r?.uid).filter(Boolean));
        const intersecting = fetched
          .filter((u) => assignedUids.has(u.uid))
          .map((u) => u.uid)
          .filter((id): id is string => typeof id === "string" && id.length > 0);
        if (intersecting.length) setSelectedUserIds(intersecting);
      }

      // Tüm kullanıcıların yüklenip yüklenmediğini kontrol et
      const currentTotal = append ? availableUsers.length + fetched.length : fetched.length;
      setAllUsersLoaded(currentTotal >= totalCountFromAggregate);
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleSaveReviewers = async () => {
    if (!stage) return;

    try {
      setLoading(true);
      const byId = new Map(availableUsers.map((u) => [u.uid, u] as const));

      // Get all selected reviewers (both existing and new)
      const allSelectedIds = selectedUserIds;
      console.log("All selected reviewer IDs:", allSelectedIds);
      console.log("Existing assigned IDs:", Array.from(existingAssignedIds));

      // Create reviewers input for ALL selected reviewers
      const reviewersInput = allSelectedIds
        .map((id) => byId.get(id))
        .filter(Boolean)
        .map((user) => ({
          uid: (user as ParentUser).uid,
          referenceId: (user as any).referenceId,
          firstName: (user as ParentUser).firstName,
          lastName: (user as ParentUser).lastName,
          email: (user as ParentUser).email,
          role: "HR_SPECIALIST",
          department: (user as any).department || "",
          isDeleted: false,
        })) as any;

      console.log("Reviewers input:", reviewersInput);

      // If no reviewers selected, nothing to update; just close
      if (!reviewersInput.length) {
        onSubmit();
        setLoading(false);
        return;
      }

      const { errors } = await updateStageReviewers({
        variables: {
          stageId: stage?.uid as string,
          reviewers: reviewersInput,
        },
      });
      if (errors && errors.length) throw new Error(errors[0].message);

      // Show success toast
      toast.current?.show({
        severity: "success",
        summary: t("Success"),
        detail: t("Reviewers updated successfully"),
      });

      await refetchAssigned();
      onSubmit();
    } catch (error) {
      console.error("Error updating reviewers:", error);
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: error instanceof Error ? error.message : t("Failed to update reviewers"),
      });
    } finally {
      setLoading(false);
    }
  };

  // Allow SignumGeneralDialog header Save to trigger reviewers save
  useEffect(() => {
    const handler = () => {
      if (!loading) handleSaveReviewers();
    };
    window.addEventListener("reviewer-save", handler);
    return () => window.removeEventListener("reviewer-save", handler);
  }, [loading, availableUsers, selectedUserIds, stage]);

  const handlePageChange = (event: any) => {
    const newPage = event.page;
    setCurrentPage(newPage);
    loadAvailableUsers(newPage, false);
  };

  const loadAllUsers = async () => {
    try {
      setLoading(true);
      setAllUsersLoaded(true);

      // Kaç sayfa yüklememiz gerektiğini hesapla
      const totalPages = Math.ceil(totalCount / pageSize);
      const allUsers: ParentUser[] = [...availableUsers];

      // Kalan tüm sayfaları yükle
      for (let page = 1; page < totalPages; page++) {
        const offset = page * pageSize;
        const result = await fetchUsers({
          variables: {
            where: { isDeleted: false },
            parentOfUsersWhere2: { isDeleted: false },
            parentOfUsersAggregateWhere2: { isDeleted: false },
            options: {
              limit: pageSize,
              offset: offset,
              sort: [{ username: SortDirection.Asc }],
            },
          },
        });

        const source = result?.data?.users || [];
        const fetched: ParentUser[] = ((source.flatMap((u: any) => u.parentOfUsers) || []) as ParentUser[]).filter(
          Boolean,
        );

        // Yeni kullanıcıları ekle, duplikasyonları önle
        const existingIds = new Set(allUsers.map((u) => u.uid));
        const newUsers = fetched.filter((u) => !existingIds.has(u.uid));
        allUsers.push(...newUsers);
      }

      setAvailableUsers(allUsers);
    } catch (error) {
      console.error("Error loading all users:", error);
    } finally {
      setLoading(false);
    }
  };

  const userTemplate = (user: ParentUser) => {
    return (
      <div className="flex align-items-center gap-2">
        <div>
          <div className="font-semibold">
            {user.firstName} {user.lastName}
          </div>
          <div className="text-sm text-color-secondary">{user.email}</div>
        </div>
        <Tag value={(user as any).role || ""} severity="info" />
        <Tag value={(user as any).department || ""} severity="info" />
      </div>
    );
  };

  const roleTemplate = (user: ParentUser) => {
    const roleLabels = {
      HR_MANAGER: t("HR Manager"),
      HR_SPECIALIST: t("HR Specialist"),
      OPERATIONS_MANAGER: t("Operations Manager"),
      TECH_LEAD: t("Tech Lead"),
      GENERAL_MANAGER: t("General Manager"),
    } as Record<string, string>;

    const val = (user as any).role as string;
    return <Tag value={roleLabels[val] || val || ""} severity="info" />;
  };

  const departmentTemplate = (user: ParentUser) => {
    return <Tag value={(user as any).department || ""} severity="info" />;
  };

  // Seçili kullanıcıların her zaman görünür olması için combined options oluştur
  const combinedOptions = useMemo(() => {
    const selectedUsers = selectedUserIds
      .map((id) => availableUsers.find((u) => u.uid === id))
      .filter(Boolean) as ParentUser[];

    const unselectedUsers = availableUsers.filter((u) => u.uid && !selectedUserIds.includes(u.uid));

    return [...selectedUsers, ...unselectedUsers];
  }, [availableUsers, selectedUserIds]);

  const content = (
    <div className="reviewer-form">
      <Toast ref={toast} />
      <div className="mb-4">
        <h4>
          {t("Assign Reviewers to:")} {t(stage?.name || "")}
        </h4>
        <p className="text-color-secondary">{t("Select users who will review applications at this stage.")}</p>
      </div>

      <div className="mb-4">
        {loading && (
          <div className="flex justify-content-center mb-3">
            <i className="pi pi-spin pi-spinner" style={{ fontSize: "1.5rem" }}></i>
            <span className="ml-2">{t("Loading users...")}</span>
          </div>
        )}
        <MultiSelect
          value={selectedUserIds}
          onChange={(e) => setSelectedUserIds(((e.value as any[]) || []) as string[])}
          options={combinedOptions}
          optionLabel="firstName"
          optionValue="uid"
          placeholder={t("Select reviewers")}
          display="chip"
          className="w-full"
          itemTemplate={userTemplate}
          selectedItemTemplate={(userId: string | null | undefined) => {
            const u = combinedOptions.find((x) => x.uid === userId);
            return u ? `${u.firstName} ${u.lastName}` : "";
          }}
          disabled={loading}
          filter
          filterPlaceholder={t("Search users...")}
          filterBy="firstName,lastName,email"
          showClear
        />

        {/* Pagination Controls */}
        <div className="flex justify-content-between align-items-center mt-3">
          <div className="text-sm text-color-secondary">
            {!allUsersLoaded && (
              <span className="ml-2">
                ({t("Page")} {currentPage + 1} {t("of")} {Math.ceil(totalCount / pageSize)})
              </span>
            )}
          </div>

          <div className="flex gap-2">
            {!allUsersLoaded && totalCount > pageSize && (
              <Button
                label={t("Load All Users")}
                icon="pi pi-download"
                className="p-button-outlined p-button-sm"
                onClick={loadAllUsers}
                loading={loading}
              />
            )}
          </div>
        </div>

        {!allUsersLoaded && totalCount > pageSize && (
          <div className="mt-3">
            <Paginator
              first={currentPage * pageSize}
              rows={pageSize}
              totalRecords={totalCount}
              onPageChange={handlePageChange}
              template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink"
              className="p-paginator-sm"
            />
          </div>
        )}
      </div>

      {selectedUserIds.length > 0 && (
        <div className="mb-4">
          <h5>{t("Selected Reviewers:")}</h5>
          <div className="selected-reviewers">
            {selectedUserIds.map((id) => {
              const user = combinedOptions.find((u) => u.uid === id);
              if (!user) return null;
              return (
                <div key={user.uid} className="reviewer-item">
                  <div className="reviewer-info">
                    <span className="font-semibold">
                      {user.firstName} {user.lastName}
                    </span>
                    <span className="text-color-secondary ml-2">({user.email})</span>
                  </div>
                  <div className="reviewer-tags">
                    {roleTemplate(user)}
                    {departmentTemplate(user)}
                  </div>
                  <div>
                    <Button
                      icon="pi pi-trash"
                      className="p-button-text p-button-danger p-button-sm"
                      loading={removing}
                      onClick={async () => {
                        try {
                          // Assigned reviewers'dan doğru reviewerId'yi bul
                          const assignedReviewers = assignedData?.approvalStages?.[0]?.assignedReviewers || [];
                          const assignedReviewer = assignedReviewers.find((r: any) => r?.uid === user.uid);

                          if (!assignedReviewer) {
                            toast.current?.show({
                              severity: "error",
                              summary: t("Error"),
                              detail: t("Reviewer not found in assigned list"),
                            });
                            return;
                          }

                          const { errors } = await removeReviewerMutation({
                            variables: {
                              stageId: stage?.uid as any,
                              reviewerId: assignedReviewer.referenceId,
                            },
                          });

                          if (errors && errors.length) {
                            throw new Error(errors[0].message);
                          }

                          toast.current?.show({
                            severity: "success",
                            summary: t("Success"),
                            detail: t("Reviewer removed successfully"),
                          });

                          // UI state: çıkarılan kullanıcıyı seçili id'lerden kaldır
                          setSelectedUserIds((prev) => prev.filter((id) => id !== user.uid));

                          // Assigned data'yı yenile ki UI doğru güncellensin
                          await refetchAssigned();
                        } catch (e) {
                          console.error("Failed to remove reviewer", e);
                          toast.current?.show({
                            severity: "error",
                            summary: t("Error"),
                            detail: e instanceof Error ? e.message : t("Failed to remove reviewer"),
                          });
                        }
                      }}
                      tooltip={t("Remove")}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <style>{`
        .selected-reviewers {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .reviewer-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.5rem;
          border: 1px solid var(--surface-border);
          border-radius: 4px;
          background: var(--surface-50);
        }

        .reviewer-info {
          display: flex;
          align-items: center;
        }

        .reviewer-tags {
          display: flex;
          gap: 0.25rem;
        }
      `}</style>
    </div>
  );

  if (typeof dialogVisible !== "undefined") {
    return (
      <SignumGeneralDialog
        show={dialogVisible}
        onHide={onCancel}
        title={title ?? t("Assign Reviewers")}
        handleSubmit={handleSaveReviewers}
        dialogStyle={{ width: "50vw" }}
      >
        {content}
      </SignumGeneralDialog>
    );
  }

  return content;
};

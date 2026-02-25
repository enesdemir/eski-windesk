import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card } from "primereact/card";
import { Badge } from "primereact/badge";
import { Dialog } from "primereact/dialog";
import { InputTextarea } from "primereact/inputtextarea";
import { Button } from "primereact/button";
import { SignumGeneralDialog, SignumLoading } from "@/components/SignumComponents";
import { useEmployeeIdCardsLazyQuery, useEmployeesLazyQuery } from "@/graphql/queries/employee/employee.queries.general.hooks";
import { useUpdateCardMutation } from "@/graphql/mutations/employee/employee.mutation.hooks";
import { EmployeeIdCardsQuery, EmployeesQuery } from "@/graphql/types/employee.generalTypes";
import useToast from "@/hooks/useToast";
import DefineCard from "@/pages/Employee/components/DefineCard";
import PrintCard from "@/pages/Employee/components/PrintCard";
import PrintCardV2 from "@/pages/Employee/components/CardV2/PrintCardV2";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { useAppSelector } from "@/app/hook";

interface ManageIdCardsModalProps {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  requestedByReferenceId: string | null | undefined;
}

export const ManageIdCardsModal = ({
  show,
  setShow,
  requestedByReferenceId,
}: ManageIdCardsModalProps) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const employeeCardV2Flag = useFeatureFlag("employee_card_v2");
  const language = useAppSelector((state) => state.language.language);
  const [hasEmployee, setHasEmployee] = useState<boolean | null>(null);
  const [checkingEmployee, setCheckingEmployee] = useState(false);
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const [defineCardDialogVisible, setDefineCardDialogVisible] = useState(false);
  const [cardToDeactivate, setCardToDeactivate] =
    useState<NonNullable<EmployeeIdCardsQuery["employeeCards"]>[number] | null>(null);
  const [deactivateDialogVisible, setDeactivateDialogVisible] = useState(false);
  const [deactivationReason, setDeactivationReason] = useState("");
  const [deactivationError, setDeactivationError] = useState<string | null>(null);
  const [printCardDia, setPrintCardDia] = useState(false);
  const [employeeDataForPrint, setEmployeeDataForPrint] = useState<EmployeesQuery["employees"][0] | null>(null);
  const [loadingEmployeeForPrint, setLoadingEmployeeForPrint] = useState(false);

  const [fetchEmployees, { loading: employeesLoading }] = useEmployeesLazyQuery({
    notifyOnNetworkStatusChange: true,
  });

  const [fetchEmployeeForPrint, { loading: fetchEmployeeForPrintLoading }] = useEmployeesLazyQuery({
    notifyOnNetworkStatusChange: true,
  });

  const [fetchEmployeeIdCards, { data: employeeIdCardsData, loading: employeeIdCardsLoading, refetch: refetchIdCards }] =
    useEmployeeIdCardsLazyQuery({
      notifyOnNetworkStatusChange: true,
    });

  const [updateCardMutation] = useUpdateCardMutation();

  useEffect(() => {
    if (!show) {
      // Reset state when modal is closed
      setHasEmployee(null);
      setCheckingEmployee(false);
      setEmployeeId(null);
      setDefineCardDialogVisible(false);
      setCardToDeactivate(null);
      setDeactivateDialogVisible(false);
      setDeactivationReason("");
      setDeactivationError(null);
      setPrintCardDia(false);
      setEmployeeDataForPrint(null);
      return;
    }

    if (show && requestedByReferenceId) {
      // First, check if employee exists
      setCheckingEmployee(true);
      setHasEmployee(null);
      
      fetchEmployees({
        variables: {
          where: {
            userOfEmployee: {
              referenceId: requestedByReferenceId,
            },
            isDeleted: false,
          },
          options: {
            limit: 1,
          },
        },
      })
        .then((res) => {
          const employeeExists = !!(res?.data?.employees && res.data.employees.length > 0);
          setHasEmployee(employeeExists);
          setCheckingEmployee(false);

          if (employeeExists && res?.data?.employees?.[0]?.uid) {
            // Store the employee ID for DefineCard
            setEmployeeId(res.data.employees[0].uid);
            
            // If employee exists, fetch ID cards
            fetchEmployeeIdCards({
              variables: {
                where: {
                  usingOfEmployee: {
                    userOfEmployee: {
                      referenceId: requestedByReferenceId,
                    },
                  },
                  isDeleted: false,
                },
                options: {
                  // No pagination - fetch all cards
                },
              },
            }).catch((err) => {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: err.response ? err.response.data.message : err.message,
                life: 3000,
              });
            });
          }
        })
        .catch((err) => {
          setCheckingEmployee(false);
          setHasEmployee(false);
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    }
  }, [show, requestedByReferenceId, fetchEmployees, fetchEmployeeIdCards, toast, t]);

  const handleRequestDeactivateCard = (
    card: NonNullable<EmployeeIdCardsQuery["employeeCards"]>[number],
  ) => {
    if (!card?.uid || card.isActive === false) {
      return;
    }

    setCardToDeactivate(card);
    setDeactivationReason("");
    setDeactivationError(null);
    setDeactivateDialogVisible(true);
  };

  const handleConfirmDeactivation = async () => {
    if (!cardToDeactivate?.uid) return;

    const reason = deactivationReason.trim();
    if (!reason) {
      setDeactivationError(t("Deactivation reason is required"));
      return;
    }

    try {
      await updateCardMutation({
        variables: {
          updateCardInput: {
            uid: cardToDeactivate.uid,
            isActive: false,
            deactivationReason: reason,
          },
        },
      });

      if (refetchIdCards) {
        await refetchIdCards();
      }

      setDeactivateDialogVisible(false);
      setCardToDeactivate(null);
      setDeactivationReason("");
      setDeactivationError(null);

      toast?.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("Card deactivated successfully"),
        life: 3000,
      });
    } catch (error: any) {
      console.error("Failed to deactivate card:", error);
      setDeactivationError(t("Failed to deactivate card"));
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: error.response ? error.response.data.message : error.message,
        life: 3000,
      });
    }
  };

  const handleCancelDeactivation = () => {
    setDeactivateDialogVisible(false);
    setCardToDeactivate(null);
    setDeactivationReason("");
    setDeactivationError(null);
  };

  const hasActiveCards = employeeIdCardsData?.employeeCards?.some((card) => !card.isDeleted && card.isActive === true) ?? false;

  const handleFetchEmployeeData = () => {
    if (refetchIdCards) {
      refetchIdCards();
    }
  };

  const handlePrintCard = async (cardEmployeeId: string) => {
    if (!cardEmployeeId) return;

    setLoadingEmployeeForPrint(true);
    try {
      const res = await fetchEmployeeForPrint({
        variables: {
          where: {
            uid: cardEmployeeId,
            isDeleted: false,
          },
          imageOfEmployeeWhere2: {
            isDeleted: false,
          },
        },
      });

      if (res?.data?.employees && res.data.employees.length > 0) {
        setEmployeeDataForPrint(res.data.employees[0]);
        setPrintCardDia(true);
      } else {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Employee data not found"),
          life: 3000,
        });
      }
    } catch (error: any) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: error.response ? error.response.data.message : error.message,
        life: 3000,
      });
    } finally {
      setLoadingEmployeeForPrint(false);
    }
  };

  return (
    <SignumGeneralDialog
      title={t("Manage ID Cards")}
      show={show}
      setShow={setShow}
      dialogStyle={{ width: "80vw", maxWidth: "1200px" }}
    >
      {checkingEmployee || employeesLoading ? (
        <SignumLoading />
      ) : hasEmployee === false ? (
        <div className="col-12">
          <div className="text-center p-4">
            <div className="flex align-items-center justify-content-center gap-2 mb-3">
              <i className="pi pi-exclamation-triangle text-orange-500" style={{ fontSize: "2rem" }}></i>
            </div>
            <p className="text-lg font-semibold text-orange-500">{t("User has no employee record")}</p>
            <p className="text-sm text-600 mt-2">{t("This user is not associated with any employee record.")}</p>
          </div>
        </div>
      ) : employeeIdCardsLoading ? (
        <SignumLoading />
      ) : (
        <div>
          <div className="flex justify-content-end mb-3">
            <Button
              label={t("Define Card")}
              icon="pi pi-plus"
              onClick={() => setDefineCardDialogVisible(true)}
              disabled={hasActiveCards}
              tooltip={hasActiveCards ? t("Cannot define a new card while there are active cards") : t("Define a new card")}
              tooltipOptions={{ position: "bottom" }}
            />
          </div>
          <div className="grid">
          {employeeIdCardsData?.employeeCards && employeeIdCardsData.employeeCards.length > 0 ? (
            employeeIdCardsData.employeeCards
              .filter((card) => !card.isDeleted)
              .map((card) => {
              const employee = card.usingOfEmployee;
              const employeeName = employee
                ? [employee.firstName, employee.lastName]
                    .filter((x) => x && x.trim().length > 0)
                    .join(" ") || employee.name || "-"
                : "-";
              const cardNumber = card.cardNumber || "-";
              const description = card.description || "-";
              const isActive = card.isActive;
              const createdAt = card.createdAt ? new Date(card.createdAt).toLocaleDateString() : "-";

              return (
                <div key={card.uid} className="col-12 md:col-6 lg:col-4">
                  <Card
                    title={cardNumber}
                    style={{
                      marginBottom: "1rem",
                      height: "100%",
                      opacity: isActive ? 1 : 0.7,
                    }}
                  >
                    <div className="flex flex-column gap-2">
                      <div className="flex align-items-center justify-content-between">
                        <span className="text-sm font-semibold">{t("Employee")}:</span>
                        <span className="text-sm">{employeeName}</span>
                      </div>
                      {employee?.jobTitle && (
                        <div className="flex align-items-center justify-content-between">
                          <span className="text-sm font-semibold">{t("Job Title")}:</span>
                          <span className="text-sm">{employee.jobTitle}</span>
                        </div>
                      )}
                      {employee?.Company?.name && (
                        <div className="flex align-items-center justify-content-between">
                          <span className="text-sm font-semibold">{t("Company")}:</span>
                          <span className="text-sm">{employee.Company.name}</span>
                        </div>
                      )}
                      {description !== "-" && (
                        <div className="flex flex-column gap-1">
                          <span className="text-sm font-semibold">{t("Description")}:</span>
                          <span className="text-sm">{description}</span>
                        </div>
                      )}
                      <div className="flex align-items-center justify-content-between">
                        <span className="text-sm font-semibold">{t("Status")}:</span>
                        <Badge
                          severity={isActive ? "success" : "danger"}
                          value={isActive ? t("Active") : t("Inactive")}
                        />
                      </div>
                      {card.deactivationReason && (
                        <div className="flex flex-column gap-1">
                          <span className="text-sm font-semibold">{t("Deactivation Reason")}:</span>
                          <span className="text-sm text-red-500">{card.deactivationReason}</span>
                        </div>
                      )}
                      <div className="flex align-items-center justify-content-between">
                        <span className="text-sm font-semibold">{t("Created At")}:</span>
                        <span className="text-sm">{createdAt}</span>
                      </div>
                      {isActive && (
                        <div className="flex justify-content-end gap-2 mt-3">
                          <Button
                            label={t("Print Card")}
                            icon="pi pi-print"
                            className="p-button-sm"
                            onClick={() => {
                              const cardEmployeeId = employee?.uid;
                              if (cardEmployeeId) {
                                handlePrintCard(cardEmployeeId);
                              }
                            }}
                            disabled={loadingEmployeeForPrint || !employee?.uid}
                          />
                          <Button
                            label={t("Deactivate Card")}
                            icon="pi pi-ban"
                            className="p-button-danger p-button-sm"
                            onClick={() => handleRequestDeactivateCard(card)}
                          />
                        </div>
                      )}
                    </div>
                  </Card>
                </div>
              );
            })
          ) : (
            <div className="col-12">
              <div className="text-center p-4">
                <p className="text-lg">{t("No ID Cards Found")}</p>
              </div>
            </div>
          )}
          </div>
        </div>
      )}

      {defineCardDialogVisible && employeeId && (
        <DefineCard
          editableId={employeeId}
          setDefineCardDia={setDefineCardDialogVisible}
          fetchEmployeeData={handleFetchEmployeeData}
        />
      )}

      <Dialog
        header={t("Deactivate Card")}
        visible={deactivateDialogVisible}
        style={{ width: "30rem" }}
        modal
        onHide={handleCancelDeactivation}
      >
        <div className="field">
          <label htmlFor="deactivationReason" className="block mb-2">
            {t("Deactivation Reason")}
          </label>
          <InputTextarea
            id="deactivationReason"
            value={deactivationReason}
            onChange={(e) => {
              setDeactivationReason(e.target.value);
              if (deactivationError) {
                setDeactivationError(null);
              }
            }}
            rows={4}
            autoResize
            className={deactivationError ? "p-invalid w-full" : "w-full"}
          />
          {deactivationError && (
            <small className="p-error block mt-1">{deactivationError}</small>
          )}
        </div>
        <div className="flex justify-content-end gap-2 mt-4">
          <Button
            label={t("Cancel")}
            className="p-button-text"
            onClick={handleCancelDeactivation}
          />
          <Button
            label={t("Confirm")}
            onClick={handleConfirmDeactivation}
            disabled={!deactivationReason.trim()}
          />
        </div>
      </Dialog>

      <SignumGeneralDialog
        title={t("Print Card")}
        show={printCardDia}
        handleFormClose={() => {
          setPrintCardDia(false);
          setEmployeeDataForPrint(null);
        }}
        dialogStyle={{ width: "60vw" }}
      >
        {fetchEmployeeForPrintLoading || loadingEmployeeForPrint ? (
          <SignumLoading />
        ) : employeeCardV2Flag ? (
          <PrintCardV2 employeeData={employeeDataForPrint} />
        ) : (
          <PrintCard employeeData={employeeDataForPrint} />
        )}
      </SignumGeneralDialog>
    </SignumGeneralDialog>
  );
};


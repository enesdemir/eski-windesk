import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { Dialog } from "primereact/dialog";
import { InputTextarea } from "primereact/inputtextarea";
import { MultiSelect } from "primereact/multiselect";
import { Card } from "primereact/card";
import { Divider } from "primereact/divider";
import { Toolbar } from "primereact/toolbar";
import { useGetSmsLogsQuery } from "../../../graphql/queries/notification/getSmsLogs.queries.hooks";
import { useSendSmsMutation } from "../../../graphql/mutations/notification/sendSMS.mutations.hooks";

interface VirtualSpace {
  name: string;
  uid: string;
  referenceId: string;
  __typename: "VirtualSpace";
}

interface PeriodPerson {
  email: string;
  TCKN: string;
  firstName: string;
  lastName: string;
  uid: string;
  __typename: "Person";
  phone?: string;
}

interface PeriodPersonConnection {
  totalCount: number;
  __typename: "PeriodPersonConnection";
}

interface SelectedPeriod {
  name: string;
  startDate: string;
  uid: string;
  subNo: string;
  endDate: string | null;
  periodType: "occupant" | string;
  createdAt: string;
  space: VirtualSpace;
  Person: PeriodPerson[];
  PersonConnection: PeriodPersonConnection;
  __typename: "Period";
}

interface RecipientOption {
  name: string;
  phone: string;
  label: string;
  uid: string;
}

export default function SMSTable({ selectedPeriod }: { selectedPeriod: SelectedPeriod }) {
  const { t } = useTranslation(["common"]);
  const [showSMSDialog, setShowSMSDialog] = useState(false);
  const [smsContent, setSmsContent] = useState("");
  const [selectedRecipients, setSelectedRecipients] = useState<RecipientOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const toastRef = React.useRef<Toast>(null);

  // GraphQL hooks
  const {
    data: smsLogsData,
    loading: smsLogsLoading,
    refetch: refetchSmsLogs,
  } = useGetSmsLogsQuery({
    variables: {
      filter: {
        periodUid: selectedPeriod?.uid,
      },
      pagination: {
        limit: 10,
        offset: 0,
      },
    },
    skip: !selectedPeriod?.uid,
  });

  const [sendSmsMutation, { loading: sendSmsLoading, error: sendSmsError }] = useSendSmsMutation();

  // Recipients from selectedPeriod person data
  const recipients: RecipientOption[] =
    selectedPeriod?.Person?.map((person: PeriodPerson) => ({
      name: `${person.firstName} ${person.lastName}`,
      phone: person.phone || `+90 5XX XXX XX XX`,
      label: `${person.firstName} ${person.lastName} (${person.phone || "+90 5XX XXX XX XX"})`,
      uid: person.uid,
    })) || [];

  // Mark recipients with invalid phone numbers
  const recipientsWithStatus = recipients.map((recipient) => ({
    ...recipient,
    hasValidPhone: recipient.phone && !recipient.phone.includes("5XX XXX XX XX"),
  }));

  // Filter recipients that have phone numbers (including placeholder ones)
  const validRecipients = recipients.filter((recipient) => recipient.phone);

  const statusBodyTemplate = (rowData: any) => {
    const status = rowData.status;
    const statusClass =
      status === "success" ? "text-green-600" : status === "failed" ? "text-red-600" : "text-yellow-600";

    const statusText = status === "success" ? t("Sent") : status === "failed" ? t("Failed") : t("Pending");

    return <span className={statusClass}>{statusText}</span>;
  };

  const createdAtBodyTemplate = (rowData: any) => {
    if (!rowData.createdAt) return "-";
    const date = new Date(rowData.createdAt);
    return date.toLocaleString();
  };

  const contentBodyTemplate = (rowData: any) => (
    <div className="text-overflow-ellipsis" style={{ maxWidth: "200px" }} title={rowData.content}>
      {rowData.content}
    </div>
  );

  const actionsBodyTemplate = (rowData: any) => (
    <div className="flex gap-2">
      <Button
        icon="pi pi-eye"
        className="p-button-text p-button-sm"
        onClick={() => handleViewDetails(rowData)}
        tooltip={t("View Details")}
      />
      {rowData.status === "failed" && (
        <Button
          icon="pi pi-replay"
          className="p-button-text p-button-sm"
          onClick={() => handleResend(rowData)}
          tooltip={t("Resend")}
        />
      )}
    </div>
  );

  const handleViewDetails = (sms: any) => {};

  const handleResend = async (sms: any) => {
    try {
      const result = await sendSmsMutation({
        variables: {
          input: {
            phone: sms.to,
            content: sms.content,
            person: sms.person,
            periodUid: selectedPeriod?.uid,
            personUid: sms.personUid,
          },
        },
      });

      if (result.data?.sendSms?.success) {
        toastRef.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("SMS resent successfully"),
        });
        refetchSmsLogs();
      } else {
        toastRef.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: result.data?.sendSms?.message || t("Failed to resend SMS"),
        });
      }
    } catch (error) {
      toastRef.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to resend SMS"),
      });
    }
  };

  const handleSendSMS = async () => {
    if (!smsContent.trim() || selectedRecipients.length === 0) return;

    // Log mutation state (removed)

    // Check if any recipient has invalid phone number
    const invalidRecipients = selectedRecipients.filter(
      (recipient) => !recipient.phone || recipient.phone.includes("5XX XXX XX XX"),
    );

    if (invalidRecipients.length > 0) {
      toastRef.current?.show({
        severity: "warn",
        summary: t("Warning"),
        detail: t("Some recipients have invalid phone numbers and will be skipped"),
      });
    }

    try {
      setIsLoading(true);

      // Send SMS to each selected recipient with valid phone number
      const validRecipientsForSending = selectedRecipients.filter(
        (recipient) => recipient.phone && !recipient.phone.includes("5XX XXX XX XX"),
      );

      if (validRecipientsForSending.length === 0) {
        toastRef.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("No valid phone numbers found for sending SMS"),
        });
        setIsLoading(false);
        return;
      }

      // Send SMS to each recipient individually to better handle errors
      const results = [];
      for (const recipient of validRecipientsForSending) {
        try {
          // Call the mutation function directly
          try {
            const result = await sendSmsMutation({
              variables: {
                input: {
                  phone: recipient.phone,
                  content: smsContent,
                  person: recipient.name,
                  periodUid: selectedPeriod.uid,
                  personUid: recipient.uid,
                },
              },
            });

            results.push(result);
          } catch (mutationError) {
            results.push({ error: mutationError, recipient });
          }
        } catch (error) {
          results.push({ error, recipient });
        }
      }

      const successCount = results.filter((result) => "data" in result && result.data?.sendSms?.success).length;
      const totalCount = validRecipientsForSending.length;

      if (successCount === totalCount) {
        toastRef.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("All SMS messages sent successfully"),
        });
      } else if (successCount > 0) {
        toastRef.current?.show({
          severity: "warn",
          summary: t("Partial Success"),
          detail: `${successCount}/${totalCount} ${t("SMS messages sent successfully")}`,
        });
      } else {
        toastRef.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Failed to send SMS messages"),
        });
      }

      setShowSMSDialog(false);
      setSmsContent("");
      setSelectedRecipients([]);

      // Refresh SMS logs
      refetchSmsLogs();
    } catch (error) {
      toastRef.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to send SMS messages"),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const remainingChars = 160 - smsContent.length;

  const rightToolbarTemplate = () => {
    return (
      <div className="flex gap-2">
        <Button
          label={t("Send SMS")}
          icon="pi pi-send"
          onClick={() => setShowSMSDialog(true)}
          //disabled={!selectedPeriod?.Person?.length}
        />
        <Button label={t("Refresh")} icon="pi pi-refresh" onClick={() => refetchSmsLogs()} loading={smsLogsLoading} />
      </div>
    );
  };

  return (
    <>
      <Toast ref={toastRef} />

      <Toolbar className="mb-4" right={rightToolbarTemplate} />

      <DataTable
        value={smsLogsData?.getSmsLogs?.items || []}
        className="w-full"
        emptyMessage={smsLogsLoading ? t("Loading...") : t("No SMS messages found")}
        sortField="createdAt"
        sortOrder={-1}
        scrollable
        scrollHeight="flex"
        dataKey="to"
        paginator
        rows={10}
        loading={smsLogsLoading}
      >
        <Column field="person" header={t("Person")} sortable />
        <Column field="to" header={t("Phone")} sortable />
        <Column field="content" header={t("Content")} body={contentBodyTemplate} />
        <Column field="createdAt" header={t("Sent Information")} body={createdAtBodyTemplate} sortable />
        <Column field="status" header={t("Status")} body={statusBodyTemplate} sortable />
        <Column header={t("Actions")} body={actionsBodyTemplate} style={{ minWidth: "8rem" }} />
      </DataTable>

      <Dialog
        header={
          <div className="flex justify-content-between align-items-center w-full">
            <span>{t("Send SMS")}</span>
            <div className="flex gap-2">
              <Button
                icon="pi pi-times"
                className="p-button-text p-button-rounded p-button-danger"
                onClick={() => {
                  setShowSMSDialog(false);
                  setSmsContent("");
                  setSelectedRecipients([]);
                }}
                tooltip={t("Cancel")}
              />
              <Button
                icon="pi pi-check"
                className="p-button-text p-button-rounded p-button-success"
                onClick={handleSendSMS}
                loading={isLoading || sendSmsLoading}
                disabled={!smsContent.trim() || selectedRecipients.length === 0}
                tooltip={t("Send")}
              />
            </div>
          </div>
        }
        visible={showSMSDialog}
        style={{ width: "70vw" }}
        closable={false}
        onHide={() => {
          setShowSMSDialog(false);
          setSmsContent("");
          setSelectedRecipients([]);
        }}
      >
        <div className="formgrid grid">
          {/* Recipients Selection */}
          <div className="col-12">
            <div className="field">
              <label htmlFor="recipients" className="font-semibold">
                {t("Recipients")} *
              </label>
              <MultiSelect
                id="recipients"
                value={selectedRecipients}
                options={recipientsWithStatus}
                onChange={(e) => setSelectedRecipients(e.value)}
                optionLabel="label"
                placeholder={t("Select recipients")}
                maxSelectedLabels={3}
                selectedItemsLabel="{0} {recipients selected}"
                className="w-full"
                filter
                itemTemplate={(option) => (
                  <div className={`flex align-items-center ${!option.hasValidPhone ? "text-gray-400" : ""}`}>
                    <span>{option.name}</span>
                    {!option.hasValidPhone && (
                      <span className="ml-2 text-xs text-orange-500">({t("No phone number")})</span>
                    )}
                  </div>
                )}
              />
              {selectedRecipients.length === 0 && (
                <small className="p-error">{t("Please select at least one recipient")}</small>
              )}
              {validRecipients.length === 0 && (
                <small className="p-warn">{t("No recipients with phone numbers found")}</small>
              )}
            </div>
          </div>

          {/* SMS Content */}
          <div className="col-12">
            <div className="field">
              <label htmlFor="content" className="font-semibold">
                {t("SMS Content")} *
              </label>
              <InputTextarea
                id="content"
                value={smsContent}
                onChange={(e) => setSmsContent(e.target.value)}
                rows={4}
                placeholder={t("Enter SMS content...")}
                className="w-full"
                maxLength={160}
              />
              <div className="flex justify-content-between align-items-center mt-1">
                {!smsContent.trim() && <small className="p-error">{t("This field is required")}</small>}
                <small className={`ml-auto ${remainingChars < 20 ? "text-orange-500" : "text-600"}`}>
                  {remainingChars} {t("characters remaining")}
                </small>
              </div>
            </div>
          </div>

          {/* SMS Preview */}
          <div className="col-12">
            <Divider />
            <Card title={t("SMS Preview")} className="mb-3">
              <div className="border-1 border-300 border-round p-3 bg-gray-50">
                <div className="text-sm text-600 mb-2">
                  <i className="pi pi-mobile mr-2"></i>
                  {t("Preview")}
                </div>
                <div className="bg-white border-round p-3 shadow-1">
                  <p className="m-0 text-900" style={{ minHeight: "60px" }}>
                    {smsContent || t("SMS content will appear here...")}
                  </p>
                  <div className="text-xs text-500 text-right mt-2">
                    {selectedRecipients.length} {t("recipients")} • {smsContent.length}/160
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Selected Recipients Summary */}
          {selectedRecipients.length > 0 && (
            <div className="col-12">
              <Card title={t("Selected Recipients")} className="mb-3">
                <div className="grid">
                  {selectedRecipients.map((recipient, index) => (
                    <div key={index} className="col-6 lg:col-4">
                      <div className="border-1 border-300 border-round p-2 mb-2">
                        <div className="font-semibold text-sm">{recipient.name}</div>
                        <div className="text-xs text-600">{recipient.phone}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </div>
      </Dialog>
    </>
  );
}

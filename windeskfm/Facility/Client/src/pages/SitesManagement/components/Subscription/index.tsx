import React, { useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { SubscriptionDashboard } from "./components/SubscriptionDashboard";
import { SubscriptionForm } from "./components/SubscriptionForm";
import { SubscriptionTable } from "./components/SubscriptionTable";
import { Toast } from "primereact/toast";
import { useTranslation } from "react-i18next";

export const Subscriptions = () => {
  const { t } = useTranslation(["common"]);
  const params = useParams();
  const siteId = params.id || "";
  const toast = useRef<Toast>(null);
  const [refetchFn, setRefetchFn] = useState<(() => void) | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<any>(null);

  const handleAddClick = () => {
    setIsEditMode(false);
    setSelectedSubscription(null);
    setShowForm(true);
  };

  const handleEdit = (subscription: any) => {
    setSelectedSubscription(subscription);
    setIsEditMode(true);
    setShowForm(true);
  };

  const handleFormHide = () => {
    setShowForm(false);
    setIsEditMode(false);
    setSelectedSubscription(null);
  };

  const handleAddSubscription = (result?: { isEdit?: boolean }) => {
    setShowForm(false);
    if (refetchFn) refetchFn();
    toast?.current?.show({
      severity: "success",
      summary: t("Successful"),
      detail: result?.isEdit ? t("Subscription updated successfully") : t("Subscription created successfully"),
      life: 3000,
    });
  };

  const handleRefetchChange = (refetch: () => void) => {
    setRefetchFn(() => refetch);
  };

  return (
    <div>
      <Toast ref={toast} />

      {/* <SubscriptionDashboard /> */}

      <SubscriptionTable
        siteId={siteId}
        onAddClick={handleAddClick}
        onEdit={handleEdit}
        onRefetchChange={handleRefetchChange}
      />

      <SubscriptionForm
        visible={showForm}
        onHide={handleFormHide}
        onSubmit={handleAddSubscription}
        siteId={siteId}
        isEditMode={isEditMode}
        editingData={selectedSubscription}
      />
    </div>
  );
};

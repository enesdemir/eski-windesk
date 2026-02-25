import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { BankAccountForm } from "./components/BankAccountForm";
import { BankAccountTable } from "./components/BankAccountTable";
import { BankAccountFormData, BankAccountRawData } from "./types";

export const BankAccounts = () => {
  const params = useParams();
  const siteId = params.id || "";

  const [showForm, setShowForm] = useState(false);
  const [tableRefetch, setTableRefetch] = useState<(() => void) | null>(null);
  const [editingBankAccount, setEditingBankAccount] = useState<BankAccountRawData | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  const handleAddBankAccount = (data: BankAccountFormData) => {
    console.log("Bank account saved:", data);
    setShowForm(false);
    setIsEditMode(false);
    setEditingBankAccount(null);
    // Form başarılı olduktan sonra table'ı refresh et
    if (tableRefetch) {
      tableRefetch();
    }
  };

  const handleEditBankAccount = (bankAccount: BankAccountRawData) => {
    console.log("Editing bank account:", bankAccount);
    setEditingBankAccount(bankAccount);
    setIsEditMode(true);
    setShowForm(true);
  };

  const handleRefetchChange = (refetch: () => void) => {
    setTableRefetch(() => refetch);
  };

  const handleAddClick = () => {
    setEditingBankAccount(null);
    setIsEditMode(false);
    setShowForm(true);
  };

  const handleFormHide = () => {
    setShowForm(false);
    setIsEditMode(false);
    setEditingBankAccount(null);
  };

  return (
    <div>
      <BankAccountTable
        siteId={siteId}
        onAddClick={handleAddClick}
        onRefetchChange={handleRefetchChange}
        onEdit={handleEditBankAccount}
      />
      <BankAccountForm
        visible={showForm}
        onHide={handleFormHide}
        onSubmit={handleAddBankAccount}
        siteId={siteId}
        isEditMode={isEditMode}
        editingData={editingBankAccount}
      />
    </div>
  );
};

import React, { useState } from "react";
import { TabMenu } from "primereact/tabmenu";
import AccountStatementTable from "./AccountStatementTable";
import DebtsTable from "./DebtsTable";
import CollectionsTable from "./CollectionsTable";
import SMSTable from "./SMSTable";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useTranslation } from "react-i18next";

export default function FinanceTables({ spaceId, selectedPeriod }: any) {
  const [activeIndex, setActiveIndex] = useState(0);
  const { t } = useTranslation(["common"]);

  const items = [
    { label: t("Person List"), icon: "pi pi-users" },
    { label: t("Account Statement"), icon: "pi pi-wallet" },
    { label: t("Debts"), icon: "pi pi-money-bill" },
    { label: t("Collections"), icon: "pi pi-credit-card" },
    { label: t("SMS"), icon: "pi pi-send" },
  ];

  console.log("selectedPeriod", selectedPeriod);
  const renderContent = () => {
    switch (activeIndex) {
      case 0:
        return (
          <DataTable
            value={selectedPeriod?.Person}
            className="w-full"
            // loading={loading}
            emptyMessage={t("No person information found for this period")}
            sortField="firstName"
            sortOrder={1}
            scrollable
            scrollHeight="flex"
            dataKey="uid"
            paginator
            rows={10}
          >
            <Column field="firstName" header={t("First Name")} sortable />
            <Column field="lastName" header={t("Last Name")} sortable />
            <Column field="TCKN" header={t("TCKN")} sortable />
            <Column field="email" header={t("Email")} sortable />
          </DataTable>
        );
      case 1:
        return <AccountStatementTable />;
      case 2:
        return <DebtsTable selectedPeriod={selectedPeriod} spaceId={spaceId} />;
      case 3:
        return <CollectionsTable />;
      case 4:
        return <SMSTable selectedPeriod={selectedPeriod} />;
      default:
        return null;
    }
  };

  return (
    <div className="card mt-3">
      <TabMenu model={items} activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)} />
      <div className="mt-4">{renderContent()}</div>
    </div>
  );
}

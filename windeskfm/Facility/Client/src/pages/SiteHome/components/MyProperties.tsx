import { useTranslation } from "react-i18next";
import "../style/siteHomeStyle.css";
import { Button } from "primereact/button";
import { DataView } from "primereact/dataview";
import { useVirtualUsersLazyQuery } from "@/graphql/queries/site/getEndUserInfo.queries.general.hooks";
import { useAppSelector } from "@/app/hook";
import { useEffect, useState } from "react";
import { PropertyCard } from "./PropertyCard";

export const MyProperties = () => {
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);
  const [virtualUsersData, setVirtualUsersData] = useState<any[]>([]);

  const [fetchVirtualUsers, { loading, error }] = useVirtualUsersLazyQuery();

  useEffect(() => {
    const userReferenceId = (auth?.auth as any)?.id;
    if (userReferenceId) {
      fetchVirtualUsers({
        variables: {
          where: {
            userReferenceId: userReferenceId,
          },
        },
      }).then((result) => {
        if (result.data?.virtualUsers) {
          setVirtualUsersData(result.data.virtualUsers);
        }
      });
    }
  }, [auth?.auth, fetchVirtualUsers]);

  // Calculate total debt for each property
  const calculateTotalDebt = (debts: any[]) => {
    if (!debts || debts.length === 0) return 0;
    return debts.reduce((total, debt) => total + (debt.amount || 0), 0);
  };

  const getSeverity = (totalDebt: number) => {
    if (totalDebt === 0) return "success";
    if (totalDebt > 0 && totalDebt <= 1000) return "warning";
    return "danger";
  };

  const itemTemplate = (virtualUser: any, index: number) => {
    return (
      <PropertyCard
        virtualUser={virtualUser}
        index={index}
        calculateTotalDebt={calculateTotalDebt}
        getSeverity={getSeverity}
      />
    );
  };

  return (
    <div className="card">
      <div className="grid">
        <div className="col-12 md:col-8 lg:col-8">
          <div className="text-900 font-bold text-4xl">
            {t("My Properties")} <div className="my-prperties-divider"></div>
          </div>
        </div>
        <div className="col-12 md:col-4 lg:col-4 flex flex-column md:flex-row gap-2 md:gap-0 md:justify-content-end">
          <Button
            className="md:mr-2"
            label={t("Make Payment")}
            severity="info"
            text
            raised
            icon="pi pi-credit-card"
            size="small"
          />
          <Button label={t("Print")} severity="info" text raised icon="pi pi-print" size="small" />
        </div>
        <div className="col-12">
          {loading ? (
            <div className="text-center p-4">
              <i className="pi pi-spin pi-spinner text-2xl"></i>
              <p className="mt-2">{t("Loading...")}</p>
            </div>
          ) : error ? (
            <div className="text-center p-4 text-red-500">
              <i className="pi pi-exclamation-triangle text-2xl"></i>
              <p className="mt-2">{t("Error loading properties")}</p>
            </div>
          ) : virtualUsersData.length === 0 ? (
            <div className="text-center p-4">
              <i className="pi pi-info-circle text-2xl"></i>
              <p className="mt-2">{t("No properties found")}</p>
            </div>
          ) : (
            <DataView value={virtualUsersData} itemTemplate={(item, layout) => itemTemplate(item, 0)} />
          )}
        </div>
      </div>
    </div>
  );
};

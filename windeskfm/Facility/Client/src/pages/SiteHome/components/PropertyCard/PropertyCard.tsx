import React from "react";
import { classNames } from "primereact/utils";
import { Tag } from "primereact/tag";
import { useTranslation } from "react-i18next";
import { formatPeriodName } from "@/utils/periodName.utils";

interface PropertyCardProps {
  virtualUser: any;
  index: number;
  calculateTotalDebt: (debts: any[]) => number;
  getSeverity: (totalDebt: number) => "success" | "warning" | "danger";
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ virtualUser, index, calculateTotalDebt, getSeverity }) => {
  const { t } = useTranslation(["common"]);
  const space = virtualUser?.person?.period?.space;
  const period = virtualUser?.person?.period;
  const site = space?.Site;
  const debts = period?.Debt || [];
  const totalDebt = calculateTotalDebt(debts);

  // Build address string
  const addressParts = [];
  if (site?.Address?.street) addressParts.push(site.Address.street);
  if (site?.Address?.doorNumber) addressParts.push(site.Address.doorNumber);
  if (site?.Address?.city) addressParts.push(site.Address.city);
  const fullAddress = addressParts.join(" ");

  // Build apartment/block name
  const apartmentName = site?.name || t("Apartment");
  const blockName = site?.district ? ` / ${site.district}` : "";
  const apartmentBlockName = `${apartmentName}${blockName}`;

  return (
    <div className="col-12" key={virtualUser?.person?.period?.subNo || index}>
      <div
        className={classNames("p-4", {
          "border-top-1 surface-border": index !== 0,
        })}
      >
        {/* Mobile Layout */}
        <div className="flex flex-column gap-3 md:hidden">
          {/* Property Info */}
          <div className="flex flex-column gap-2">
            <div className="text-xl font-bold text-900">{apartmentBlockName}</div>
            <div className="text-base text-700">{site?.name || t("Site Name")}</div>
          </div>

          {/* Financial Info */}
          <div className="flex justify-content-between align-items-center">
            <div className="flex flex-column gap-1">
              <span className="text-lg font-semibold">{totalDebt}₺</span>
              {period?.subNo && (
                <span className="text-sm text-600">
                  {t("Subscription No")}: {period.subNo}
                </span>
              )}
            </div>
            <Tag value={totalDebt === 0 ? t("Paid") : t("Unpaid")} severity={getSeverity(totalDebt)} />
          </div>

          {/* Address */}
          {fullAddress && (
            <div className="flex align-items-center gap-2">
              <i className="pi pi-map-marker text-sm"></i>
              <span className="text-sm text-600">{fullAddress}</span>
            </div>
          )}

          {/* Period Name */}
          <div className="flex align-items-center gap-2">
            <i className="pi pi-tag text-sm"></i>
            <span className="text-sm font-semibold">{formatPeriodName(period?.name, period?.periodType, t)}</span>
          </div>
        </div>

        {/* Desktop Layout */}
        <div className="hidden md:flex flex-column xl:flex-row xl:align-items-start gap-4">
          <div className="flex sm:flex-row justify-content-between xl:align-items-start flex-1 gap-4">
            <div className="flex flex-column sm:align-items-start gap-3">
              {/* Apartment/Block Name */}
              <div className="text-2xl font-bold text-900">{apartmentBlockName}</div>

              {/* Site Name */}
              <div className="text-lg text-700">{site?.name || t("Site Name")}</div>

              {/* Address */}
              {fullAddress && (
                <div className="flex align-items-center gap-2">
                  <i className="pi pi-map-marker"></i>
                  <span className="text-600">{fullAddress}</span>
                </div>
              )}

              {/* Period Name */}
              <div className="flex align-items-center gap-2">
                <i className="pi pi-tag"></i>
                <span className="font-semibold">{formatPeriodName(period?.name, period?.periodType, t)}</span>
                <Tag value={totalDebt === 0 ? t("Paid") : t("Unpaid")} severity={getSeverity(totalDebt)} />
              </div>
            </div>

            {/* Debt Amount */}
            <div className="flex sm:flex-column sm:align-items-end gap-3 sm:gap-2">
              <span className="text-2xl font-semibold">{totalDebt}₺</span>
              {period?.subNo && (
                <span className="font-semibold text-600">
                  {t("Subscription No")}: {period.subNo}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

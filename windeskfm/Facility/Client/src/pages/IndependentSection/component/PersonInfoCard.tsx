import { Avatar } from "primereact/avatar";
import { Button } from "primereact/button";
import { Divider } from "primereact/divider";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

export interface personDataType {
  personInfo?: any;
}

export const PersonInfoCard = ({ personInfo }: personDataType) => {
  const { t } = useTranslation(["common"]);
  const fullName = `${personInfo?.firstName ?? ""} ${personInfo?.lastName ?? ""}`.trim();
  const initials = ((personInfo?.firstName?.[0] ?? "") + (personInfo?.lastName?.[0] ?? "")).toUpperCase();

  const Row = ({
    icon,
    label,
    value,
    copyable = true,
  }: {
    icon: string;
    label: string;
    value?: string;
    copyable?: boolean;
  }) => (
    <div className="flex items-start gap-3 py-2">
      <i className={`${icon} text-lg text-600 mt-1`} />
      <div className="flex-1 min-w-0">
        <div className="text-600 text-sm">{label}</div>
        <div className="font-medium truncate">{value || "-"}</div>
      </div>
      {copyable && value ? (
        <Button
          text
          rounded
          size="small"
          aria-label="Kopyala"
          icon="pi pi-copy"
          onClick={() => navigator.clipboard?.writeText(value)}
        />
      ) : null}
    </div>
  );

  return (
    <div>
      <div className="p-4">
        <div className="flex items-center gap-3">
          <Avatar label={initials || "?"} shape="circle" className="shadow-2" />
          <div className="leading-tight">
            <div className="text-sm text-600">{t("Name Surname")}</div>
            <div className="font-semibold">{fullName || "—"}</div>
          </div>
        </div>
        <Divider className="my-2" />
        <div className="p-fluid">
          <Row icon="pi pi-phone" label="Telefon" value={personInfo?.phone} copyable />
          <Row icon="pi pi-id-card" label="TC Kimlik" value={personInfo?.nationalId} copyable />
        </div>
      </div>
    </div>
  );
};

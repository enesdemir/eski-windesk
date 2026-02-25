/**
 * HelpDesk Export Button Bileşeni
 *
 * Tablolara kolayca entegre edilebilen, merkezi export butonudur.
 * useHelpDeskExport hook'u ile birlikte çalışır.
 *
 * Kullanım:
 * <ExportButton
 *   menuRef={menuRef}
 *   menuItems={menuItems}
 *   isExporting={isExporting}
 *   isLoading={isLoading}
 *   disabled={tasksLoading}
 * />
 */
import React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { Menu } from "primereact/menu";
import { MenuItem } from "primereact/menuitem";

export interface ExportButtonProps {
  /** Menu referansı */
  menuRef: React.RefObject<Menu>;
  /** Menu öğeleri */
  menuItems: MenuItem[];
  /** Export işlemi devam ediyor mu */
  isExporting: boolean;
  /** Loading durumu (veri çekiliyor) */
  isLoading: boolean;
  /** Buton disabled durumu */
  disabled?: boolean;
  /** Ek CSS class */
  className?: string;
}

export const ExportButton: React.FC<ExportButtonProps> = ({
  menuRef,
  menuItems,
  isExporting,
  isLoading,
  disabled = false,
  className = "",
}) => {
  const { t } = useTranslation(["common"]);
  return (
    <>
      <style>{`
        #export_menu .export-menu-item-csv .p-menuitem-icon,
        #export_menu .export-menu-item-csv .p-icon,
        #export_menu .export-menu-item-csv i[class*="pi-"] { color: #2196f3 !important; }
        #export_menu .export-menu-item-excel .p-menuitem-icon,
        #export_menu .export-menu-item-excel .p-icon,
        #export_menu .export-menu-item-excel i[class*="pi-"] { color: #4caf50 !important; }
        #export_menu .export-menu-item-pdf .p-menuitem-icon,
        #export_menu .export-menu-item-pdf .p-icon,
        #export_menu .export-menu-item-pdf i[class*="pi-"] { color: #f44336 !important; }
      `}</style>
      <Menu model={menuItems} popup ref={menuRef} id="export_menu" />
      <Button
        icon="pi pi-file-export"
        onClick={(e) => menuRef.current?.toggle(e)}
        disabled={disabled || isExporting}
        loading={isLoading}
        className={`p-button-rounded p-button-secondary ${className}`}
        tooltip={t("Export")}
        tooltipOptions={{ position: "bottom" }}
      />
    </>
  );
};

export default ExportButton;

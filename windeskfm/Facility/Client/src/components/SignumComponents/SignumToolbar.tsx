import { Button } from "primereact/button";
import { Menu } from "primereact/menu";
import { Toolbar } from "primereact/toolbar";
import React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import "./SignumToolbar.scss";
import { Tooltip } from "primereact/tooltip";

type Props = {
  fieldString?: string;
  addTitle?: string;
  importTitle?: string;
  exportTitle?: string;
  handleAdd?(): void | undefined;
  // handleImport?():(event:any)=> void| void | undefined;
  handleImport?(): void | undefined;
  handleExport?(): void | undefined;
  handleDelete?(): void | undefined;
  handleMultipleImport?: (event?: any) => void | void | undefined;
  handleDownload?(): void | undefined;
  toolbarStyle?: React.CSSProperties;
  importItems?: any;
  menuImport?: any;
  title?: string;
  addLoading?: boolean;
  addLabel?: string;
  toolbarHeader?: string;
  handleComponentSwitching?(): void | undefined;
  switchComponent?: boolean;
};
export const SignumToolbar: React.FC<Props> = ({
  addTitle,
  addLoading = false,
  importTitle,
  exportTitle,
  handleAdd,
  handleImport,
  handleExport,
  handleDelete,
  handleMultipleImport,
  toolbarStyle,
  importItems,
  menuImport,
  handleDownload,
  title,
  addLabel,
  toolbarHeader,
  handleComponentSwitching,
  switchComponent,
}) => {
  const { t } = useTranslation(["common"]);

  const leftToolbarTemplate = () => {
    return (
      <React.Fragment>
        {handleAdd ? (
          <Button
            loading={addLoading}
            label={addLabel || undefined}
            title={addTitle}
            icon="pi pi-plus"
            className="p-button-rounded mr-2 p-button-primary"
            onClick={handleAdd}
          />
        ) : null}
        {toolbarHeader ? (
          <div>
            <h3 style={{ marginBottom: "0" }}>{toolbarHeader}</h3>
          </div>
        ) : null}
      </React.Fragment>
    );
  };

  const rightToolbarTemplate = () => {
    return (
      <>
        <Tooltip target=".tab-tooltip-export, .tab-tooltip-import" className="custom-tooltip" position="bottom" />
        <React.Fragment>
          {handleDownload ? (
            <Link id="DownloadLink" to="/documents/facility_structure_example.xlsx" target="_blank" download>
              <Button
                icon="pi pi-download"
                className="p-button"
                title={t("Download to see a sample Facility Structure File with Cobie Format")}
                rounded
                id="FacilityStructureBtn"
                severity="secondary"
              />
            </Link>
          ) : null}
          {handleImport ? (
            <>
              <Button
                icon="pi pi-file-import"
                className="p-button p-button-secondary tab-tooltip-import"
                onClick={handleImport}
                //title={t("Import")}
                rounded
                data-pr-tooltip={t("Import")}
              />
            </>
          ) : null}
          {handleMultipleImport ? (
            <>
              <Menu model={importItems} popup ref={menuImport} id="popup_menu" />

              <Button
                // label={importTitle? importTitle: t("Import")}
                icon="pi pi-file-import"
                className="p-button p-button-secondary"
                onClick={handleMultipleImport}
                title={t("Import Options")} //todo add to language files
                rounded
              />
            </>
          ) : null}
          {handleExport ? (
            <>
              <Button
                // label={exportTitle? exportTitle : t("Export")}
                icon="pi pi-file-export"
                className="p-button ml-2 tab-tooltip-export"
                severity="secondary"
                onClick={handleExport}
                //title={t("Export")}
                rounded
                data-pr-tooltip={t("Export")}
              />
            </>
          ) : null}
          {handleComponentSwitching ? (
            <Button
              icon="pi pi-sync"
              label={switchComponent ? t("Table View") : t("Timeline View")}
              className="p-button p-button-secondary ml-2"
              onClick={handleComponentSwitching}
              title={switchComponent ? t("Table View") : t("Timeline View")}
              rounded
            />
          ) : null}
        </React.Fragment>
      </>
    );
  };

  return (
    <Toolbar
      left={leftToolbarTemplate}
      right={rightToolbarTemplate}
      style={toolbarStyle || { marginBottom: "1rem" }}
    ></Toolbar>
  );
};

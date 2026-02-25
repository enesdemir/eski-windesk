import { t } from "i18next";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";

interface Params {
  memorizedMaintenanceScopes: any;
  scopeType: string;
}

export const ScopeComponentsTable = ({ memorizedMaintenanceScopes, scopeType }: Params) => {

  return (
    <div className="card" style={{ width: "100%" }}>
      <DataTable
        value={memorizedMaintenanceScopes}
        className="w-full"
        paginator
        totalRecords={memorizedMaintenanceScopes.length}
        // onPageChange={onPageChange}
        paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
        currentPageReportTemplate={t("Showing {first} to {last} of {totalRecords} records")}
        rows={10}
        rowsPerPageOptions={[10, 25, 50]}
        showGridlines
        tableStyle={{}}
      >
        {scopeType === "component" && <Column field="name" header={t("Component")}></Column>}
        {scopeType === "component" && <Column field="serialNo" header={t("Component") + " S/N"}></Column>}
        {scopeType === "component" && <Column field="structure.identifier" header={t("Location Code")}></Column>}
        {scopeType === "component" && <Column field="structureName" header={t("Location Name")}></Column>}

        {scopeType === "location" && <Column field="key" header={t("Location Code")}></Column>}
        {scopeType === "location" && <Column field="name" header={t("Location Name")}></Column>}

        {scopeType === "system" && <Column field="name" header={t("System")}></Column>}
        {scopeType === "system" && <Column field="key" header={t("System") + " S/N"}></Column>}
        {scopeType === "system" && <Column field="className" header={t("Location Code")}></Column>}
        {scopeType === "system" && <Column field="className" header={t("Location Name")}></Column>}
      </DataTable>
    </div>
  );
};

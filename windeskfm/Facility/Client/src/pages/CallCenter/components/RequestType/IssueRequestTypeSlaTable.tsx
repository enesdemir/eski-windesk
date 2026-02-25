import React, { useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ProgressSpinner } from "primereact/progressspinner";
import { FilterMatchMode } from "primereact/api";
import { useTranslation } from "react-i18next";
import { MultiSelect } from "primereact/multiselect";

import { useAnalytical_Sla_IssueRequestQuery } from "@/graphql/queries/hasura/issueRequestTypeAndSlaRelations.queries.general.hooks";

interface IssueRequestTypeSlaTableProps {
  initialSelection?: any;
  onChange?: (issueRequestType: any) => void; 
  setShowIssueRequestTypes?: (show: boolean) => void; 
  setSelectedNode?: (node: any) => void; 
}

export const IssueRequestTypeSlaTable: React.FC<IssueRequestTypeSlaTableProps> = ({
  initialSelection = null,
  onChange,
  setShowIssueRequestTypes,
  setSelectedNode,
}) => {
  const { t } = useTranslation(["common"]);
  const [selectedRow, setSelectedRow] = useState<any>(initialSelection);

  const columns = [
    { field: "Olay_Kodu", header: t("Olay Kodu"), minWidth: "200px" },
    { field: "Olay", header: t("Olay"), minWidth: "200px" },
    { field: "Ilgili_Servis", header: t("Servis"), minWidth: "200px" },
    // { field: "S_G_Parametresi", header: t("Kategori Protokolü No"), minWidth: "100px" },
    { field: "Hizmet_Konusu", header: t("Konu"), minWidth: "200px" },
    // { field: "Parametre_Maddesi", header: t("Performans Parametresi"), minWidth: "150px" },
    // { field: "Kategori", header: t("Öncelik"), minWidth: "100px" },
    // { field: "Yanit_Suresi", header: t("Yanıt Süresi"), minWidth: "100px" },
    // { field: "Duzeltme_Suresi", header: t("Düzeltme Süresi"), minWidth: "120px" },
    { field: "Olay_Description", header: t("Olay Açıklama"), minWidth: "200px" },
  ];

  const [visibleColumns, setVisibleColumns] = useState(columns);

  const { data, loading, error } = useAnalytical_Sla_IssueRequestQuery();

  const handleSelectionChange = (e: any) => {
    setSelectedRow(e.value);
    let issueRequestType = {
      key: e?.value?.Olay_Key,
      id: e?.value?.Olay_Id,
      name: e?.value?.Olay,
      tag: (() => {
        const tagValue = e?.value?.Olay_Tag;
        if (Array.isArray(tagValue)) {
          return tagValue;
        } else if (tagValue && tagValue !== '' && tagValue !== '[]') {
          return [tagValue];
        } else {
          return [];
        }
      })(),
      code: e?.value?.Olay_Kodu,
      label: `${e?.value?.Ilgili_Servis} >> ${e?.value?.Hizmet_Konusu} >> ${e?.value?.Olay}`,
      description: e?.value?.Olay_Description,

    //   key:"26092a38-bee6-4704-a3ec-24b7c22da920",
    //   id: 611,
    //   name: "Arıza - Su",
    //   tag: ['short'],
    //   code: "1_2",
    //   label: "1_2 / Arıza - Su /test",
    };

     console.log("issueRequestType", issueRequestType);

    if (onChange && setShowIssueRequestTypes) {
      const selectedValue = {
        issueRequestType: issueRequestType,
        hierarchy: issueRequestType.label,
      };

      onChange(selectedValue);

      if (setSelectedNode) {
        let selectedNode = {
          key: issueRequestType?.key,
          id: issueRequestType?.id,
          name: issueRequestType?.name,
          tag: issueRequestType?.tag,
          code: issueRequestType?.code,
          label: issueRequestType?.label,
          __typename: "IssueRequestType",
        };
        setSelectedNode(selectedNode);
      }

      setShowIssueRequestTypes(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-content-center align-items-center" style={{ height: "200px" }}>
        <ProgressSpinner />
      </div>
    );
  }

  const tableData = data?.analytical_Sla_IssueRequest || [];

  // Add unique row key to each item to prevent selection issues
  const tableDataWithKeys = tableData.map((item, index) => ({
    ...item,
    uniqueRowKey: `${item.Ilgili_Servis_Id}-${item.Hizmet_Konusu_Id}-${item.Olay_Id}-${index}`,
  }));

  return (
    <div className="card">
      <div className="p-mb-3">
        <MultiSelect
          value={visibleColumns}
          options={columns}
          onChange={(e) => setVisibleColumns(e.value)}
          optionLabel="header"
          placeholder={t("Sütunları Seçin")}
          display="chip"
          style={{ width: "50%", marginBottom: "1rem" }}
        />
      </div>
      
      <DataTable
        value={tableDataWithKeys}
        selection={selectedRow}
        onSelectionChange={handleSelectionChange}
        selectionMode="single"
        metaKeySelection={false}
        dataKey="uniqueRowKey"
        responsiveLayout="scroll"
        paginator
        rows={10}
        rowsPerPageOptions={[10, 25, 50, 100]}
        paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
        currentPageReportTemplate={t("Showing {first} to {last} of {totalRecords} records")}
        emptyMessage={t("No records found")}
        showGridlines
        stripedRows
        filterDisplay="row"
      >
        {visibleColumns.map((col) => (
          <Column
            key={col.field}
            field={col.field}
            header={col.header}
            sortable
            filter
            filterMatchMode={FilterMatchMode.CONTAINS}
            showFilterMenu={false}
            filterPlaceholder={t("Search")}
            style={{ minWidth: col.minWidth }}
          />
        ))}
      </DataTable>
    </div>
  );
};

export default IssueRequestTypeSlaTable;

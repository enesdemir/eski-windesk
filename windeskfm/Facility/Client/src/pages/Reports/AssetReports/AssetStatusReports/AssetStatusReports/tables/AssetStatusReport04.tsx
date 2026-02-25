import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

export const AssetStatusReport04 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    VarlikGrubu: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { VarlikGrubu: 'Mekanik' },
      { VarlikGrubu: 'Elektrik' },
      { VarlikGrubu: 'İnşaat' }
    ],
    []
  );

  const columns = [
    { field: 'VarlikGrubu', header: 'Varlık Grubu', filterPlaceholder: 'Gruba göre ara' }
  ];

  return (
    <ReportTable
      title="Varlık Durumu Raporu"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="AssetStatusReport04_visibleColumns"
    />
  );
};

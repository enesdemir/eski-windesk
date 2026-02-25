import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

export const AssetStatusReport03 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    VarlikGrubu: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { VarlikGrubu: 'Mekanik Sistemler' },
      { VarlikGrubu: 'Elektrik Sistemleri' },
      { VarlikGrubu: 'HVAC Sistemleri' },
      { VarlikGrubu: 'Güvenlik Sistemleri' },
      { VarlikGrubu: 'IT Altyapısı' }
    ],
    []
  );

  const columns = [
    { field: 'VarlikGrubu', header: 'Varlık Grubu', filterPlaceholder: 'Gruba göre ara' }
  ];

  return (
    <ReportTable
      title="Varlık Grubu Bazında Varlık Listesi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="AssetStatusReport03_visibleColumns"
    />
  );
};

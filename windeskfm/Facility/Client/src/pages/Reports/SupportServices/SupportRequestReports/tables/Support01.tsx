import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../ReportTable';

export const Support01 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Yil: { value: null, matchMode: FilterMatchMode.CONTAINS },
    VarlikGrubu: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { Yil: '2024', VarlikGrubu: 'Isıtma' },
      { Yil: '2025', VarlikGrubu: 'Enerji' },
      { Yil: '2024', VarlikGrubu: 'Su Tesisatı' },
      { Yil: '2023', VarlikGrubu: 'Havalandırma' },
      { Yil: '2025', VarlikGrubu: 'Ulaşım' }
    ],
    []
  );

  const columns = [
    { field: 'Yil', header: 'Yıl', filterPlaceholder: 'Yıla göre ara' },
    { field: 'VarlikGrubu', header: 'Varlık Grubu', filterPlaceholder: 'Gruba göre ara' }
  ];

  return (
    <ReportTable
      title="Planlı Destek Takvimi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="Support01_visibleColumns"
    />
  );
};

import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../ReportTable';

export const MaintenanceReport01 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Yil: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Varlik: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { Yil: '2024', Varlik: 'Kazan' },
      { Yil: '2025', Varlik: 'Jeneratör' },
      { Yil: '2024', Varlik: 'Pompa' },
      { Yil: '2023', Varlik: 'Klima' },
      { Yil: '2025', Varlik: 'Asansör' }
    ],
    []
  );

  const columns = [
    { field: 'Yil', header: 'Yıl', filterPlaceholder: 'Yıla göre ara' },
    { field: 'Varlik', header: 'Varlık Grubu', filterPlaceholder: 'Varlığa göre ara' }
  ];

  return (
    <ReportTable
      title="Yıllık Bakım Raporu"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="MaintenanceReport01_visibleColumns"
    />
  );
};
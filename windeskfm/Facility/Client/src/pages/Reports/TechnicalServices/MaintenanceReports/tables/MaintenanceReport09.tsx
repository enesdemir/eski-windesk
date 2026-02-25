import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../ReportTable';

export const MaintenanceReport09 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Personel: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { Personel: 'Ahmet Yılmaz' },
      { Personel: 'Ayşe Demir' },
      { Personel: 'Mehmet Kaya' },
      { Personel: 'Elif Şahin' },
      { Personel: 'Caner Tekin' },
      { Personel: 'Fatma Aydın' }
    ],
    []
  );

  const columns = [
    { field: 'Personel', header: 'Personel', filterPlaceholder: 'Personele göre ara' }
  ];

  return (
    <ReportTable
      title="Personel Bazında Bakım Listesi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="MaintenanceReport09_visibleColumns"
    />
  );
};

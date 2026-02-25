import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../ReportTable';

export const MaintenanceReport10 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    BakimAdi: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { BakimAdi: 'Kazan Temizliği' },
      { BakimAdi: 'Jeneratör Kontrolü' },
      { BakimAdi: 'Pompa Yağlama' },
      { BakimAdi: 'Klima Filtre Değişimi' },
      { BakimAdi: 'Asansör Denetimi' },
      { BakimAdi: 'Yangın Alarm Testi' }
    ],
    []
  );

  const columns = [
    { field: 'BakimAdi', header: 'Bakım Adı', filterPlaceholder: 'Bakım adına göre ara' }
  ];

  return (
    <ReportTable
      title="Bakım Malzeme Kullanım Raporu Listesi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="MaintenanceReport10_visibleColumns"
    />
  );
};

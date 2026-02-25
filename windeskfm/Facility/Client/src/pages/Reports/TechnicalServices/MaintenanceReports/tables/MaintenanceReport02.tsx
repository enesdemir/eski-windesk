import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../ReportTable';

export const MaintenanceReport02 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    BakimAdi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    BakimTipi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Yil: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Ay: { value: null, matchMode: FilterMatchMode.CONTAINS },
    PlanDurumu: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { BakimAdi: 'Kazan Temizliği', BakimTipi: 'Yıllık', Yil: '2024', Ay: 'Ocak', PlanDurumu: 'Tamamlandı' },
      { BakimAdi: 'Jeneratör Kontrolü', BakimTipi: 'Aylık', Yil: '2025', Ay: 'Şubat', PlanDurumu: 'Planlandı' },
      { BakimAdi: 'Pompa Yağlama', BakimTipi: 'Aylık', Yil: '2024', Ay: 'Mart', PlanDurumu: 'Gecikmiş' },
      { BakimAdi: 'Klima Filtre Değişimi', BakimTipi: 'Yıllık', Yil: '2023', Ay: 'Nisan', PlanDurumu: 'Tamamlandı' },
      { BakimAdi: 'Asansör Denetimi', BakimTipi: 'Altı Aylık', Yil: '2025', Ay: 'Mayıs', PlanDurumu: 'Planlandı' }
    ],
    []
  );

  const columns = [
    { field: 'BakimAdi', header: 'Bakım Adı', filterPlaceholder: 'Bakım adına göre ara' },
    { field: 'BakimTipi', header: 'Bakım Tipi', filterPlaceholder: 'Bakım tipine göre ara' },
    { field: 'Yil', header: 'Yıl', filterPlaceholder: 'Yıla göre ara' },
    { field: 'Ay', header: 'Ay', filterPlaceholder: 'Aya göre ara' },
    { field: 'PlanDurumu', header: 'Plan Durumu', filterPlaceholder: 'Duruma göre ara' }
  ];

  return (
    <ReportTable
      title="Planlı Bakım Listesi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="MaintenanceReport02_visibleColumns"
    />
  );
};

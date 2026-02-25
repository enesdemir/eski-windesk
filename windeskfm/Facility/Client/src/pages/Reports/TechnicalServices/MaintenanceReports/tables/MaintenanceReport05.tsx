import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../ReportTable';

export const MaintenanceReport05 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    BakimAdi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    BakimTipi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Yil: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Ay: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { BakimAdi: 'Kazan Temizliği', BakimTipi: 'Yıllık', Yil: '2024', Ay: 'Haziran' },
      { BakimAdi: 'Jeneratör Kontrolü', BakimTipi: 'Aylık', Yil: '2025', Ay: 'Temmuz' },
      { BakimAdi: 'Pompa Yağlama', BakimTipi: 'Aylık', Yil: '2024', Ay: 'Ağustos' },
      { BakimAdi: 'Klima Filtre Değişimi', BakimTipi: 'Yıllık', Yil: '2023', Ay: 'Eylül' },
      { BakimAdi: 'Asansör Denetimi', BakimTipi: 'Altı Aylık', Yil: '2025', Ay: 'Ekim' },
      { BakimAdi: 'Yangın Alarm Testi', BakimTipi: 'Aylık', Yil: '2024', Ay: 'Kasım' },
      { BakimAdi: 'Su Deposu Temizliği', BakimTipi: 'Yıllık', Yil: '2023', Ay: 'Aralık' }
    ],
    []
  );

  const columns = [
    { field: 'BakimAdi', header: 'Bakım Adı', filterPlaceholder: 'Bakım adına göre ara' },
    { field: 'BakimTipi', header: 'Bakım Tipi', filterPlaceholder: 'Bakım tipine göre ara' },
    { field: 'Yil', header: 'Yıl', filterPlaceholder: 'Yıla göre ara' },
    { field: 'Ay', header: 'Ay', filterPlaceholder: 'Aya göre ara' }
  ];

  return (
    <ReportTable
      title="Gerçekleşen Bakımlar Listesi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="MaintenanceReport05_visibleColumns"
    />
  );
};
export default MaintenanceReport05;
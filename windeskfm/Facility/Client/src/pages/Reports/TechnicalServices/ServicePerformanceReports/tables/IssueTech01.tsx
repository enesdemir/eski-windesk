import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../ReportTable';

export const IssueTech01 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    AcilmaTarihi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    TalepSinifi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Lokasyon: { value: null, matchMode: FilterMatchMode.CONTAINS },
    TalepDurumu: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { AcilmaTarihi: '2024-01-05', TalepSinifi: 'Elektrik', Lokasyon: 'Bina A', TalepDurumu: 'Açık' },
      { AcilmaTarihi: '2024-02-10', TalepSinifi: 'Mekanik', Lokasyon: 'Bina B', TalepDurumu: 'Kapandı' },
      { AcilmaTarihi: '2024-03-15', TalepSinifi: 'HVAC', Lokasyon: 'Bina C', TalepDurumu: 'Açık' },
      { AcilmaTarihi: '2024-04-20', TalepSinifi: 'Asansör', Lokasyon: 'Bina D', TalepDurumu: 'Kapandı' },
      { AcilmaTarihi: '2024-05-18', TalepSinifi: 'Yangın Sistemi', Lokasyon: 'Bina E', TalepDurumu: 'Kapandı' }
    ],
    []
  );

  const columns = [
    { field: 'AcilmaTarihi', header: 'Açılma Tarihi', filterPlaceholder: 'Tarihe göre ara' },
    { field: 'TalepSinifi', header: 'Talep Sınıfı', filterPlaceholder: 'Sınıfa göre ara' },
    { field: 'Lokasyon', header: 'Lokasyon', filterPlaceholder: 'Lokasyona göre ara' },
    { field: 'TalepDurumu', header: 'Talep Durumu', filterPlaceholder: 'Duruma göre ara' }
  ];

  return (
    <ReportTable
      title="İş Talep Durum Raporu"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="IssueTech01_visibleColumns"
    />
  );
};

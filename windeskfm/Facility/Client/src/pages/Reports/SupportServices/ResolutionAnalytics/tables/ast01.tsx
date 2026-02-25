import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../ReportTable';

export const Ast01 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    AcilmaTarihi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HizmetSinifi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Lokasyon: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Durumu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    KapanmaZamani: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { AcilmaTarihi: '2024-01-05', HizmetSinifi: 'Elektrik', Lokasyon: 'Bina A', Durumu: 'Açık', KapanmaZamani: '-' },
      { AcilmaTarihi: '2024-02-10', HizmetSinifi: 'Mekanik', Lokasyon: 'Bina B', Durumu: 'Kapandı', KapanmaZamani: '2024-02-12' },
      { AcilmaTarihi: '2024-03-15', HizmetSinifi: 'HVAC', Lokasyon: 'Bina C', Durumu: 'Açık', KapanmaZamani: '-' },
      { AcilmaTarihi: '2024-04-20', HizmetSinifi: 'Asansör', Lokasyon: 'Bina D', Durumu: 'Kapandı', KapanmaZamani: '2024-04-22' },
      { AcilmaTarihi: '2024-05-18', HizmetSinifi: 'Yangın Sistemi', Lokasyon: 'Bina E', Durumu: 'Kapandı', KapanmaZamani: '2024-05-19' }
    ],
    []
  );

  const columns = [
    { field: 'AcilmaTarihi', header: 'Açılma Tarihi', filterPlaceholder: 'Tarihe göre ara' },
    { field: 'HizmetSinifi', header: 'Hizmet Sınıfı', filterPlaceholder: 'Sınıfa göre ara' },
    { field: 'Lokasyon', header: 'Lokasyon', filterPlaceholder: 'Lokasyona göre ara' },
    { field: 'Durumu', header: 'Durumu', filterPlaceholder: 'Duruma göre ara' },
    { field: 'KapanmaZamani', header: 'Kapanma Zamanı', filterPlaceholder: 'Kapanma zamanına göre ara' }
  ];

  return (
    <ReportTable
      title="Ek Hizmet Listesi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="ast01_visibleColumns"
    />
  );
};

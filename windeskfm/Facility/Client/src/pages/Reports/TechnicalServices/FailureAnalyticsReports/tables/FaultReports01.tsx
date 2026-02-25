import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../ReportTable';

export const FaultReports01 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    AcilmaTarihi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    ArizaSinifi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Lokasyon: { value: null, matchMode: FilterMatchMode.CONTAINS },
    ArizaDurumu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    KokNeden: { value: null, matchMode: FilterMatchMode.CONTAINS },
    KapanmaZamani: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      {
        AcilmaTarihi: '2024-01-05',
        ArizaSinifi: 'Elektrik',
        Lokasyon: 'Bina A',
        ArizaDurumu: 'Açık',
        KokNeden: 'Sigorta Arızası',
        KapanmaZamani: '-'
      },
      {
        AcilmaTarihi: '2024-02-10',
        ArizaSinifi: 'Mekanik',
        Lokasyon: 'Bina B',
        ArizaDurumu: 'Kapandı',
        KokNeden: 'Pompa Arızası',
        KapanmaZamani: '2024-02-12'
      },
      {
        AcilmaTarihi: '2024-03-15',
        ArizaSinifi: 'HVAC',
        Lokasyon: 'Bina C',
        ArizaDurumu: 'Açık',
        KokNeden: 'Filtre Tıkanıklığı',
        KapanmaZamani: '-'
      },
      {
        AcilmaTarihi: '2024-04-20',
        ArizaSinifi: 'Asansör',
        Lokasyon: 'Bina D',
        ArizaDurumu: 'Kapandı',
        KokNeden: 'Motor Arızası',
        KapanmaZamani: '2024-04-22'
      },
      {
        AcilmaTarihi: '2024-05-18',
        ArizaSinifi: 'Yangın Sistemi',
        Lokasyon: 'Bina E',
        ArizaDurumu: 'Kapandı',
        KokNeden: 'Sensör Hatası',
        KapanmaZamani: '2024-05-19'
      }
    ],
    []
  );

  const columns = [
    { field: 'AcilmaTarihi', header: 'Açılma Tarihi', filterPlaceholder: 'Tarihe göre ara' },
    { field: 'ArizaSinifi', header: 'Arıza Sınıfı', filterPlaceholder: 'Sınıfa göre ara' },
    { field: 'Lokasyon', header: 'Lokasyon', filterPlaceholder: 'Lokasyona göre ara' },
    { field: 'ArizaDurumu', header: 'Arıza Durumu', filterPlaceholder: 'Duruma göre ara' },
    { field: 'KokNeden', header: 'Kök Neden', filterPlaceholder: 'Nedene göre ara' },
    { field: 'KapanmaZamani', header: 'Kapanma Zamanı', filterPlaceholder: 'Kapanma zamanına göre ara' }
  ];

  return (
    <ReportTable
      title="Arıza Listesi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="FaultReports01_visibleColumns"
    />
  );
};
export default FaultReports01;
import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

const SpacePartsReport01 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Depo: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Malzeme: { value: null, matchMode: FilterMatchMode.CONTAINS },
    TarihAraligi: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      {
        Depo: 'Ana Depo',
        Malzeme: 'Vida M6x20',
        TarihAraligi: '2024-01-01 - 2024-01-31',
        TalepEden: 'Ahmet Yılmaz',
        TalepTarihi: '2024-01-15',
        Miktar: 1000,
        Birim: 'Adet',
        Durum: 'Onaylandı'
      },
      {
        Depo: 'Yan Depo',
        Malzeme: 'Conta 50mm',
        TarihAraligi: '2024-01-01 - 2024-01-31',
        TalepEden: 'Mehmet Kaya',
        TalepTarihi: '2024-01-20',
        Miktar: 500,
        Birim: 'Adet',
        Durum: 'Beklemede'
      },
      {
        Depo: 'Ana Depo',
        Malzeme: 'Motor Yağı 5W30',
        TarihAraligi: '2024-02-01 - 2024-02-29',
        TalepEden: 'Ayşe Demir',
        TalepTarihi: '2024-02-10',
        Miktar: 50,
        Birim: 'Litre',
        Durum: 'Onaylandı'
      },
      {
        Depo: 'Yan Depo',
        Malzeme: 'Filtre Hava',
        TarihAraligi: '2024-02-01 - 2024-02-29',
        TalepEden: 'Ali Veli',
        TalepTarihi: '2024-02-15',
        Miktar: 20,
        Birim: 'Adet',
        Durum: 'Reddedildi'
      },
      {
        Depo: 'Ana Depo',
        Malzeme: 'Kablo 2.5mm²',
        TarihAraligi: '2024-03-01 - 2024-03-31',
        TalepEden: 'Fatma Öz',
        TalepTarihi: '2024-03-05',
        Miktar: 200,
        Birim: 'Metre',
        Durum: 'Onaylandı'
      }
    ],
    []
  );

  const columns = [
    { field: 'Depo', header: 'Depo', filterPlaceholder: 'Depoya göre ara' },
    { field: 'Malzeme', header: 'Malzeme', filterPlaceholder: 'Malzemeye göre ara' },
    { field: 'TarihAraligi', header: 'Tarih Aralığı', filterPlaceholder: 'Tarihe göre ara' },
    { field: 'TalepEden', header: 'Talep Eden', filterPlaceholder: 'Talep edene göre ara' },
    { field: 'TalepTarihi', header: 'Talep Tarihi', filterPlaceholder: 'Talep tarihine göre ara' },
    { field: 'Miktar', header: 'Miktar', filterPlaceholder: 'Miktara göre ara' },
    { field: 'Birim', header: 'Birim', filterPlaceholder: 'Birime göre ara' },
    { field: 'Durum', header: 'Durum', filterPlaceholder: 'Duruma göre ara' }
  ];

  return (
    <ReportTable
      title="Malzeme Talepleri"
      data={data}
      columns={columns}
      filters={filters}
      storageKey="SpacePartsReport01_visibleColumns"
    />
  );
};

export default SpacePartsReport01;

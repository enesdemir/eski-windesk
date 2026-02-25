import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../ReportTable';

const WarehouseReport03 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Depo: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Malzeme: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      {
        Depo: 'Ana Depo',
        Malzeme: 'Vida M6x20',
        StokMiktari: 800,
        Birim: 'Adet',
        MinimumStok: 100,
        MaksimumStok: 1000,
        SonGirisTarihi: '2024-01-15',
        SonCikisTarihi: '2024-03-10'
      },
      {
        Depo: 'Yan Depo',
        Malzeme: 'Conta 50mm',
        StokMiktari: 450,
        Birim: 'Adet',
        MinimumStok: 50,
        MaksimumStok: 500,
        SonGirisTarihi: '2024-01-20',
        SonCikisTarihi: '2024-03-05'
      },
      {
        Depo: 'Ana Depo',
        Malzeme: 'Motor Yağı 5W30',
        StokMiktari: 40,
        Birim: 'Litre',
        MinimumStok: 10,
        MaksimumStok: 100,
        SonGirisTarihi: '2024-02-10',
        SonCikisTarihi: '2024-03-15'
      },
      {
        Depo: 'Yan Depo',
        Malzeme: 'Filtre Hava',
        StokMiktari: 15,
        Birim: 'Adet',
        MinimumStok: 5,
        MaksimumStok: 50,
        SonGirisTarihi: '2024-02-25',
        SonCikisTarihi: '2024-03-08'
      },
      {
        Depo: 'Ana Depo',
        Malzeme: 'Kablo 2.5mm²',
        StokMiktari: 150,
        Birim: 'Metre',
        MinimumStok: 50,
        MaksimumStok: 300,
        SonGirisTarihi: '2024-03-12',
        SonCikisTarihi: '2024-03-20'
      },
      {
        Depo: 'Yan Depo',
        Malzeme: 'Sigorta 16A',
        StokMiktari: 25,
        Birim: 'Adet',
        MinimumStok: 10,
        MaksimumStok: 100,
        SonGirisTarihi: '2024-02-28',
        SonCikisTarihi: '2024-03-18'
      }
    ],
    []
  );

  const columns = [
    { field: 'Depo', header: 'Depo', filterPlaceholder: 'Depoya göre ara' },
    { field: 'Malzeme', header: 'Malzeme', filterPlaceholder: 'Malzemeye göre ara' },
    { field: 'StokMiktari', header: 'Stok Miktarı', filterPlaceholder: 'Stok miktarına göre ara' },
    { field: 'Birim', header: 'Birim', filterPlaceholder: 'Birime göre ara' },
    { field: 'MinimumStok', header: 'Minimum Stok', filterPlaceholder: 'Minimum stoka göre ara' },
    { field: 'MaksimumStok', header: 'Maksimum Stok', filterPlaceholder: 'Maksimum stoka göre ara' },
    { field: 'SonGirisTarihi', header: 'Son Giriş Tarihi', filterPlaceholder: 'Son giriş tarihine göre ara' },
    { field: 'SonCikisTarihi', header: 'Son Çıkış Tarihi', filterPlaceholder: 'Son çıkış tarihine göre ara' }
  ];

  return (
    <ReportTable
      title="Depo Malzeme Listesi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="WarehouseReport03_visibleColumns"
    />
  );
};
export default WarehouseReport03;

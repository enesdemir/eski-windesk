import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../ReportTable';

const WarehouseReport02 = () => {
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
        Miktar: 200,
        Birim: 'Adet',
        KullanimYeri: 'Bakım Atölyesi',
        CikisTarihi: '2024-01-15'
      },
      {
        Depo: 'Yan Depo',
        Malzeme: 'Conta 50mm',
        TarihAraligi: '2024-01-01 - 2024-01-31',
        Miktar: 50,
        Birim: 'Adet',
        KullanimYeri: 'Pompa Bakımı',
        CikisTarihi: '2024-01-20'
      },
      {
        Depo: 'Ana Depo',
        Malzeme: 'Motor Yağı 5W30',
        TarihAraligi: '2024-02-01 - 2024-02-29',
        Miktar: 10,
        Birim: 'Litre',
        KullanimYeri: 'Motor Bakımı',
        CikisTarihi: '2024-02-10'
      },
      {
        Depo: 'Yan Depo',
        Malzeme: 'Filtre Hava',
        TarihAraligi: '2024-02-01 - 2024-02-29',
        Miktar: 5,
        Birim: 'Adet',
        KullanimYeri: 'HVAC Sistemi',
        CikisTarihi: '2024-02-25'
      },
      {
        Depo: 'Ana Depo',
        Malzeme: 'Kablo 2.5mm²',
        TarihAraligi: '2024-03-01 - 2024-03-31',
        Miktar: 50,
        Birim: 'Metre',
        KullanimYeri: 'Elektrik Tesisatı',
        CikisTarihi: '2024-03-12'
      }
    ],
    []
  );

  const columns = [
    { field: 'Depo', header: 'Depo', filterPlaceholder: 'Depoya göre ara' },
    { field: 'Malzeme', header: 'Malzeme', filterPlaceholder: 'Malzemeye göre ara' },
    { field: 'TarihAraligi', header: 'Tarih Aralığı', filterPlaceholder: 'Tarihe göre ara' },
    { field: 'Miktar', header: 'Miktar', filterPlaceholder: 'Miktara göre ara' },
    { field: 'Birim', header: 'Birim', filterPlaceholder: 'Birime göre ara' },
    { field: 'KullanimYeri', header: 'Kullanım Yeri', filterPlaceholder: 'Kullanım yerine göre ara' },
    { field: 'CikisTarihi', header: 'Çıkış Tarihi', filterPlaceholder: 'Çıkış tarihine göre ara' }
  ];

  return (
    <ReportTable
      title="Malzeme Çıkış Raporu"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="WarehouseReport02_visibleColumns"
    />
  );
};
export default WarehouseReport02;

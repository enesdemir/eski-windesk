import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../ReportTable';

const WarehouseReport01 = () => {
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
        Miktar: 1000,
        Birim: 'Adet',
        Fiyat: 0.50,
        Toplam: 500.00
      },
      {
        Depo: 'Yan Depo',
        Malzeme: 'Conta 50mm',
        TarihAraligi: '2024-01-01 - 2024-01-31',
        Miktar: 500,
        Birim: 'Adet',
        Fiyat: 2.00,
        Toplam: 1000.00
      },
      {
        Depo: 'Ana Depo',
        Malzeme: 'Motor Yağı 5W30',
        TarihAraligi: '2024-02-01 - 2024-02-29',
        Miktar: 50,
        Birim: 'Litre',
        Fiyat: 25.00,
        Toplam: 1250.00
      },
      {
        Depo: 'Yan Depo',
        Malzeme: 'Filtre Hava',
        TarihAraligi: '2024-02-01 - 2024-02-29',
        Miktar: 20,
        Birim: 'Adet',
        Fiyat: 15.00,
        Toplam: 300.00
      },
      {
        Depo: 'Ana Depo',
        Malzeme: 'Kablo 2.5mm²',
        TarihAraligi: '2024-03-01 - 2024-03-31',
        Miktar: 200,
        Birim: 'Metre',
        Fiyat: 3.50,
        Toplam: 700.00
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
    { field: 'Fiyat', header: 'Fiyat', filterPlaceholder: 'Fiyata göre ara' },
    { field: 'Toplam', header: 'Toplam', filterPlaceholder: 'Toplama göre ara' }
  ];

  return (
    <ReportTable
      title="Malzeme Giriş Raporu"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="WarehouseReport01_visibleColumns"
    />
  );
};
export default WarehouseReport01;

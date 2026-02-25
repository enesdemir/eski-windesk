import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

const SpacePartsReport02 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    MalzemeTanimi: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      {
        MalzemeKodu: 'SP001',
        MalzemeTanimi: 'Vida M6x20 Paslanmaz Çelik',
        Kategori: 'Bağlantı Elemanları',
        StokMiktari: 1500,
        Birim: 'Adet',
        MinimumStok: 100,
        MaksimumStok: 2000,
        Fiyat: 0.50,
        Tedarikci: 'ABC Sanayi'
      },
      {
        MalzemeKodu: 'SP002',
        MalzemeTanimi: 'Conta 50mm Silikon',
        Kategori: 'Sızdırmazlık Elemanları',
        StokMiktari: 800,
        Birim: 'Adet',
        MinimumStok: 50,
        MaksimumStok: 1000,
        Fiyat: 2.00,
        Tedarikci: 'XYZ Malzeme'
      },
      {
        MalzemeKodu: 'SP003',
        MalzemeTanimi: 'Motor Yağı 5W30 Sentetik',
        Kategori: 'Yağlar ve Gresler',
        StokMiktari: 120,
        Birim: 'Litre',
        MinimumStok: 20,
        MaksimumStok: 200,
        Fiyat: 25.00,
        Tedarikci: 'Petrol A.Ş.'
      },
      {
        MalzemeKodu: 'SP004',
        MalzemeTanimi: 'Filtre Hava Motor',
        Kategori: 'Filtreler',
        StokMiktari: 45,
        Birim: 'Adet',
        MinimumStok: 10,
        MaksimumStok: 100,
        Fiyat: 15.00,
        Tedarikci: 'Filtre Sistemleri'
      },
      {
        MalzemeKodu: 'SP005',
        MalzemeTanimi: 'Kablo 2.5mm² Çok Damarlı',
        Kategori: 'Elektrik Malzemeleri',
        StokMiktari: 500,
        Birim: 'Metre',
        MinimumStok: 100,
        MaksimumStok: 1000,
        Fiyat: 3.50,
        Tedarikci: 'Elektrik Malzeme Ltd.'
      }
    ],
    []
  );

  const columns = [
    { field: 'MalzemeKodu', header: 'Malzeme Kodu', filterPlaceholder: 'Koda göre ara' },
    { field: 'MalzemeTanimi', header: 'Malzeme Tanımı', filterPlaceholder: 'Tanıma göre ara' },
    { field: 'Kategori', header: 'Kategori', filterPlaceholder: 'Kategoriye göre ara' },
    { field: 'StokMiktari', header: 'Stok Miktarı', filterPlaceholder: 'Miktara göre ara' },
    { field: 'Birim', header: 'Birim', filterPlaceholder: 'Birime göre ara' },
    { field: 'MinimumStok', header: 'Min. Stok', filterPlaceholder: 'Min. stoka göre ara' },
    { field: 'MaksimumStok', header: 'Max. Stok', filterPlaceholder: 'Max. stoka göre ara' },
    { field: 'Fiyat', header: 'Fiyat', filterPlaceholder: 'Fiyata göre ara' },
    { field: 'Tedarikci', header: 'Tedarikçi', filterPlaceholder: 'Tedarikçiye göre ara' }
  ];

  return (
    <ReportTable
      title="Malzeme Listesi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="SpacePartsReport02_visibleColumns"
    />
  );
};

export default SpacePartsReport02;

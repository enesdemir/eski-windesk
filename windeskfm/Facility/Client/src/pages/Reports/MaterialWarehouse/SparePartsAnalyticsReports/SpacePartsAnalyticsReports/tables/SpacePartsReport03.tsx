import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

const SpacePartsReport03 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    MalzemeTanimi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    TarihAraligi: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      {
        MalzemeTanimi: 'Vida M6x20 Paslanmaz Çelik',
        TarihAraligi: '2024-01-01 - 2024-01-31',
        KullanilanMiktar: 250,
        Birim: 'Adet',
        KullanilanYer: 'Makine 1 Bakım',
        Kullanici: 'Ahmet Yılmaz',
        KullanımTarihi: '2024-01-15',
        Maliyet: 125.00
      },
      {
        MalzemeTanimi: 'Conta 50mm Silikon',
        TarihAraligi: '2024-01-01 - 2024-01-31',
        KullanilanMiktar: 15,
        Birim: 'Adet',
        KullanilanYer: 'Pompa Onarımı',
        Kullanici: 'Mehmet Kaya',
        KullanımTarihi: '2024-01-20',
        Maliyet: 30.00
      },
      {
        MalzemeTanimi: 'Motor Yağı 5W30 Sentetik',
        TarihAraligi: '2024-02-01 - 2024-02-29',
        KullanilanMiktar: 8,
        Birim: 'Litre',
        KullanilanYer: 'Motor Bakımı',
        Kullanici: 'Ayşe Demir',
        KullanımTarihi: '2024-02-10',
        Maliyet: 200.00
      },
      {
        MalzemeTanimi: 'Filtre Hava Motor',
        TarihAraligi: '2024-02-01 - 2024-02-29',
        KullanilanMiktar: 3,
        Birim: 'Adet',
        KullanilanYer: 'Hava Filtresi Değişimi',
        Kullanici: 'Ali Veli',
        KullanımTarihi: '2024-02-15',
        Maliyet: 45.00
      },
      {
        MalzemeTanimi: 'Kablo 2.5mm² Çok Damarlı',
        TarihAraligi: '2024-03-01 - 2024-03-31',
        KullanilanMiktar: 50,
        Birim: 'Metre',
        KullanilanYer: 'Elektrik Tesisatı',
        Kullanici: 'Fatma Öz',
        KullanımTarihi: '2024-03-05',
        Maliyet: 175.00
      }
    ],
    []
  );

  const columns = [
    { field: 'MalzemeTanimi', header: 'Malzeme Tanımı', filterPlaceholder: 'Tanıma göre ara' },
    { field: 'TarihAraligi', header: 'Tarih Aralığı', filterPlaceholder: 'Tarihe göre ara' },
    { field: 'KullanilanMiktar', header: 'Kullanılan Miktar', filterPlaceholder: 'Miktara göre ara' },
    { field: 'Birim', header: 'Birim', filterPlaceholder: 'Birime göre ara' },
    { field: 'KullanilanYer', header: 'Kullanılan Yer', filterPlaceholder: 'Kullanım yerine göre ara' },
    { field: 'Kullanici', header: 'Kullanıcı', filterPlaceholder: 'Kullanıcıya göre ara' },
    { field: 'KullanımTarihi', header: 'Kullanım Tarihi', filterPlaceholder: 'Tarihe göre ara' },
    { field: 'Maliyet', header: 'Maliyet', filterPlaceholder: 'Maliyete göre ara' }
  ];

  return (
    <ReportTable
      title="Malzeme Kullanım Raporu"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="SpacePartsReport03_visibleColumns"
    />
  );
};

export default SpacePartsReport03;

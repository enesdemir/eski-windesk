import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../ReportTable';

export const SpaceReport05 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({});

  const data = useMemo(
    () => [
      { Lokasyon: 'A Blok - 1. Kat - Ofis 101', EkipmanAdi: 'Klima', EkipmanKodu: 'EQ-001', EtiketKodu: 'ET-001', Durum: 'Aktif' },
      { Lokasyon: 'A Blok - 1. Kat - Ofis 102', EkipmanAdi: 'Elektrik Panosu', EkipmanKodu: 'EQ-002', EtiketKodu: 'ET-002', Durum: 'Aktif' },
      { Lokasyon: 'A Blok - 2. Kat - Toplantı Odası', EkipmanAdi: 'Projeksiyon Cihazı', EkipmanKodu: 'EQ-003', EtiketKodu: 'ET-003', Durum: 'Pasif' },
      { Lokasyon: 'B Blok - 1. Kat - Depo', EkipmanAdi: 'Depo Rafı', EkipmanKodu: 'EQ-004', EtiketKodu: 'ET-004', Durum: 'Aktif' },
      { Lokasyon: 'B Blok - 2. Kat - Laboratuvar', EkipmanAdi: 'Mikroskop', EkipmanKodu: 'EQ-005', EtiketKodu: 'ET-005', Durum: 'Aktif' }
    ],
    []
  );

  const columns = [
    { field: 'Lokasyon', header: 'Lokasyon', filterPlaceholder: 'Lokasyon ara' },
    { field: 'EkipmanAdi', header: 'Ekipman Adı', filterPlaceholder: 'Ekipman adı ara' },
    { field: 'EkipmanKodu', header: 'Ekipman Kodu', filterPlaceholder: 'Ekipman kodu ara' },
    { field: 'EtiketKodu', header: 'Etiket Kodu', filterPlaceholder: 'Etiket kodu ara' },
    { field: 'Durum', header: 'Durum', filterPlaceholder: 'Durum ara' }
  ];

  return (
    <ReportTable
      title="Lokasyon Ekipman Etiketi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="SpaceReport05_visibleColumns"
      exportData={data}
    />
  );
};

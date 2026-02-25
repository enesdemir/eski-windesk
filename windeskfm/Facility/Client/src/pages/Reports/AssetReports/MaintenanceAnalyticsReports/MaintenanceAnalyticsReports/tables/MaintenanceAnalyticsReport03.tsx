import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

const MaintenanceAnalyticsReport03 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    VarlikGrubu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Varlik: { value: null, matchMode: FilterMatchMode.CONTAINS },
    TarihAraligi: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { 
        VarlikGrubu: 'Mekanik', 
        Varlik: 'Pompa-001', 
        TarihAraligi: '2024-01-01 - 2024-01-31',
        MalzemeAdi: 'Yağ Filtresi',
        Miktar: 2,
        Birim: 'Adet',
        BirimFiyat: 150.50,
        ToplamTutar: 301.00
      },
      { 
        VarlikGrubu: 'Elektrik', 
        Varlik: 'Motor-002', 
        TarihAraligi: '2024-01-15 - 2024-01-31',
        MalzemeAdi: 'Kablo',
        Miktar: 5,
        Birim: 'Metre',
        BirimFiyat: 25.75,
        ToplamTutar: 128.75
      },
      { 
        VarlikGrubu: 'İnşaat', 
        Varlik: 'Kaldırım-003', 
        TarihAraligi: '2024-02-01 - 2024-02-28',
        MalzemeAdi: 'Çimento',
        Miktar: 10,
        Birim: 'Kg',
        BirimFiyat: 8.50,
        ToplamTutar: 85.00
      }
    ],
    []
  );

  const columns = [
    { field: 'VarlikGrubu', header: 'Varlık Grubu', filterPlaceholder: 'Gruba göre ara' },
    { field: 'Varlik', header: 'Varlık', filterPlaceholder: 'Varlığa göre ara' },
    { field: 'TarihAraligi', header: 'Tarih Aralığı', filterPlaceholder: 'Tarihe göre ara' },
    { field: 'MalzemeAdi', header: 'Malzeme Adı', filterPlaceholder: 'Malzemeye göre ara' },
    { field: 'Miktar', header: 'Miktar', filterPlaceholder: 'Miktara göre ara' },
    { field: 'Birim', header: 'Birim', filterPlaceholder: 'Birime göre ara' },
    { field: 'BirimFiyat', header: 'Birim Fiyat', filterPlaceholder: 'Fiyata göre ara' },
    { field: 'ToplamTutar', header: 'Toplam Tutar', filterPlaceholder: 'Tutara göre ara' }
  ];

  return (
    <ReportTable
      title="Varlık Malzeme Kullanım Raporu"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="MaintenanceAnalyticsReport03_visibleColumns"
    />
  );
};

export default MaintenanceAnalyticsReport03;

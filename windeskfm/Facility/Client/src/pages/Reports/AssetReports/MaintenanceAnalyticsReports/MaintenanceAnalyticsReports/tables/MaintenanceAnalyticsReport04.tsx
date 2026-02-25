import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

const MaintenanceAnalyticsReport04 = () => {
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
        PersonelAdi: 'Ahmet Yılmaz',
        Gorev: 'Teknisyen',
        CalismaSaati: 8,
        SaatlikUcret: 45.50,
        ToplamUcret: 364.00
      },
      { 
        VarlikGrubu: 'Elektrik', 
        Varlik: 'Motor-002', 
        TarihAraligi: '2024-01-15 - 2024-01-31',
        PersonelAdi: 'Mehmet Kaya',
        Gorev: 'Elektrikçi',
        CalismaSaati: 6,
        SaatlikUcret: 50.00,
        ToplamUcret: 300.00
      },
      { 
        VarlikGrubu: 'İnşaat', 
        Varlik: 'Kaldırım-003', 
        TarihAraligi: '2024-02-01 - 2024-02-28',
        PersonelAdi: 'Ali Demir',
        Gorev: 'İnşaat Ustası',
        CalismaSaati: 4,
        SaatlikUcret: 40.00,
        ToplamUcret: 160.00
      }
    ],
    []
  );

  const columns = [
    { field: 'VarlikGrubu', header: 'Varlık Grubu', filterPlaceholder: 'Gruba göre ara' },
    { field: 'Varlik', header: 'Varlık', filterPlaceholder: 'Varlığa göre ara' },
    { field: 'TarihAraligi', header: 'Tarih Aralığı', filterPlaceholder: 'Tarihe göre ara' },
    { field: 'PersonelAdi', header: 'Personel Adı', filterPlaceholder: 'Personele göre ara' },
    { field: 'Gorev', header: 'Görev', filterPlaceholder: 'Göreve göre ara' },
    { field: 'CalismaSaati', header: 'Çalışma Saati', filterPlaceholder: 'Saate göre ara' },
    { field: 'SaatlikUcret', header: 'Saatlik Ücret', filterPlaceholder: 'Ücrete göre ara' },
    { field: 'ToplamUcret', header: 'Toplam Ücret', filterPlaceholder: 'Tutara göre ara' }
  ];

  return (
    <ReportTable
      title="Varlık Bakım İşGücü Raporu"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="MaintenanceAnalyticsReport04_visibleColumns"
    />
  );
};

export default MaintenanceAnalyticsReport04;

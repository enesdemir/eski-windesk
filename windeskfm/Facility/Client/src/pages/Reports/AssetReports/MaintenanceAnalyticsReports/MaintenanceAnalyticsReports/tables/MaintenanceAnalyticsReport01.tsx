import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

const MaintenanceAnalyticsReport01 = () => {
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
        BakimTuru: 'Önleyici Bakım',
        Durum: 'Tamamlandı',
        Sorumlu: 'Ahmet Yılmaz'
      },
      { 
        VarlikGrubu: 'Elektrik', 
        Varlik: 'Motor-002', 
        TarihAraligi: '2024-01-15 - 2024-01-31',
        BakimTuru: 'Arıza Bakımı',
        Durum: 'Devam Ediyor',
        Sorumlu: 'Mehmet Kaya'
      },
      { 
        VarlikGrubu: 'İnşaat', 
        Varlik: 'Kaldırım-003', 
        TarihAraligi: '2024-02-01 - 2024-02-28',
        BakimTuru: 'Periyodik Bakım',
        Durum: 'Planlandı',
        Sorumlu: 'Ali Demir'
      }
    ],
    []
  );

  const columns = [
    { field: 'VarlikGrubu', header: 'Varlık Grubu', filterPlaceholder: 'Gruba göre ara' },
    { field: 'Varlik', header: 'Varlık', filterPlaceholder: 'Varlığa göre ara' },
    { field: 'TarihAraligi', header: 'Tarih Aralığı', filterPlaceholder: 'Tarihe göre ara' },
    { field: 'BakimTuru', header: 'Bakım Türü', filterPlaceholder: 'Türe göre ara' },
    { field: 'Durum', header: 'Durum', filterPlaceholder: 'Duruma göre ara' },
    { field: 'Sorumlu', header: 'Sorumlu', filterPlaceholder: 'Sorumluya göre ara' }
  ];

  return (
    <ReportTable
      title="Varlık bazında bakım listesi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="MaintenanceAnalyticsReport01_visibleColumns"
    />
  );
};

export default MaintenanceAnalyticsReport01;

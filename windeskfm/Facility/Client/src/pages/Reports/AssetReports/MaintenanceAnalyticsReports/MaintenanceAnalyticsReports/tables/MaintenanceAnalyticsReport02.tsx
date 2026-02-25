import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

const MaintenanceAnalyticsReport02 = () => {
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
        IslemTuru: 'Bakım',
        Aciklama: 'Rutin bakım işlemi',
        Durum: 'Tamamlandı',
        Sorumlu: 'Ahmet Yılmaz'
      },
      { 
        VarlikGrubu: 'Elektrik', 
        Varlik: 'Motor-002', 
        TarihAraligi: '2024-01-15 - 2024-01-31',
        IslemTuru: 'Arıza',
        Aciklama: 'Motor arızası giderildi',
        Durum: 'Tamamlandı',
        Sorumlu: 'Mehmet Kaya'
      },
      { 
        VarlikGrubu: 'İnşaat', 
        Varlik: 'Kaldırım-003', 
        TarihAraligi: '2024-02-01 - 2024-02-28',
        IslemTuru: 'Bakım',
        Aciklama: 'Kaldırım onarımı',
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
    { field: 'IslemTuru', header: 'İşlem Türü', filterPlaceholder: 'Türe göre ara' },
    { field: 'Aciklama', header: 'Açıklama', filterPlaceholder: 'Açıklamaya göre ara' },
    { field: 'Durum', header: 'Durum', filterPlaceholder: 'Duruma göre ara' },
    { field: 'Sorumlu', header: 'Sorumlu', filterPlaceholder: 'Sorumluya göre ara' }
  ];

  return (
    <ReportTable
      title="Varlık bakım-arıza listesi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="MaintenanceAnalyticsReport02_visibleColumns"
    />
  );
};

export default MaintenanceAnalyticsReport02;

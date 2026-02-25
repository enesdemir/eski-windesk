import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../ReportTable';

export const SpaceReport03 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Bina: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kat: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Alan: { value: null, matchMode: FilterMatchMode.CONTAINS },
    TarihAraligi: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { Bina: 'A Blok', Kat: '1. Kat', Alan: 'Ofis 101', TarihAraligi: '2024-01-01 - 2024-01-31', IsEmriNo: 'IE-001', AlarmTipi: 'Sıcaklık', Durum: 'Açık' },
      { Bina: 'A Blok', Kat: '1. Kat', Alan: 'Ofis 102', TarihAraligi: '2024-01-01 - 2024-01-31', IsEmriNo: 'IE-002', AlarmTipi: 'Nem', Durum: 'Kapalı' },
      { Bina: 'A Blok', Kat: '2. Kat', Alan: 'Toplantı Odası', TarihAraligi: '2024-02-01 - 2024-02-28', IsEmriNo: 'IE-003', AlarmTipi: 'Güvenlik', Durum: 'Açık' },
      { Bina: 'B Blok', Kat: '1. Kat', Alan: 'Depo', TarihAraligi: '2024-02-01 - 2024-02-28', IsEmriNo: 'IE-004', AlarmTipi: 'Yangın', Durum: 'Kapalı' },
      { Bina: 'B Blok', Kat: '2. Kat', Alan: 'Laboratuvar', TarihAraligi: '2024-03-01 - 2024-03-31', IsEmriNo: 'IE-005', AlarmTipi: 'Gaz', Durum: 'Açık' }
    ],
    []
  );

  const columns = [
    { field: 'Bina', header: 'Bina', filterPlaceholder: 'Bina ara' },
    { field: 'Kat', header: 'Kat', filterPlaceholder: 'Kat ara' },
    { field: 'Alan', header: 'Alan', filterPlaceholder: 'Alan ara' },
    { field: 'TarihAraligi', header: 'Tarih Aralığı', filterPlaceholder: 'Tarih aralığı ara' },
    { field: 'IsEmriNo', header: 'İş Emri No', filterPlaceholder: 'İş emri no ara' },
    { field: 'AlarmTipi', header: 'Alarm Tipi', filterPlaceholder: 'Alarm tipi ara' },
    { field: 'Durum', header: 'Durum', filterPlaceholder: 'Durum ara' }
  ];

  return (
    <ReportTable
      title="Alan - Alarm İş Emri Listesi Raporu"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      exportData={data}
      storageKey="SpaceReport03_visibleColumns"
    />
  );
};

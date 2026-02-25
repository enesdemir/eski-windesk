import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../ReportTable';

export const SpaceReport02 = () => {

  
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Bina: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kat: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Alan: { value: null, matchMode: FilterMatchMode.CONTAINS },
    VarlikGrubu: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const onFilterChange = (event: any) => {
    setFilters(event.filters);
  };

  const data = useMemo(
    () => [
      { Bina: 'A Blok', Kat: '1. Kat', Alan: 'Ofis 101', VarlikGrubu: 'Klima', VarlikAdi: 'Klima 001', VarlikKodu: 'V-001' },
      { Bina: 'A Blok', Kat: '1. Kat', Alan: 'Ofis 102', VarlikGrubu: 'Elektrik', VarlikAdi: 'Elektrik Panosu', VarlikKodu: 'V-002' },
      { Bina: 'A Blok', Kat: '2. Kat', Alan: 'Toplantı Odası', VarlikGrubu: 'Projeksiyon', VarlikAdi: 'Projeksiyon Cihazı', VarlikKodu: 'V-003' },
      { Bina: 'B Blok', Kat: '1. Kat', Alan: 'Depo', VarlikGrubu: 'Raf', VarlikAdi: 'Depo Rafı', VarlikKodu: 'V-004' },
      { Bina: 'B Blok', Kat: '2. Kat', Alan: 'Laboratuvar', VarlikGrubu: 'Test Cihazı', VarlikAdi: 'Mikroskop', VarlikKodu: 'V-005' }
    ],
    []
  );

  const columns = [
    { field: 'Bina', header: 'Bina', filterPlaceholder: 'Bina ara' },
    { field: 'Kat', header: 'Kat', filterPlaceholder: 'Kat ara' },
    { field: 'Alan', header: 'Alan', filterPlaceholder: 'Alan ara' },
    { field: 'VarlikGrubu', header: 'Varlık Grubu', filterPlaceholder: 'Varlık grubu ara' },
    { field: 'VarlikAdi', header: 'Varlık Adı', filterPlaceholder: 'Varlık adı ara' },
    { field: 'VarlikKodu', header: 'Varlık Kodu', filterPlaceholder: 'Varlık kodu ara' }
  ];

  return (
    <ReportTable
      title="Alan - Varlık Listesi Raporu"
      data={data}
      columns={columns}
      filters={filters}
      rows={10}
      loading={false}
      exportData={data}
      storageKey="SpaceReport02_visibleColumns"
    />
  );
};

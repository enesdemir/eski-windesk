import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../ReportTable';

export const MaintenanceReport08 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    VarlikGrubu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Varlik: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { VarlikGrubu: 'Isıtma', Varlik: 'Kazan' },
      { VarlikGrubu: 'Enerji', Varlik: 'Jeneratör' },
      { VarlikGrubu: 'Su Tesisatı', Varlik: 'Pompa' },
      { VarlikGrubu: 'Havalandırma', Varlik: 'Klima' },
      { VarlikGrubu: 'Ulaşım', Varlik: 'Asansör' },
      { VarlikGrubu: 'Yangın Güvenliği', Varlik: 'Yangın Alarm Sistemi' }
    ],
    []
  );

  const columns = [
    { field: 'VarlikGrubu', header: 'Varlık Grubu', filterPlaceholder: 'Gruba göre ara' },
    { field: 'Varlik', header: 'Varlık', filterPlaceholder: 'Varlığa göre ara' }
  ];

  return (
    <ReportTable
      title="Varlık Bazında Bakım Listesi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="MaintenanceReport08_visibleColumns"
    />
  );
};
export default MaintenanceReport08;
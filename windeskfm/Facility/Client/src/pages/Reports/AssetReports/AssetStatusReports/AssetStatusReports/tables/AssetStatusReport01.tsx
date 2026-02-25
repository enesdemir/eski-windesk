import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

export const AssetStatusReport01 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    VarlikGrubu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Durum: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { VarlikGrubu: 'Kazan', Durum: 'Aktif' },
      { VarlikGrubu: 'Jeneratör', Durum: 'Aktif' },
      { VarlikGrubu: 'Pompa', Durum: 'Pasif' },
      { VarlikGrubu: 'Klima', Durum: 'Bakımda' },
      { VarlikGrubu: 'Asansör', Durum: 'Arızalı' }
    ],
    []
  );

  const columns = [
    { field: 'VarlikGrubu', header: 'Varlık Grubu', filterPlaceholder: 'Varlık grubuna göre ara' },
    { field: 'Durum', header: 'Varlık Durumu', filterPlaceholder: 'Varlık durumuna göre ara' }
  ];

  return (
    <ReportTable
      title="Varlık Listesi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="AssetStatusReport01_visibleColumns"
      exportData={data}
    />
  );
};

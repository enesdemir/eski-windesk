import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

export const AssetStatusReport02 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    VarlikGrubu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Durum: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Lokasyon: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { VarlikGrubu: 'Kazan', Lokasyon: 'Bina A', Durum: 'Aktif' },
      { VarlikGrubu: 'Jeneratör', Lokasyon: 'Bina B', Durum: 'Aktif' },
      { VarlikGrubu: 'Pompa', Lokasyon: 'Bina C', Durum: 'Aktif' },
      { VarlikGrubu: 'Klima', Lokasyon: 'Bina A', Durum: 'Aktif' },
      { VarlikGrubu: 'Asansör', Lokasyon: 'Bina B', Durum: 'Aktif' }
    ],
    []
  );

  const columns = [
    { field: 'VarlikGrubu', header: 'Varlık Grubu', filterPlaceholder: 'Varlık grubuna göre ara' },
    { field: 'Durum', header: 'Varlık Durumu', filterPlaceholder: 'Varlık durumuna göre ara' },
    { field: 'Lokasyon', header: 'Lokasyon', filterPlaceholder: 'Lokasyona göre ara' }
  ];

  return (
    <ReportTable
      title="Varlık Lokasyon Dağılım Listesi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="AssetStatusReport02_visibleColumns"
      exportData={data}
    />
  );
};

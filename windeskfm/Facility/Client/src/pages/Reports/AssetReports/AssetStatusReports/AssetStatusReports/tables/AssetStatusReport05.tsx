import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

export const AssetStatusReport05 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    VarlikKodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    VarlikAdi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    ArizaTarihi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    ArizaTuru: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { VarlikKodu: 'ASN-301', VarlikAdi: 'Asansör 1', ArizaTarihi: '2024-01-10', ArizaTuru: 'Mekanik' },
      { VarlikKodu: 'KLM-302', VarlikAdi: 'Klima 2', ArizaTarihi: '2024-01-12', ArizaTuru: 'Elektrik' },
      { VarlikKodu: 'PMP-303', VarlikAdi: 'Pompa 4', ArizaTarihi: '2024-01-14', ArizaTuru: 'Hidrolik' }
    ],
    []
  );

  const columns = [
    { field: 'VarlikKodu', header: 'Varlık Kodu', filterPlaceholder: 'Koda göre ara' },
    { field: 'VarlikAdi', header: 'Varlık Adı', filterPlaceholder: 'Ada göre ara' },
    { field: 'ArizaTarihi', header: 'Arıza Tarihi', filterPlaceholder: 'Tarihe göre ara' },
    { field: 'ArizaTuru', header: 'Arıza Türü', filterPlaceholder: 'Türe göre ara' }
  ];

  return (
    <ReportTable
      title="Arızalı Varlık Listesi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="AssetStatusReport05_visibleColumns"
    />
  );
};

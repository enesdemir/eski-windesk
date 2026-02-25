import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

export const AssetStatusReport09 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    VarlikKodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    VarlikAdi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    KullanimOrani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kapasite: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { VarlikKodu: 'KZN-701', VarlikAdi: 'Kazan 1', KullanimOrani: '85%', Kapasite: '1000 kW' },
      { VarlikKodu: 'JEN-702', VarlikAdi: 'Jeneratör 1', KullanimOrani: '60%', Kapasite: '500 kW' },
      { VarlikKodu: 'PMP-703', VarlikAdi: 'Pompa 1', KullanimOrani: '92%', Kapasite: '100 m³/h' },
      { VarlikKodu: 'KLM-704', VarlikAdi: 'Klima 1', KullanimOrani: '78%', Kapasite: '50 TR' },
      { VarlikKodu: 'ASN-705', VarlikAdi: 'Asansör 1', KullanimOrani: '95%', Kapasite: '8 kişi' }
    ],
    []
  );

  const columns = [
    { field: 'VarlikKodu', header: 'Varlık Kodu', filterPlaceholder: 'Koda göre ara' },
    { field: 'VarlikAdi', header: 'Varlık Adı', filterPlaceholder: 'Ada göre ara' },
    { field: 'KullanimOrani', header: 'Kullanım Oranı', filterPlaceholder: 'Orana göre ara' },
    { field: 'Kapasite', header: 'Kapasite', filterPlaceholder: 'Kapasiteye göre ara' }
  ];

  return (
    <ReportTable
      title="Varlık Kullanım Oranları"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="AssetStatusReport09_visibleColumns"
    />
  );
};

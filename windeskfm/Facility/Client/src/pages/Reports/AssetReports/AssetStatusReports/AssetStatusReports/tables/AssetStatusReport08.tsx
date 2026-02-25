import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

export const AssetStatusReport08 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    VarlikKodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    VarlikAdi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    PerformansSkoru: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Verimlilik: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { VarlikKodu: 'KZN-601', VarlikAdi: 'Kazan 1', PerformansSkoru: '95%', Verimlilik: 'Yüksek' },
      { VarlikKodu: 'JEN-602', VarlikAdi: 'Jeneratör 1', PerformansSkoru: '88%', Verimlilik: 'Orta' },
      { VarlikKodu: 'PMP-603', VarlikAdi: 'Pompa 1', PerformansSkoru: '92%', Verimlilik: 'Yüksek' },
      { VarlikKodu: 'KLM-604', VarlikAdi: 'Klima 1', PerformansSkoru: '76%', Verimlilik: 'Düşük' },
      { VarlikKodu: 'ASN-605', VarlikAdi: 'Asansör 1', PerformansSkoru: '98%', Verimlilik: 'Yüksek' }
    ],
    []
  );

  const columns = [
    { field: 'VarlikKodu', header: 'Varlık Kodu', filterPlaceholder: 'Koda göre ara' },
    { field: 'VarlikAdi', header: 'Varlık Adı', filterPlaceholder: 'Ada göre ara' },
    { field: 'PerformansSkoru', header: 'Performans Skoru', filterPlaceholder: 'Skora göre ara' },
    { field: 'Verimlilik', header: 'Verimlilik', filterPlaceholder: 'Verimliliğe göre ara' }
  ];

  return (
    <ReportTable
      title="Varlık Performans Analizi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="AssetStatusReport08_visibleColumns"
    />
  );
};

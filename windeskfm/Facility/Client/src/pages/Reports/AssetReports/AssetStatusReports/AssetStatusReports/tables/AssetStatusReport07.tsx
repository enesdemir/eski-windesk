import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

export const AssetStatusReport07 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    VarlikKodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    VarlikAdi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    YasamDongusu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    KalanOmur: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { VarlikKodu: 'KZN-501', VarlikAdi: 'Kazan 1', YasamDongusu: 'Olgunluk', KalanOmur: '5 yıl' },
      { VarlikKodu: 'JEN-502', VarlikAdi: 'Jeneratör 1', YasamDongusu: 'Büyüme', KalanOmur: '8 yıl' },
      { VarlikKodu: 'PMP-503', VarlikAdi: 'Pompa 1', YasamDongusu: 'Düşüş', KalanOmur: '2 yıl' },
      { VarlikKodu: 'KLM-504', VarlikAdi: 'Klima 1', YasamDongusu: 'Olgunluk', KalanOmur: '3 yıl' },
      { VarlikKodu: 'ASN-505', VarlikAdi: 'Asansör 1', YasamDongusu: 'Büyüme', KalanOmur: '10 yıl' }
    ],
    []
  );

  const columns = [
    { field: 'VarlikKodu', header: 'Varlık Kodu', filterPlaceholder: 'Koda göre ara' },
    { field: 'VarlikAdi', header: 'Varlık Adı', filterPlaceholder: 'Ada göre ara' },
    { field: 'YasamDongusu', header: 'Yaşam Döngüsü', filterPlaceholder: 'Döngüye göre ara' },
    { field: 'KalanOmur', header: 'Kalan Ömür', filterPlaceholder: 'Ömre göre ara' }
  ];

  return (
    <ReportTable
      title="Varlık Yaşam Döngüsü Raporu"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="AssetStatusReport07_visibleColumns"
    />
  );
};

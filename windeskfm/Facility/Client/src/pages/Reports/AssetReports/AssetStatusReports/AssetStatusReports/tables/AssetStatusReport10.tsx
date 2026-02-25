import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

export const AssetStatusReport10 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    VarlikKodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    VarlikAdi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    ToplamMaliyet: { value: null, matchMode: FilterMatchMode.CONTAINS },
    BakimMaliyeti: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { VarlikKodu: 'KZN-801', VarlikAdi: 'Kazan 1', ToplamMaliyet: '150,000 TL', BakimMaliyeti: '15,000 TL' },
      { VarlikKodu: 'JEN-802', VarlikAdi: 'Jeneratör 1', ToplamMaliyet: '200,000 TL', BakimMaliyeti: '20,000 TL' },
      { VarlikKodu: 'PMP-803', VarlikAdi: 'Pompa 1', ToplamMaliyet: '50,000 TL', BakimMaliyeti: '5,000 TL' },
      { VarlikKodu: 'KLM-804', VarlikAdi: 'Klima 1', ToplamMaliyet: '80,000 TL', BakimMaliyeti: '8,000 TL' },
      { VarlikKodu: 'ASN-805', VarlikAdi: 'Asansör 1', ToplamMaliyet: '300,000 TL', BakimMaliyeti: '30,000 TL' }
    ],
    []
  );

  const columns = [
    { field: 'VarlikKodu', header: 'Varlık Kodu', filterPlaceholder: 'Koda göre ara' },
    { field: 'VarlikAdi', header: 'Varlık Adı', filterPlaceholder: 'Ada göre ara' },
    { field: 'ToplamMaliyet', header: 'Toplam Maliyet', filterPlaceholder: 'Maliyete göre ara' },
    { field: 'BakimMaliyeti', header: 'Bakım Maliyeti', filterPlaceholder: 'Maliyete göre ara' }
  ];

  return (
    <ReportTable
      title="Varlık Maliyet Analizi"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="AssetStatusReport10_visibleColumns"
    />
  );
};

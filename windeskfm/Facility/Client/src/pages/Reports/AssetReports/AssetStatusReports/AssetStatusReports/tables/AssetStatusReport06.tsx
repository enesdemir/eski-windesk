import React, { useState, useMemo } from 'react';
import { FilterMatchMode } from 'primereact/api';
import type { DataTableFilterMeta } from 'primereact/datatable';
import ReportTable from '../../../../ReportTable';

export const AssetStatusReport06 = () => {
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    VarlikKodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    VarlikAdi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    KritiklikSeviyesi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Durum: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const data = useMemo(
    () => [
      { VarlikKodu: 'KZN-401', VarlikAdi: 'Ana Kazan', KritiklikSeviyesi: 'Yüksek', Durum: 'Aktif' },
      { VarlikKodu: 'JEN-402', VarlikAdi: 'Ana Jeneratör', KritiklikSeviyesi: 'Yüksek', Durum: 'Aktif' },
      { VarlikKodu: 'ASN-403', VarlikAdi: 'Asansör 1', KritiklikSeviyesi: 'Orta', Durum: 'Arızalı' },
      { VarlikKodu: 'KLM-404', VarlikAdi: 'Merkezi Klima', KritiklikSeviyesi: 'Orta', Durum: 'Aktif' },
      { VarlikKodu: 'PMP-405', VarlikAdi: 'Su Pompası', KritiklikSeviyesi: 'Düşük', Durum: 'Aktif' }
    ],
    []
  );

  const columns = [
    { field: 'VarlikKodu', header: 'Varlık Kodu', filterPlaceholder: 'Koda göre ara' },
    { field: 'VarlikAdi', header: 'Varlık Adı', filterPlaceholder: 'Ada göre ara' },
    { field: 'KritiklikSeviyesi', header: 'Kritiklik Seviyesi', filterPlaceholder: 'Seviyeye göre ara' },
    { field: 'Durum', header: 'Durum', filterPlaceholder: 'Duruma göre ara' }
  ];

  return (
    <ReportTable
      title="Kritik Varlık Durumu"
      data={data}
      columns={columns}
      filters={filters}
      rows={5}
      storageKey="AssetStatusReport06_visibleColumns"
    />
  );
};

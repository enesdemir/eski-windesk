import React from 'react';
import TabSystemComponent from '../../../../components/TabSystem/TabSystemComponent';

// Import report components
import { WarehouseReport01, WarehouseReport02, WarehouseReport03 } from './tables';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const WarehouseReportsPage = () => {
  // Sample data for warehouse reports
  const warehouseReports: Report[] = [
    {
      id: 1,
      name: 'Malzeme Giriş Raporu',
      code: 'DWH.01',
      description: 'Warehouse Material Entry Report with Depo, Malzeme, Tarih Aralığı filters'
    },
    {
      id: 2, 
      name: 'Malzeme Çıkış Raporu',
      code: 'DWH.02',
      description: 'Warehouse Material Exit Report with Depo, Malzeme, Tarih Aralığı filters'
    },
    {
      id: 3,
      name: 'Depo Malzeme Listesi',
      code: 'DWH.03',
      description: 'Warehouse Material List with Depo, Malzeme filters'
    }
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: WarehouseReport01 },
    { id: 2, component: WarehouseReport02 },
    { id: 3, component: WarehouseReport03 }
  ];

  return (
    <TabSystemComponent
      title="Warehouse Reports"
      reports={warehouseReports}
      reportComponents={reportComponents}
    />
  );
};

export default WarehouseReportsPage;

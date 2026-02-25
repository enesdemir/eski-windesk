import React from 'react';
import TabSystemComponent from '../../../../../components/TabSystem/TabSystemComponent';

// Import report components
import MaintenanceAnalyticsReport01 from './reports/MaintenanceAnalyticsReport01';
import MaintenanceAnalyticsReport02 from './reports/MaintenanceAnalyticsReport02';
import MaintenanceAnalyticsReport03 from './reports/MaintenanceAnalyticsReport03';
import MaintenanceAnalyticsReport04 from './reports/MaintenanceAnalyticsReport04';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const MaintenanceAnalyticsReportsPage = () => {
  // Sample data for maintenance analytics reports
  const maintenanceAnalyticsReports: Report[] = [
    {
      id: 1,
      name: 'Varlık bazında bakım listesi',
      code: 'ASSET.02.01',
      description: 'Varlık bazında bakım listesi raporu - Varlık Grubu, Varlık, Tarih Aralığı filtreleri ile'
    },
    {
      id: 2, 
      name: 'Varlık bakım-arıza listesi',
      code: 'ASSET.02.02',
      description: 'Varlık bakım-arıza listesi raporu - Varlık Grubu, Varlık, Tarih Aralığı filtreleri ile'
    },
    {      
      id: 3,
      name: 'Varlık Malzeme Kullanım Raporu',
      code: 'ASSET.02.03',
      description: 'Varlık Malzeme Kullanım Raporu - Varlık Grubu, Varlık, Tarih Aralığı filtreleri ile'
    },
    {      
      id: 4,
      name: 'Varlık Bakım İşGücü Raporu',
      code: 'ASSET.02.04',
      description: 'Varlık Bakım İşGücü Raporu - Varlık Grubu, Varlık, Tarih Aralığı filtreleri ile'
    }
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: MaintenanceAnalyticsReport01 },
    { id: 2, component: MaintenanceAnalyticsReport02 },
    { id: 3, component: MaintenanceAnalyticsReport03 },
    { id: 4, component: MaintenanceAnalyticsReport04 }
  ];

  return (
    <TabSystemComponent
      title="Maintenance Analytics Reports"
      reports={maintenanceAnalyticsReports}
      reportComponents={reportComponents}
    />
  );
};

export default MaintenanceAnalyticsReportsPage;

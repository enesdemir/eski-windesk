import React from 'react';
import TabSystemComponent from '../../../../components/TabSystem/TabSystemComponent';

// Import report components
import MaintenanceReport01 from './reports/MaintenanceReport01';
import MaintenanceReport02 from './reports/MaintenanceReport02';
import MaintenanceReport03 from './reports/MaintenanceReport03';
import MaintenanceReport04 from './reports/MaintenanceReport04';
import MaintenanceReport05 from './reports/MaintenanceReport05';
import MaintenanceReport06 from './reports/MaintenanceReport06';
import MaintenanceReport07 from './reports/MaintenanceReport07';
import MaintenanceReport08 from './reports/MaintenanceReport08';
import MaintenanceReport09 from './reports/MaintenanceReport09';
import MaintenanceReport10 from './reports/MaintenanceReport10';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const MaintenanceReportsPage = () => {
  // Sample data for maintenance reports
  const maintenanceReports: Report[] = [
    {
      id: 1,
      name: 'Yıllık  Bakım Takvimi',
      code: 'M0.01',
      description: 'Maintenance Report description for Yıllık  Bakım Takvimi'
    },
    {
      id: 2, 
      name: 'Planlı Bakım Listesi',
      code: 'M0.02',
      description: 'Maintenance Report description for Planlı Bakım Listesi'
    },
    {      id: 3,
      name: 'Planlı Bakım Detay  Listesi',
      code: 'M0.03',
      description: 'Maintenance Report description for Planlı Bakım Detay  Listesi'
    },
    {      id: 4,
      name: 'Gerçekleşen Bakımlar Özeti',
      code: 'M0.04',
      description: 'Maintenance Report description for Gerçekleşen Bakımlar Özeti'
    },
    {
      id: 5,
      name: 'Gerçekleşen Bakımlar Listesi',
      code: 'M0.05',
      description: 'Maintenance Report description for Gerçekleşen Bakımlar Listesi'
    },
    {
      id: 6,
      name: 'Zamanında Tamamlanmayan Bakım Listesi',
      code: 'M0.06',
      description: 'Maintenance Report description for Zamanında Tamamlanmayan Bakım Listesi'
    },
    {
      id: 7,
      name: 'İptal Edilen Bakım Listesi',
      code: 'M0.07',
      description: 'Maintenance Report description for İptal Edilen Bakım Listesi'
    },
    {
      id: 8,
      name: 'Varlık Bazında Bakım Listesi',
      code: 'M0.08',
      description: 'Maintenance Report description for Varlık Bazında Bakım Listesi'
    },
    {      id: 9,
      name: 'Personel Bazında Bakım Listesi',
      code: 'M0.09',
      description: 'Maintenance Report description for Personel Bazında Bakım Listesi'
    },
    {      id: 10,
      name: 'Bakım Malzeme Kullanım Raporu',
      code: 'M0.10',
      description: 'Maintenance Report description for Bakım Malzeme Kullanım Raporu'
    },
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: MaintenanceReport01 },
    { id: 2, component: MaintenanceReport02 },
    { id: 3, component: MaintenanceReport03 },
    { id: 4, component: MaintenanceReport04 },
    { id: 5, component: MaintenanceReport05 },
    { id: 6, component: MaintenanceReport06 },
    { id: 7, component: MaintenanceReport07 },
    { id: 8, component: MaintenanceReport08 },
    { id: 9, component: MaintenanceReport09 },
    { id: 10, component: MaintenanceReport10 }
  ];

  return (
    <TabSystemComponent
      title="Maintenance Reports"
      reports={maintenanceReports}
      reportComponents={reportComponents}
    />
  );
};

export default MaintenanceReportsPage;

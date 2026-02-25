import React from 'react';
import TabSystemComponent from '../../../../../components/TabSystem/TabSystemComponent';

// Import report components
import AssetStatusReport01 from './reports/AssetStatusReport01';
import AssetStatusReport02 from './reports/AssetStatusReport02';
import AssetStatusReport03 from './reports/AssetStatusReport03';
import AssetStatusReport04 from './reports/AssetStatusReport04';
import AssetStatusReport05 from './reports/AssetStatusReport05';
import AssetStatusReport06 from './reports/AssetStatusReport06';
import AssetStatusReport07 from './reports/AssetStatusReport07';
import AssetStatusReport08 from './reports/AssetStatusReport08';
import AssetStatusReport09 from './reports/AssetStatusReport09';
import AssetStatusReport10 from './reports/AssetStatusReport10';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const AssetStatusReportsPage = () => {
  // Sample data for asset status reports
  const assetStatusReports: Report[] = [
    {
      id: 1,
      name: 'Varlık Listesi',
      code: 'ASSET.01.0.1',
      description: 'Asset Status Report description for Varlık Listesi'
    },
    {
      id: 2, 
      name: 'Varlık Lokasyon Dağılım Listesi',
      code: 'ASSET.01.0.2',
      description: 'Asset Status Report description for Aktif Varlık Listesi'
    },
    {      
      id: 3,
      name: 'Varlık Grubu Bazında Varlık Listesi',
      code: 'ASSET.01.0.3',
      description: 'Asset Status Report description for Pasif Varlık Listesi'
    },
    {      
      id: 4,
      name: 'Varlık Durumu Raporu',
      code: 'ASSET.01.0.4',
      description: 'Asset Status Report description for Bakımda Olan Varlıklar'
    },
    {
      id: 5,
      name: 'Varlık Barkod Listesi',
      code: 'ASSET.01.0.5',
      description: 'Asset Status Report description for Arızalı Varlık Listesi'
    },
    {
      id: 6,
      name: 'Varlık Bazında Arıza Nedeni',
      code: 'ASSET.01.0.6',
      description: 'Asset Status Report description for Kritik Varlık Durumu'
    },
    {
      id: 7,
      name: 'Varlıklarda En Çok Tekrarlayan Arıza Nedenleri',
      code: 'ASSET.01.0.7',
      description: 'Asset Status Report description for Varlık Yaşam Döngüsü Raporu'
    },
    {
      id: 8,
      name: 'Varlık Bazında Aylık MTBF',
      code: 'ASSET.01.0.8',
      description: 'Asset Status Report description for Varlık Performans Analizi'
    },
    {      
      id: 9,
      name: 'Varlık - Alarm İş Emri Raporu',
      code: 'ASSET.01.0.9',
      description: 'Asset Status Report description for Varlık - Alarm İş Emri Raporu'
    },
   
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: AssetStatusReport01 },
    { id: 2, component: AssetStatusReport02 },
    { id: 3, component: AssetStatusReport03 },
    { id: 4, component: AssetStatusReport04 },
    { id: 5, component: AssetStatusReport05 },
    { id: 6, component: AssetStatusReport06 },
    { id: 7, component: AssetStatusReport07 },
    { id: 8, component: AssetStatusReport08 },
    { id: 9, component: AssetStatusReport09 },
    { id: 10, component: AssetStatusReport10 }
  ];

  return (
    <TabSystemComponent
      title="Asset Status Reports"
      reports={assetStatusReports}
      reportComponents={reportComponents}
    />
  );
};

export default AssetStatusReportsPage;

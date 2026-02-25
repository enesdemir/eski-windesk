import React from 'react';
import TabSystemComponent from '../../../../../components/TabSystem/TabSystemComponent';

// Import report components
import SpacePartsReport01 from './tables/SpacePartsReport01';
import SpacePartsReport02 from './tables/SpacePartsReport02';
import SpacePartsReport03 from './tables/SpacePartsReport03';

interface Report {
  id: number;
  name: string;
  code: string;
  description?: string;
}

const SpacePartsAnalyticsPage = () => {
  // Sample data for space parts analytics reports
  const spacePartsReports: Report[] = [
    {
      id: 1,
      name: 'Malzeme Talepleri',
      code: 'SPARE.01',
      description: 'Malzeme Talepleri raporu - Depo, Malzeme, Tarih Aralığı filtreleri ile'
    },
    {
      id: 2, 
      name: 'Malzeme Listesi',
      code: 'SPARE.02',
      description: 'Malzeme Listesi raporu - Malzeme Tanımı filtreleri ile'
    },
    {
      id: 3,
      name: 'Malzeme Kullanım Raporu',
      code: 'SPARE.03',
      description: 'Malzeme Kullanım Raporu - Malzeme Tanımı, Tarih Aralığı filtreleri ile'
    }
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: SpacePartsReport01 },
    { id: 2, component: SpacePartsReport02 },
    { id: 3, component: SpacePartsReport03 }
  ];

  return (
    <TabSystemComponent
      title="Space Parts Analytics Reports"
      reports={spacePartsReports}
      reportComponents={reportComponents}
    />
  );
};

export default SpacePartsAnalyticsPage;

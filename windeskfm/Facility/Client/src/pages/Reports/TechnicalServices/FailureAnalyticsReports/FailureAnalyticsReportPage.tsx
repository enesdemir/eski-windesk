import React from 'react';
import TabSystemComponent from '../../../../components/TabSystem/TabSystemComponent';

// Import report components
import FaultReports01 from './tables/FaultReports01';
interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const FailureAnalyticsReportPage = () => {
  // Sample data for failure analytics reports
  const failureReports: Report[] = [
    {
      id: 1,
      name: 'Arıza Listesi',
      code: 'FAULT.01',
      description: 'Failure Analytics Report description for Arıza Listesi'
    },
    {
      id: 2, 
      name: 'Kök Neden Bazında Arıza Özeti',
      code: 'FAULT.02',
      description: 'Failure Analytics Report description for Kök Neden Bazında Arıza Özeti'
    },
    {      id: 3,
      name: 'Varlık Bazında Arıza Özeti',
      code: 'FAULT.03',
      description: 'Failure Analytics Report description for Varlık Bazında Arıza Özeti'
    },
    {      id: 4,
      name: 'Tekrarlayan Arıza Listesi',
      code: 'FAULT.04',
      description: 'Failure Analytics Report description for Tekrarlayan Arıza Listesi'
    },
    {
      id: 5,
      name: 'Varlık Bazında Arıza Listesi',
      code: 'FAULT.05',
      description: 'Failure Analytics Report description for Varlık Bazında Arıza Listesi'
    },
    {
      id: 6,
      name: 'Lokasyon Bazında Arıza Listesi',
      code: 'FAULT.06',
      description: 'Failure Analytics Report description for Lokasyon Bazında Arıza Listesi'
    },
    {
      id: 7,
      name: 'Arıza Giderme Süreleri Analizi',
      code: 'FAULT.07',
      description: 'Failure Analytics Report description for Arıza Giderme Süreleri Analizi'
    },
    {
      id: 8,
      name: 'Arıza - Malzeme Kullanım Raporu',
      code: 'FAULT.08',
      description: 'Failure Analytics Report description for Arıza - Malzeme Kullanım Raporu'
    },
    
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: FaultReports01 },

  ];

  return (
    <TabSystemComponent
      title="Failure Analytics Reports"
      reports={failureReports}
      reportComponents={reportComponents}
    />
  );
};

export default FailureAnalyticsReportPage;

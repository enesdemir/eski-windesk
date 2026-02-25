import React from 'react';
import TabSystemComponent from '../../../../components/TabSystem/TabSystemComponent';

// Import report components
import {Support01} from './tables/Support01';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const SupportRequestReports = () => {
  // Sample data for support request reports
  const supportReports: Report[] = [
    {
      id: 1,
      name: 'Planlı Destek Takvimi',
      code: 'SUPPORT.01',
      description: 'Planlı Destek Takvimi'
    },
    {
      id: 2,
      name: 'Planlı Destek Listesi',
      code: 'SUPPORT.02',
      description: 'Planlı Destek Listesi'
    },
    {
      id: 3,
      name: 'Gerçekleşen Planlı Destek Özeti',
      code: 'SUPPORT.03',
      description: 'Gerçekleşen Planlı Destek Özeti'
    },
    {
      id: 4,
      name: 'Gerçekleşen Planlı Destek Listesi',
      code: 'SUPPORT.04',
      description: 'Gerçekleşen Planlı Destek Listesi'
    },
    {
      id: 5,
      name: 'Zamanında Tamamlanmayan Planlı Destek Listesi',
      code: 'SUPPORT.05',
      description: 'Zamanında Tamamlanmayan Planlı Destek Listesi'
    },
    {
      id: 6,
      name: 'İptal Edilen Planlı Destek Listesi',
      code: 'SUPPORT.06',
      description: 'İptal Edilen Planlı Destek Listesi'
    },
    {
      id: 7,
      name: 'Lokasyon Bazında Planlı Destek Listesi',
      code: 'SUPPORT.07',
      description: 'Lokasyon Bazında Planlı Destek Listesi'
    },
    {
      id: 8,
      name: 'Personel Bazında Planlı Destek Listesi',
      code: 'SUPPORT.08',
      description: 'Personel Bazında Planlı Destek Listesi'
    },
    {
      id: 9,
      name: 'Planlı Destek Malzeme Kullanım Raporu',
      code: 'SUPPORT.09',
      description: 'Planlı Destek Malzeme Kullanım Raporu'
    },
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: Support01 },
    // Add other report components here when ready
  ];

  return (
    <TabSystemComponent
      title="Support Request Reports"
      reports={supportReports}
      reportComponents={reportComponents}
    />
  );
};

export default SupportRequestReports;

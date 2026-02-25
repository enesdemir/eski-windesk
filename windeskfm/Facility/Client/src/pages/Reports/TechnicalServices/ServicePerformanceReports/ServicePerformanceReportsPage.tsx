import React from 'react';
import TabSystemComponent from '../../../../components/TabSystem/TabSystemComponent';
import { IssueTech01 } from './tables/IssueTech01';

// Import report components

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const ServicePerformanceReportsPage = () => {
  // Sample data for service performance reports
  const serviceReports: Report[] = [
    {
      id: 1,
      name: 'İş Talep Durum Raporu',
      code: 'ISSUE.TECH.01',
      description: 'Açılma Tarihi, Talep Sınıfı, Lokasyon, Talep Durumu'
    },
    {
      id: 2,
      name: 'Talep Kapatma Raporu',
      code: 'ISSUE.TECH.02',
      description: 'Kapatma Tarihi, Talep Sınıfı, Lokasyon, Kök Neden, Kapanma Zamanı'
    },
    {
      id: 3,
      name: 'Talep SLA Raporu',
      code: 'ISSUE.TECH.03',
      description: 'Talep Sınıfı, Tarih Aralığı, Lokasyon, Sorumlu'
    },
    {
      id: 4,
      name: 'Teknik Servis Faaliyet Raporu',
      code: 'ISSUE.TECH.04',
      description: 'Açılma Tarihi, Talep Sınıfı, Lokasyon, Talep Durumu'
    },
    {
      id: 5,
      name: 'İş Emri Durum Raporu',
      code: 'ISSUE.TECH.05',
      description: 'Açılma Tarihi, İş Emri Kategorisi, Lokasyon, Durumu, Varlık'
    },
    {
      id: 6,
      name: 'İş Emri Kapatma Raporu',
      code: 'ISSUE.TECH.06',
      description: 'Kapanma Tarihi, İş Emri Kategorisi, Lokasyon, Varlık'
    },
    {
      id: 7,
      name: 'İş Emri Süreleri Raporu',
      code: 'ISSUE.TECH.07',
      description: 'Açılma Tarihi, İş Emri Kategorisi, Lokasyon, Durumu, Varlık'
    },
    {
      id: 8,
      name: 'İş Emri Kapatma Günleri Oranı',
      code: 'ISSUE.TECH.08',
      description: 'İş Emri Kategorisi, Yıl, Ay'
    },
    {
      id: 9,
      name: 'Varlık Bazında Aylık İş Emri Listesi',
      code: 'ISSUE.TECH.09',
      description: 'Varlık Grubu, Varlık, Yıl, Ay'
    },
    {
      id: 10,
      name: 'Kullanıcı Bazında Aylık İş Emri Listesi',
      code: 'ISSUE.TECH.10',
      description: 'Kullanıcı, Yıl, Ay'
    },
    {
      id: 11,
      name: 'Sorumlu Bazında Aylık İş Emri Raporu',
      code: 'ISSUE.TECH.11',
      description: 'Sorumlu, Yıl, Ay'
    },
    {
      id: 12,
      name: 'Aylık Harcanan İşgücü (Efor) Raporu',
      code: 'ISSUE.TECH.12',
      description: 'İş Emri Kategorisi, Varlık Grubu, Varlık, Efor Sahibi, Yıl, Ay'
    },
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: IssueTech01 },
    // Add other report components here when ready
  ];

  return (
    <TabSystemComponent
      title="Service Performance Reports"
      reports={serviceReports}
      reportComponents={reportComponents}
    />
  );
};

export default ServicePerformanceReportsPage;

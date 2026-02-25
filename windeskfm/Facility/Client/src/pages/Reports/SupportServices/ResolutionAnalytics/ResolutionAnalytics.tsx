import React from 'react';
import TabSystemComponent from '../../../../components/TabSystem/TabSystemComponent';

// Import report components
import {Ast01} from './tables/ast01';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const ResolutionAnalytics = () => {
  // Sample data for resolution analytics reports
  const resolutionReports: Report[] = [
    {
      id: 1,
      name: 'Ek Hizmet Listesi',
      code: 'AST.01',
      description: 'Ek Hizmet Listesi'
    },
    {
      id: 2,
      name: 'Konu Bazında Ek Hizmet Özeti',
      code: 'AST.02',
      description: 'Konu Bazında Ek Hizmet Özeti'
    },
    {
      id: 3,
      name: 'En çok gelen Ek Hizmet Konuları',
      code: 'AST.03',
      description: 'En çok gelen Ek Hizmet Konuları'
    },
    {
      id: 4,
      name: 'Ek Hizmet Karşılama Süreleri',
      code: 'AST.04',
      description: 'Ek Hizmet Karşılama Süreleri'
    },
    {
      id: 5,
      name: 'Ek Hizmet Malzeme Kullanım Raporu',
      code: 'AST.05',
      description: 'Ek Hizmet Malzeme Kullanım Raporu'
    },
    {
      id: 6,
      name: 'Lokasyon Bazında Ek Hizmet Özeti',
      code: 'AST.06',
      description: 'Lokasyon Bazında Ek Hizmet Özeti'
    },
    {
      id: 7,
      name: 'Kullanıcı Bazında Aylık İş Emri Listesi',
      code: 'AST.07',
      description: 'Kullanıcı Bazında Aylık İş Emri Listesi'
    },
    {
      id: 8,
      name: 'Sorumlu Bazında Aylık İş Emri Raporu',
      code: 'AST.08',
      description: 'Sorumlu Bazında Aylık İş Emri Raporu'
    },
    {
      id: 9,
      name: 'Aylık Harcanan İşgücü (Efor) Raporu',
      code: 'AST.09',
      description: 'Aylık Harcanan İşgücü (Efor) Raporu'
    },
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: Ast01 },
    // Add other report components here when ready
  ];

  return (
    <TabSystemComponent
      title="Resolution Analytics Reports"
      reports={resolutionReports}
      reportComponents={reportComponents}
    />
  );
};

export default ResolutionAnalytics;

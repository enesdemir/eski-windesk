import React from 'react';
import TabSystemComponent from '../../../../components/TabSystem/TabSystemComponent';

// Import report components
import {IssueSup01}   from './tables/IssueSup01';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const CustomerSatisfaction = () => {
  // Sample data for customer satisfaction reports
  const customerReports: Report[] = [
    {
      id: 1,
      name: 'İş Talep Durum Raporu',
      code: 'ISSUE.SUP.01',
      description: 'İş Talep Durum Raporu'
    },
    {
      id: 2,
      name: 'Talep Kapatma Raporu',
      code: 'ISSUE.SUP.02',
      description: 'Talep Kapatma Raporu'
    },
    {
      id: 3,
      name: 'Talep SLA Raporu',
      code: 'ISSUE.SUP.03',
      description: 'Talep SLA Raporu'
    },
    {
      id: 4,
      name: 'Destek Yardım Masası Faaliyet Raporu',
      code: 'ISSUE.SUP.04',
      description: 'Destek Yardım Masası Faaliyet Raporu'
    },
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: IssueSup01 },
    // Add other report components here when ready
  ];

  return (
    <TabSystemComponent
      title="Customer Satisfaction Reports"
      reports={customerReports}
      reportComponents={reportComponents}
    />
  );
};

export default CustomerSatisfaction;

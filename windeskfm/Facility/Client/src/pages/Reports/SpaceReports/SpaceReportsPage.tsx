import React from 'react';
import TabSystemComponent from '../../../components/TabSystem/TabSystemComponent';
import { t } from 'i18next';

// Import report components
import SpaceReport01 from './reports/SpaceReport01';
import SpaceReport02 from './reports/SpaceReport02';
import SpaceReport03 from './reports/SpaceReport03';
import SpaceReport04 from './reports/SpaceReport04';
import SpaceReport05 from './reports/SpaceReport05';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

const SpaceReportsPage = () => {
  
  const spaceReports: Report[] = [
    {
      id: 1,
      name: t("Space List"),
      code: 'SPACE.01',
      description: t("List of all spaces and their phone numbers")
    },
    // {
    //   id: 2,
    //   name: t("Area - Asset List Report"),
    //   code: 'SPACE.02',
    //   description: t("Space Report description for Area - Asset List Report")
    // },
    // {      
    //   id: 3,
    //   name: t("Area - Alarm Work Order List Report"),
    //   code: 'SPACE.03',
    //   description: t("Space Report description for Area - Alarm Work Order List Report")
    // },
    {      
      id: 4,
      name: t("Location Label Report"),
      code: 'SPACE.04',
      description: t("List of all spaces with their codes and QR labels")
    },
    // {
    //   id: 5,
    //   name: t("Location Equipment Label Report"),
    //   code: 'SPACE.05',
    //   description: t("Space Report description for Location Equipment Label Report")
    // }
  ];

  // Report components mapping
  const reportComponents = [
    { id: 1, component: SpaceReport01 },
    { id: 2, component: SpaceReport02 },
    { id: 3, component: SpaceReport03 },
    { id: 4, component: SpaceReport04 },
    { id: 5, component: SpaceReport05 }
  ];

  return (
    <TabSystemComponent
      title={t("Space Reports")}
      reports={spaceReports}
      reportComponents={reportComponents}
    />
  );
};

export default SpaceReportsPage;

import React from 'react'
import { HelpDeskTaskTreePage } from '../HelpDeskTaskTree/HelpDeskTaskTreePage'
import { HelpDeskModuleType } from '@/Enums/Workorder/workorder.enum'

const SupportHelpDeskDashboardPage = () => {
  return (
      <HelpDeskTaskTreePage helpDeskType={HelpDeskModuleType.Support} />
  )
}

export default SupportHelpDeskDashboardPage;

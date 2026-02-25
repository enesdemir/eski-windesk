import { HelpDeskTaskTreePage } from '../HelpDeskTaskTree/HelpDeskTaskTreePage'
import { HelpDeskModuleType } from '@/Enums/Workorder/workorder.enum'

const TechnichHelpDeskDashboardPage = () => {
  return (
      <HelpDeskTaskTreePage helpDeskType={HelpDeskModuleType.Technic} />
  )
}

export default TechnichHelpDeskDashboardPage;

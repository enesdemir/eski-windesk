import { TaskType } from '@/Enums/Workorder/workorder.enum'
import { SourceModule } from '@/Enums/Common/common.enum'
import WorkOrderSearchHasuraPage from '../WorkOrderSearchHasura/WorkOrderSearchHasuraPage'

const TechnicalHelpDeskSearchPage = () => {
  return (
    <WorkOrderSearchHasuraPage sourceModule={SourceModule.TechnicalHelpDesk} taskType={TaskType.Issue} />
  )
}

export default TechnicalHelpDeskSearchPage;
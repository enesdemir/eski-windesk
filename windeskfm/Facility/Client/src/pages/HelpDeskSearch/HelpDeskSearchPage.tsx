import { TaskType } from '@/Enums/Workorder/workorder.enum'
import { SourceModule } from '@/Enums/Common/common.enum'
import WorkOrderSearchHasuraPage from '../WorkOrderSearchHasura/WorkOrderSearchHasuraPage'

const HelpDeskSearchPage = () => {
  return (
    <WorkOrderSearchHasuraPage sourceModule={SourceModule.HelpDesk} taskType={TaskType.Issue} />
  )
}

export default HelpDeskSearchPage;
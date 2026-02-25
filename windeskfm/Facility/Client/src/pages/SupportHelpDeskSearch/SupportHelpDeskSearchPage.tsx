import { TaskType } from '@/Enums/Workorder/workorder.enum'
import { SourceModule } from '@/Enums/Common/common.enum'
import WorkOrderSearchHasuraPage from '../WorkOrderSearchHasura/WorkOrderSearchHasuraPage'

const SupportHelpDeskSearchPage = () => {
  return (
    <WorkOrderSearchHasuraPage sourceModule={SourceModule.SupportHelpDesk} taskType={TaskType.Issue} />
  )
}

export default SupportHelpDeskSearchPage;
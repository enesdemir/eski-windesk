import { TaskType } from '@/Enums/Workorder/workorder.enum'
import { SourceModule } from '@/Enums/Common/common.enum'
import WorkOrderSearchHasuraPage from '../WorkOrderSearchHasura/WorkOrderSearchHasuraPage'

const MaterialRequestTaskSearchPage = () => {
  return (
    <WorkOrderSearchHasuraPage sourceModule={SourceModule.MaterialRequest} taskType={TaskType.MaterialRequest} />
  )
}

export default MaterialRequestTaskSearchPage;
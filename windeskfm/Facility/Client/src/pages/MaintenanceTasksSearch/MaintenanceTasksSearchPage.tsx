import { TaskType } from '@/Enums/Workorder/workorder.enum'
import { SourceModule } from '@/Enums/Common/common.enum'
import WorkOrderSearchHasuraPage from '../WorkOrderSearchHasura/WorkOrderSearchHasuraPage'

const MaintenanceTasksSearchPage = () => {
  return (
    <WorkOrderSearchHasuraPage sourceModule={SourceModule.Maintenance} taskType={TaskType.Maintenance} />
  )
}

export default MaintenanceTasksSearchPage;
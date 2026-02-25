import HelpDeskPage from '../HelpDesk/HelpDeskPage'
import { SourceModule } from '@/Enums/Common/common.enum'

const TechnicalHelpDeskPage = () => {
  return (
    <HelpDeskPage sourceModule={SourceModule.TechnicalHelpDesk} />
  )
}

export default TechnicalHelpDeskPage;
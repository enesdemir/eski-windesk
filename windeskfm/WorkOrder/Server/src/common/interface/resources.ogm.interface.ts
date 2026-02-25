
import { IdentifierLabelDto } from '../commonDto/identifier.label.dto';

export interface ResourcesOgmInterface<T> {
  addRequestTypeToWorkSpaceResources(idCodeArrayInput, header);
  deleteRequestTypeFromWorkSpaceResources(idCodeArrayInput, header);
 
}

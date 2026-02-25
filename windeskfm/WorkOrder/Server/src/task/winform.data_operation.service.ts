import { Inject, Injectable } from '@nestjs/common';
import { IdentifierLabelCodeDto } from 'src/common/commonDto/identifier.label.code.dto';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { WinformdataNodeInterface } from 'src/common/interface/winformdata.node.interface';


@Injectable()
export class WinformDataOperationService {
  constructor(
    @Inject(RepositoryEnums.WINFORM_TASK_DATA_OPERATION)
    private readonly WinformDataOperationRepository: WinformdataNodeInterface<any>
  ) {}
  async create(winformData: Object, header) {
    return await this.WinformDataOperationRepository.create(winformData,header);
  }
  async update(winformData: Object, header) {
    return await this.WinformDataOperationRepository.update(winformData, header);
  }
  async delete(idLabel: IdentifierLabelCodeDto, header) {
    return await this.WinformDataOperationRepository.delete(idLabel,header);
  }
  async findOneNodeById(idLabel: IdentifierLabelDto, header) {

    return await this.WinformDataOperationRepository.findOneNodeById(idLabel,header);
  }
}

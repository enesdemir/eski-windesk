import { Inject, Injectable } from '@nestjs/common';
import { UtilsRepository } from '../repository/utils.repository';


@Injectable()
export class UtilsService {
    constructor(@Inject(UtilsRepository) private readonly utilsRepository: UtilsRepository) { }

    getAdminToken() {
        return this.utilsRepository.getAdminToken();
    }
}

import { Inject, Injectable } from '@nestjs/common';
import { UtilsRepository } from '../repository/utils.repository';

@Injectable()
export class UtilsService {
    constructor(@Inject(UtilsRepository) private readonly utilsRepository: UtilsRepository) { }

    getAdminToken() {
        return this.utilsRepository.getAdminToken();
    }

    // Force refresh token (useful for manual refresh)
    refreshAdminToken() {
        return this.utilsRepository.refreshAdminToken();
    }

    // Get token info for debugging
    getTokenInfo() {
        return this.utilsRepository.getTokenInfo();
    }
}
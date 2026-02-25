import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { UtilsService } from 'src/utils/service/utils.service';

@Injectable()
export class SocketService {
    constructor(
        private readonly httpService: HttpRequestHandler,
        private readonly configService: ConfigService,
        private readonly utilsService: UtilsService
    ) {}

    private async createAdminHeaders() {
        const realm = await this.configService.get('KEYCLOAK_REALM');
        
        return {
            'Content-Type': 'application/json',
            'realm': realm,
        };
    }

    async getUserIdByUsername(username: string): Promise<string | null> {
        try {
            const url = await this.configService.get('USER_API_URL') + `/user/findWithSearchStringByColumn?page=1&limit=10&searchColumn=pid&searchString=${username}`
            
            const headers = await this.createAdminHeaders();
            
            const response = await this.httpService.get(url, headers);
            return response?.children?.[0]?.referenceId || null;
        } catch (error) {
            console.error('Error fetching user ID by username:', error);
            return null;
        }
    }
}

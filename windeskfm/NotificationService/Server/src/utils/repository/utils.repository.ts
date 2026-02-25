import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { UtilsRepoInterface } from '../utils.interface';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import axios from 'axios';
import { Cache } from 'cache-manager';
const querystring = require('querystring');

interface TokenData {
    access_token: string;
    expires_in: number;
    refresh_expires_in: number;
    refresh_token?: string;
    token_type: string;
    created_at: number; // Unix timestamp when token was created
}

@Injectable()
export class UtilsRepository implements UtilsRepoInterface {
    private readonly TOKEN_KEY = 'KEYCLOAK_ADMIN_TOKEN';
    private readonly REFRESH_BUFFER = 60; // Refresh token 60 seconds before expiry

    constructor(
        @Inject(CACHE_MANAGER) private cacheManager: Cache,
        private readonly configService: ConfigService,
    ) { }
    
    async getAdminToken(): Promise<string> {
        try {
            // Try to get existing token from Redis/Cache
            const cachedTokenData = await this.cacheManager.get<TokenData>(this.TOKEN_KEY);
            
            if (cachedTokenData) {
                const now = Math.floor(Date.now() / 1000);
                const tokenAge = now - cachedTokenData.created_at;
                const timeUntilExpiry = cachedTokenData.expires_in - tokenAge;
                
                // If token is still valid and not close to expiry
                if (timeUntilExpiry > this.REFRESH_BUFFER) {
                    console.log(`🔑 Using cached admin token (valid for ${timeUntilExpiry}s more)`);
                    return cachedTokenData.access_token;
                }
                
                console.log(`⏰ Token expires in ${timeUntilExpiry}s, refreshing...`);
            }

            // Get new token from Keycloak
            const tokenData = await this.fetchNewToken();
            
            // Cache the token with smart TTL (expires_in - buffer)
            const cacheTime = Math.max(tokenData.expires_in - this.REFRESH_BUFFER, 30);
            await this.cacheManager.set(this.TOKEN_KEY, tokenData, cacheTime);
            
            console.log(`✅ New admin token cached for ${cacheTime}s`);
            return tokenData.access_token;
            
        } catch (error) {
            console.error('❌ Keycloak admin token error:', error.message);
            throw new Error('Keycloak admin authentication failed');
        }
    }

    private async fetchNewToken(): Promise<TokenData> {
        const keycloakUrl = await this.configService.get('KEYCLOAK_URL');
        const tokenUrl = `${keycloakUrl}/realms/master/protocol/openid-connect/token`;

        const data = querystring.stringify({
            grant_type: 'password',
            client_id: 'admin-cli',
            username: await this.configService.get('KEYCLOAK_ADMIN_USERNAME'),
            password: await this.configService.get('KEYCLOAK_ADMIN_PASSWORD'),
        });

        const response = await axios.post(tokenUrl, data, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
        });

        const tokenData: TokenData = {
            ...response.data,
            created_at: Math.floor(Date.now() / 1000)
        };

        return tokenData;
    }

    // Method to force refresh token (useful for manual refresh)
    async refreshAdminToken(): Promise<string> {
        await this.cacheManager.del(this.TOKEN_KEY);
        return await this.getAdminToken();
    }

    // Method to get token info (useful for debugging)
    async getTokenInfo(): Promise<TokenData | null> {
        return await this.cacheManager.get<TokenData>(this.TOKEN_KEY);
    }
}
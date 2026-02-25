export interface UtilsRepoInterface {
    getAdminToken(): Promise<string>;
    refreshAdminToken(): Promise<string>;
    getTokenInfo(): Promise<any>;
}
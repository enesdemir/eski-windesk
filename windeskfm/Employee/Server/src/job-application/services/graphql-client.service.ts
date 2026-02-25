import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class GraphQLClientService {
  private graphqlUrl: string;
  private authToken: string;

  constructor(private readonly httpService: HttpService, private readonly configService: ConfigService) {
    // Use Employee Server's GraphQL endpoint from environment config
    // API_BASE_URL should be set to the service URL (e.g., http://employee-server:3020 or https://api.example.com)
    const apiBaseUrl = this.configService.get<string>('EMPLOYEE_URL');

    // If API_BASE_URL is configured, use it; otherwise fallback to localhost with port
    this.graphqlUrl = apiBaseUrl + '/general-graphql';
  }

  /**
   * Execute a GraphQL mutation or query
   * @param query GraphQL query string
   * @param variables Variables for the query
   * @returns GraphQL response data
   */
  async execute(query: string, variables?: any): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          this.graphqlUrl,
          {
            query,
            variables,
          },
          {
            headers: {
              'Content-Type': 'application/json',
              ...(this.authToken && { Authorization: `Bearer ${this.authToken}` }),
            },
          },
        ),
      );

      if (response.data.errors) {
        throw new Error(`GraphQL errors: ${JSON.stringify(response.data.errors)}`);
      }

      return response.data.data;
    } catch (error) {
      console.error('GraphQL Client Error:', error);
      throw error;
    }
  }

  /**
   * Set authentication token
   */
  setAuthToken(token: string) {
    this.authToken = token;
  }

  /**
   * Get authentication token
   */
  getAuthToken(): string {
    return this.authToken || '';
  }

  /**
   * Create a new applicant with application
   */
  async createApplicant(input: any): Promise<any> {
    const mutation = `
      mutation CreateApplicant($input: [ApplicantCreateInput!]!) {
        createApplicants(input: $input) {
          applicants {
            uid
            applications {
              uid
              status
            }
          }
        }
      }
    `;

    return this.execute(mutation, { input });
  }

  /**
   * Update an existing application
   */
  async updateApplication(where: any, update: any): Promise<any> {
    const mutation = `
      mutation UpdateApplications($where: ApplicationWhere, $update: ApplicationUpdateInput) {
        updateApplications(where: $where, update: $update) {
          applications {
            uid
            status
          }
        }
      }
    `;

    return this.execute(mutation, { where, update });
  }
}

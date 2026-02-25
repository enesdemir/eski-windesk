import { Injectable } from '@nestjs/common';
import { Counter, register, collectDefaultMetrics } from 'prom-client';

@Injectable()
export class MetricService {

private requestCounters: Map<string, Map<number, Counter<string>>> = new Map();

  constructor() {
    collectDefaultMetrics({ register });
  }

trackEndpoint(endpoint: string, statusCode: number) {
    if (!this.requestCounters.has(endpoint)) {
      this.requestCounters.set(endpoint, new Map());
    }

    const statusCounters = this.requestCounters.get(endpoint);

    if (!statusCounters.has(statusCode)) {
      const counter = new Counter({
        name: `endpoint_requests_total_${endpoint.replace(/\//g, '_')}_status_${statusCode}`,
        help: `Total requests for endpoint ${endpoint} with status ${statusCode}`,
      });
      statusCounters.set(statusCode, counter);
      register.registerMetric(counter);
    }
  }

//   recordRequest(endpoint: string, res: Response) {
//     const statusCode = res.statusCode || 500;
//     this.trackEndpoint(endpoint, statusCode);
//     this.requestCounters.get(endpoint).get(statusCode).inc();
//   }

recordRequest(endpoint: string) {

    this.trackEndpoint(endpoint, 200);
    this.requestCounters.get(endpoint).get(200).inc();
  }


  async getMetrics() {
    return await register.metrics();
  }
}


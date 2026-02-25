import { Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { TaskEntegratorInterface } from 'src/common/interface/task.entegrator';

@Injectable()
export class TaskEntegratorRepository implements TaskEntegratorInterface {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly kafkaService: NestKafkaService,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,
    private readonly searchStringRepository: SearchStringRepository,
  ) {}
  async createFaultTask(createFaultTaskDto: any, header: any) {
    const taskCreateurl = this.configService.get('TASK_CREATE_URL');

    //     const x = await this.taskService.create({
    //       idLabel: {
    //         label: [
    //           "WorkSpace"
    //         ],
    //         identifier: "268"
    //       },
    //       name: "Soğuma Arızası11",
    //       requestedBy: [
    //         "7665efea-6d25-4b30-b73c-2e34f534d20d"
    //       ],
    //       description: "deneme",
    // //appointmentDate: "2023-06-19 13:19:26",
    //       templatedBy: [
    //         "Fault001"
    //       ],
    //       requestedSpaces: [
    //         {
    //           id: "963",
    //           labels: [
    //             "Building"
    //           ]
    //         }
    //       ]
    //     }, header)

    return 'fault task added succesfully ';
  }
  async createIssueTask(createIssueTaskDto: any, header: any) {
    // const x = await this.taskService.create({
    //   idLabel: { label: ['WorkSpace'], identifier: '466' },
    //   name: 'task from yys_user',
    //   requestedBy: ['ba917815-1888-498d-b8bc-be8ecc00f604'],
    //   description: 'dddd',
    //   templatedBy: ['Issue001'],
    // }, header)
    // return 'issue task added succesfully '
  }
}

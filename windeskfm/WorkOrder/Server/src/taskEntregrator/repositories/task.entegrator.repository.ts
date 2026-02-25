import { HttpException, Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { TaskEntegratorInterface } from 'src/common/interface/task.entegrator';

import { CreateSiemensTaskDto } from '../dto/create.workflow.dto';
import { TaskOGMService } from 'src/task/service/V1/task.ogm.service';

@Injectable()
export class TaskEntegratorRepository implements TaskEntegratorInterface {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly kafkaService: NestKafkaService,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,
    private readonly searchStringRepository: SearchStringRepository,
    private readonly taskService: TaskOGMService,
  ) {}
  async createFaultTask(createFaultTaskDto: CreateSiemensTaskDto, header: any) {
    try {
      const { authorization } = header;
      const { name, description, location } = createFaultTaskDto;
      const { userId } = header.user.id;

      // const x = await this.taskService.create({

      //   name:name,
      //   isMyWork:true,
      //   requestedBy: [
      //     header?.user?.id
      //   ],
      //   description:description,
      //   templatedBy: [
      //     "Fault001"
      //   ],
      //   requestedSpaces: [
      //     {
      //       id: location,
      //       labels: []
      //     }
      //   ]
      // }, header)

      //V2
      const x = await this.taskService.createTaskWithOGM(
        {
          taskPropsInput: { name: name, description: description, timeZone: 'Turkey' },
          createTaskRelationsInCodeInput: {
            templatedBy: 'Fault001',
          },

          createTaskParamsInput: {
            isMyWork: true,
          },
          createTaskRelationsOutInput: {
            requestedBy: [
              {
                id: userId,
                label: ['User'],
              },
            ],
            requestedSpaces: [
              {
                id: location,
                label: [],
              },
            ],
          },
        },
        header,
      );

      return x;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async createIssueTask(createIssueTaskDto: any, header: any) {
    // const x = await this.taskService.create({
    //   idLabel: { label: ['WorkSpace'], identifier: '466' },
    //   name: 'task from yys_user',
    //   requestedBy: ['ba917815-1888-498d-b8bc-be8ecc00f604'],
    //   description: 'dddd',
    //   templatedBy: ['Issue001'],
    // }, header)
    const { location } = createIssueTaskDto;
    const x = await this.taskService.createTaskWithOGM(
      {
        createTaskParamsInput: {
          isMyWork: true,
        },
        createTaskRelationsInCodeInput: {
          templatedBy: 'Issue001',
        },
        taskPropsInput: { name: 'task from yys_user', description: 'description', timeZone: 'Turkey' },

        createTaskRelationsOutInput: {
          requestedBy: [
            {
              id: 'ba917815-1888-498d-b8bc-be8ecc00f604',
              label: ['User'],
            },
          ],
          requestedSpaces: [
            {
              id: location,
              label: [],
            },
          ],
        },
      },
      header,
    );

    return 'issue task added succesfully ';
  }
}

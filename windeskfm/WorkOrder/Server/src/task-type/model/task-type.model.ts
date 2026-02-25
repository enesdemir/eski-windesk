import { Inject, Injectable, OnApplicationBootstrap } from "@nestjs/common";
import { Neo4jLabelEnum } from "src/common/const/neo4j.label.enum";
import BaseModel from "src/common/model/BaseModel";
import { OgmService } from "src/ogm/ogm.service";
import { TaskTypeModel, TaskTypePropertyModel } from "src/ogm/types/type-definition.ogm.GENERIC";


@Injectable()
export class TaskTypeModelClass extends BaseModel implements OnApplicationBootstrap {
    protected readonly nodeLabels = [Neo4jLabelEnum.TASK_TYPE, Neo4jLabelEnum.TASK_TYPE_PROPERTY];
    protected readonly modulePath = 'task-type'
    
    constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
    ) {
        super(ogmService);
    }

    async onApplicationBootstrap() {
        try {
            await this.initModel();
        } catch (error) {
            throw error;
        }
    }

    get taskTypeModel() {
        return this.getModel<TaskTypeModel>(Neo4jLabelEnum.TASK_TYPE);
    }

    get taskTypePropertyModel() {
        return this.getModel<TaskTypePropertyModel>(Neo4jLabelEnum.TASK_TYPE_PROPERTY);
    }
}
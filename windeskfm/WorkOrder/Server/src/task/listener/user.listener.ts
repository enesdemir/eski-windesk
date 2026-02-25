import { Controller, forwardRef, Inject, Logger, UseFilters } from "@nestjs/common";
import { EventPattern, Payload } from "@nestjs/microservices";
import { CustomRpcExceptionFilter } from "@signumtte/ifmcommon/dist";
import { Neo4jService } from "@signumtte/sgnm-neo4j/dist";
import { TaskOGMService } from "../service/V1/task.ogm.service";
import { RepositoryEnums } from "src/common/const/repository.enum";
import { TaskOGMRepository } from "../repositories/V1/task.ogm.repository";

@UseFilters(new CustomRpcExceptionFilter())
@Controller('userListener')
export class UserListener {
    constructor(
        @Inject(forwardRef(() => Neo4jService))
        private readonly neo4jService: Neo4jService,

        @Inject(RepositoryEnums.TASK_OGM)
        private readonly taskOGMRepository: TaskOGMRepository,


        private readonly taskOgmService: TaskOGMService
    ) { }

    private readonly logger = new Logger(UserListener.name);


    @EventPattern('employeeOfUserCreated')
    async handleEmployeeOfUserCreatedEvent(@Payload() message: { referenceId: string, header: any, pid: string }) {
        this.logger.verbose(`Employee of user created event received: ${JSON.stringify(message)}`);

        const FEATURE_NAME_FOR_TASK = "NEW_CARD"

        const ast = await this.taskOGMRepository.additionalSupportRequestTypeModel.find({
            where: {
                featureList_INCLUDES: FEATURE_NAME_FOR_TASK,
                isDeleted: false
            },
            options: { limit: 1 },
            selectionSet: `{
                id
                name
                code
            }`
        })

        if (!ast || ast.length === 0) {
            this.logger.error(`[handleEmployeeOfUserCreatedEvent] Additional support request type not found for feature: ${FEATURE_NAME_FOR_TASK}`);
            return
        }

        const astName = ast[0].name;
        const astCode = ast[0].code;

        if (!astName || !astCode) {
            this.logger.error(`[handleEmployeeOfUserCreatedEvent] Additional support request type name or code not found for feature: ${FEATURE_NAME_FOR_TASK}`);
            return
        }

        const createTaskInput = {
            "createTaskParamsInput": {
                "isMyWork": true
            },
            "taskPropsInput": {
                "name": astName,
                "description": `Yeni çalışan eklenmesi sonucu oluşan kart basımı talebi. Çalışan PID: ${message.pid}. Kullanıcı referans id: ${message.referenceId}.`,
                "timeZone": "Turkey"
            },
            "createTaskRelationsOutInput": {
                // "requestedSpaces": [
                //     {
                //         "id": "29293",
                //         "label": [
                //             "Space"
                //         ]
                //     }
                // ],
                "requestedBy": [
                    {
                        "id": message.referenceId,
                        "label": [
                            "User"
                        ]
                    }
                ]
            },
            "createTaskRelationsInCodeInput": {
                "templatedBy": "AdditionalSupport001",
                "priority": [
                    "Priority3"
                ],
                "additionalSupportRequestType": [
                    astCode
                ]
            },
            "createTaskRelationsInIdInput": {
                "originiatedBy": null
            },
            // auto: true
        }

        this.logger.verbose(`Create task input: ${JSON.stringify(createTaskInput)}`);

        try {
            await this.taskOgmService.createTaskWithOGM(
                createTaskInput,
                message.header
            )
            this.logger.verbose(`[handleEmployeeOfUserCreatedEvent] Task created successfully`);
        } catch (error) {
            this.logger.error(`[handleEmployeeOfUserCreatedEvent] Error creating task: ${JSON.stringify(error)}`);

        }
    }
}
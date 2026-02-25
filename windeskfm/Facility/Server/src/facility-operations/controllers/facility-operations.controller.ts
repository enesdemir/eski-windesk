import {
  Controller,
  Post,
  Body,
  Headers,
} from '@nestjs/common';
import { FacilityOperationsService } from '../services/facility-operations.service';
import { Roles, Unprotected } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateFacilityOperationDto } from '../dto/create-facility-operation.dto';
import { SubRoles } from 'src/common/const/roles.enum';
import { FinishOperationDto } from '../dto/finish-operation.dto';
@ApiTags('facility-operations')
@ApiBearerAuth('JWT-auth')
@Controller('facility-operations')
export class FacilityOperationsController {
  constructor(private readonly facilityOperationsService: FacilityOperationsService) {}

  @ApiBody({
    type: CreateFacilityOperationDto,
    description: 'create  facility operation',
  })
  @Roles({ roles: [SubRoles.CreateArchitecture] })
  @Post()
  create(@Body() createFacilityOperationDto: CreateFacilityOperationDto, @Headers() header) {
    return this.facilityOperationsService.create(createFacilityOperationDto, header);
  }

  @ApiBody({
    type: FinishOperationDto,
    description: 'finish  facility operation',
  })
  @Roles({ roles: [SubRoles.CreateArchitecture] })
  @Post("/finish")
  finishOperation(@Body() finishOperationDto: FinishOperationDto, @Headers() header) {
    return this.facilityOperationsService.finishOperation(finishOperationDto, header);
  }
}

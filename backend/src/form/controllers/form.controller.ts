import { Body, Controller, Get, Post } from '@nestjs/common';
import { FormService } from '../services/form.service';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { Unprotected } from 'nest-keycloak-connect';
import { CreateFormMainDto } from '../dtos/create.formMain.dto';
import { FormMainService } from '../services/form-main.service';

@ApiTags('form')
@Controller('form')
export class FormController {
    constructor(private readonly formMainService: FormMainService) { }

    @ApiBody({type: CreateFormMainDto})
    @Unprotected()
    @Post("createFormMain")
    async createFormMain(@Body() createFormMainDto:CreateFormMainDto): Promise<any> {
        return await this.formMainService.createFormMain(createFormMainDto);
    }
}

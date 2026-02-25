import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { YYSModule } from 'src/yys/yys.module';
import { WorkOrderListenerController } from './workorder.listener';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoSchemaEnum } from 'src/sap/dto/sap.response.dto';
import { LogSchema, SiemensLogSchema } from 'src/sap/schemas/log.schema';
import { ConnectionEnums } from 'src/common/const/connection.enum';




@Module({
  imports: [HttpModule,YYSModule, MongooseModule.forFeature([{ name: MongoSchemaEnum.LOG, schema: LogSchema },{ name: MongoSchemaEnum.SIEMENSLOG, schema: SiemensLogSchema }])],
  controllers: [WorkOrderListenerController],
  providers: [
    {
      provide: HttpRequestHandler,
      useClass: HttpRequestHandler,
    },
  ],
})
export class WorkOrderModule {}

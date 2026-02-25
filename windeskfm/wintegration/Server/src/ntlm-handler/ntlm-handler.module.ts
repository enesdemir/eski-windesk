import { Module } from '@nestjs/common';
import { NtlmHandlerController } from './ntlm-handler.controller';
import { NtlmHandlerService } from './ntlm-handler.service';

@Module({
  controllers: [NtlmHandlerController],
  providers: [NtlmHandlerService],
})
export class NtlmHandlerModule {}

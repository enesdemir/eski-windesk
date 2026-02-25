import { Novu } from '@novu/node';
import { ConfigService } from '@nestjs/config';

const configService = new ConfigService();
const novuMain = new Novu(configService.get('NOVU_API_KEY'));

export function novu() {
  return novuMain;
}

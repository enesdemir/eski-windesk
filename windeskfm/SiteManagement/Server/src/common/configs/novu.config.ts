import { Novu } from '@novu/node';
import { ConfigService } from '@nestjs/config';
const configService = new ConfigService();

let novuInstance: Novu | null = null;


function novu(): Novu {
  if (!novuInstance) {
    novuInstance = new Novu(configService.get('NOVU_API_KEY'));
  }
  return novuInstance;
}

export default novu;
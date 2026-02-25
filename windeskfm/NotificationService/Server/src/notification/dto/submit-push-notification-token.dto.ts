import { ApiProperty } from '@nestjs/swagger';
export class SubmitPushNotificationTokenDto {
    @ApiProperty()
    deviceToken: string;
    @ApiProperty()
    device_model: string;
    @ApiProperty()
    device_brand: string;
    @ApiProperty()
    device_os: string;
    @ApiProperty()
    device_os_version: string;
    @ApiProperty()
    app_version: string;
}


export class DeletePushNotificationTokenDto {
    @ApiProperty()
    deviceToken: string;
}
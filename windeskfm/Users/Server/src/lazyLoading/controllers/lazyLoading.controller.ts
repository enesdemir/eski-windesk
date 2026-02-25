import { Controller, Get, Param, Headers, Post, Body, Query } from '@nestjs/common';
import { Roles, Unprotected } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { LazyLoadingService } from '../services/lazyLoading.service';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { ClassificationPathDto } from '../dto/classification-path.dto';
import { LabelDto } from 'src/common/commonDto/label.dto';

@ApiTags('LazyLoading')
@ApiBearerAuth('JWT-auth')
@Controller('lazyLoading')
export class LazyLoadingController {
  constructor(private readonly lazyLoadingService: LazyLoadingService) {}

   
  // @Unprotected()
  @Get('/loadClassification/:key')
  @NoCache()
  loadClassification(@Param('key') key: string,@Query() query:LabelDto, @Headers() header) {
    const {label}= query;
    return this.lazyLoadingService.loadClassification(key,label, header);
  }

   
  // @Unprotected()
  @Get('/getClassificationRootAndChildrenByLanguageAndRealm')
  @NoCache()
  getClassificationRootAndChildrenByLanguageAndRealm(@Param('label') label: string, @Headers() header) {
    const { language, realm } = header;
    return this.lazyLoadingService.getClassificationRootAndChildrenByLanguageAndRealm(realm, language);
  }

   
  // @Unprotected()
  @Post('/loadClassificationWithPath')
  @NoCache()
  loadClassificationWithPath(@Body() classificationPathDto: ClassificationPathDto, @Headers() header) {
    const { language, realm } = header;
    return this.lazyLoadingService.loadClassificationWithPath(classificationPathDto.path, realm, language);
  }

   
  // @Unprotected()
  @Get('/loadActiveClassification/:key')
  @NoCache()
  loadActiveClassification(@Param('key') key: string, @Headers() header,@Query() query:LabelDto) {
    const {label}= query;
    return this.lazyLoadingService.loadClassificationByIsActive(key,label, header, true);
  }

   
  // @Unprotected()
  @Get('/getActiveClassificationRootAndChildrenByLanguageAndRealm')
  @NoCache()
  getActiveClassificationRootAndChildrenByLanguageAndRealm(@Headers() header) {
    const { language, realm } = header;
    return this.lazyLoadingService.getClassificationRootAndChildrenByLanguageAndRealmAndIsActive(realm, language, true);
  }

   
  // @Unprotected()
  @Post('/loadActiveClassificationWithPath')
  @NoCache()
  loadActiveClassificationWithPath(@Body() classificationPathDto: ClassificationPathDto, @Headers() header) {
    const { language, realm } = header;
    return this.lazyLoadingService.loadClassificationWithPathByIsActive(
      classificationPathDto.path,
      realm,
      language,
      true,
    );
  }

  //  
  // @Get('/:key/:leafType')
  // @NoCache()
  // loadByKey(@Param('key') key: string, @Param('leafType') leafType: string, @Headers() header) {
  //   return this.lazyLoadingService.loadByKey(key, leafType);
  // }

  //  
  // @Get('/:label')
  // @NoCache()
  // loadByLabel(@Param('label') label: string, @Headers() header) {
  //   return this.lazyLoadingService.loadByLabel(label);
  // }
}

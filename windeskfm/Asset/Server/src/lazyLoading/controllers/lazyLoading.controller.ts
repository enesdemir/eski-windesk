import { Controller, Get, Param, Headers, Post, Body, Query } from '@nestjs/common';
import { Roles, Unprotected } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { LazyLoadingService } from '../services/lazyLoading.service';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { ClassificationPathDto } from '../dto/classification-path.dto';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';

@ApiTags('LazyLoading')
@ApiBearerAuth('JWT-auth')
@Controller('lazyLoading')
export class LazyLoadingController {
  constructor(private readonly lazyLoadingService: LazyLoadingService) {}

   
  // @Unprotected()
  @Get('/loadClassification/keylabel')
  @NoCache()
  loadClassification(@Query() keylabel: IdentifierLabelDto, @Headers() header) {
    return this.lazyLoadingService.loadClassification(keylabel, header);
  }
  //******************************************Admin Tüm Classificaiotn Ağacı ******************************* */
   
  // @Unprotected()
  @Get('/getClassificationRootAndChildrenByLanguageAndRealm')
  @NoCache()
  getClassificationRootAndChildrenByLanguageAndRealm(@Headers() header) {
    const { language, realm } = header;
    return this.lazyLoadingService.getClassificationRootAndChildrenByLanguageAndRealm(realm, language);
  }
 //******************************************************************************************************** */
   
  // @Unprotected()
  @Post('/loadClassificationWithPath')
  @NoCache()
  loadClassificationWithPath(@Body() identifierLabelDto: IdentifierLabelDto[], @Headers() header) {

    const { language, realm } = header;
    return this.lazyLoadingService.loadClassificationWithPath(identifierLabelDto, realm, language);
  }

   
  // @Unprotected()
  @Get('/loadActiveClassification/keylabel')
  @NoCache()
  loadActiveClassification(@Query() keylabel: IdentifierLabelDto, @Headers() header) {
    return this.lazyLoadingService.loadClassificationByIsActive(keylabel, header, true);
  }

   //******************************************User Aktif Classificaiotn Ağacı ******************************* */
   
  // @Unprotected()
  @Get('/getActiveClassificationRootAndChildrenByLanguageAndRealm')
  @NoCache()
  getActiveClassificationRootAndChildrenByLanguageAndRealm(@Headers() header) {
    const { language, realm } = header;
    return this.lazyLoadingService.getClassificationRootAndChildrenByLanguageAndRealmAndIsActive(realm, language, true);
  }
  //******************************************************************************************************** */
   
  // @Unprotected()
  @Post('/loadActiveClassificationWithPath')
  @NoCache()
  loadActiveClassificationWithPath(@Body() identifierLabelDto: IdentifierLabelDto[], @Headers() header) {
    const { language, realm } = header;
    return this.lazyLoadingService.loadClassificationWithPathByIsActive(
      identifierLabelDto,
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

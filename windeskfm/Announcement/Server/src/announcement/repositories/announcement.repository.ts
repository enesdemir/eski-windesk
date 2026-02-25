import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j';
import { AnnouncementModelClass } from '../model/announcement.model';
import { OgmService } from 'src/ogm/ogm.service';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';

@Injectable()
export class AnnouncementRepository extends AnnouncementModelClass {
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
    protected readonly httpService: HttpRequestHandler,
  ) {
    super(ogmService);
  }
}

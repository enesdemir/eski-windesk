import { Controller, HttpException, Headers } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { Unprotected } from 'nest-keycloak-connect';

@Controller('commonListener')
@Unprotected()
export class CommonListener {
  constructor(private readonly neo4jService: Neo4jService) {}

  @EventPattern('deleteNodesWithTransactionId')
  async createAssetListener(@Payload() message, @Headers('realm') realm) {
    const { transactionId } = message;
    try {
      const cypher = `MATCH (n) WHERE n.trId = '${transactionId}' DETACH DELETE n`;
      await this.neo4jService.write(cypher);
    } catch (err) {
      throw new HttpException('bad request', 400);
    }
  }

  @EventPattern('deleteVirtualNodeRelations')
  async deleteVNode(@Payload() message, @Headers('realm') realm) {
    const { referenceId } = message;
    try {
      const cypher = `MATCH (n)-[r]-(m) WHERE n.referenceId = '${referenceId}' set n.isDeleted = true, r.isDeleted = true`;
      await this.neo4jService.write(cypher);
    } catch (err) {
      throw new HttpException('bad request', 400);
    }
  }
}

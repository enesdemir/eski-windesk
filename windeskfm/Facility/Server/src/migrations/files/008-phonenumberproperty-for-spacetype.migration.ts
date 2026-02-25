import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';
import { RelationName } from 'src/common/const/relation.name.enum';

@Injectable()
@Migration({
  id: '008',
  name: 'phonenumberproperty for spacetype',
  description: 'Phonenumberproperty For Spacetype',
  timestamp: '2025-08-20T14:16:03.444Z',
})
export class PhonenumberpropertyForSpacetypeMigration implements IMigration {
  constructor(private readonly neo4jService: Neo4jService, protected readonly ogmService: OgmService) {}

  async up(): Promise<void> {
    const root = await this.neo4jService.findByLabelAndFilters(['Root'], { isDeleted: false });
    const realm = root[0].get('n').properties.realm;
    console.log(realm);

    const typesTr = await this.neo4jService.findByLabelAndFilters(
      ['FacilityTypes_tr'],
      { isDeleted: false, realm },
      [],
    );

    const typesEn = await this.neo4jService.findByLabelAndFilters(
      ['FacilityTypes_en'],
      { isDeleted: false, realm },
      [],
    );
    /////
    const spaceTr = await this.neo4jService.findChildrensByIdAndFilters(
      typesTr[0]?.get('n').identity.low,
      typesTr[0]?.get('n').labels,
      { isDeleted: false },
      ['FacilityType'],
      { isDeleted: false, nodeType: 'Space' },
      RelationName.PARENT_OF,
      { isDeleted: false },
      1,
    );
    const spaceEn = await this.neo4jService.findChildrensByIdAndFilters(
      typesEn[0]?.get('n').identity.low,
      typesEn[0]?.get('n').labels,
      { isDeleted: false },
      ['FacilityType'],
      { isDeleted: false, nodeType: 'Space' },
      RelationName.PARENT_OF,
      { isDeleted: false },
      1,
    );

    const facilityTypesNode5property = await this.neo4jService.createNode(
      //for wintegration / facilityStructure
      {
        canDelete: true,
        canDisplay: true,
        isDeleted: false,
        isActive: true,
        label: 'phoneNumbers',
        type: 'array',
        dataType: 'array',
        defaultValue: [],
        rules: [],
        options: [],
        placeHolder: 'phone number',
        index: 28,
      },
      ['FacilityTypeProperty'],
    );

    if (spaceTr?.[0]) {
      await this.neo4jService.addRelations(
        facilityTypesNode5property.identity.low,
        spaceTr[0].get('children').identity.low,
      );
    }
    if (spaceEn?.[0]) {
      await this.neo4jService.addRelations(
        facilityTypesNode5property.identity.low,
        spaceEn[0].get('children').identity.low,
      );
    }
  }

  async down(): Promise<void> {
    // example
    // const rollbackQuery = `
    //   MATCH (n:Example)
    //   DELETE n
    // `;
    // await this.neo4jService.write(rollbackQuery);
  }
}

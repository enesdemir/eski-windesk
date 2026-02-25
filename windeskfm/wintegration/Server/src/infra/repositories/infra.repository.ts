/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
const exceljs = require('exceljs');
import * as path from 'path';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { InfraInterface } from 'src/common/interface/infra.interface';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
@Injectable()
export class InfraRepository implements InfraInterface {
  constructor(private readonly neo4jService: Neo4jService, private readonly kafkaService: NestKafkaService) {}
  importDefaultValuesOfAssetClassification() {
    throw new Error('Method not implemented.');
  }
  //
  async createConstraints() {
    const neo4Transaction = await this.neo4jService.beginTransaction();
    const constraintArr = [
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Infra) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Root) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Classification) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:WorkSpaces) ASSERT (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:WorkSpaces) ASSERT (node.key) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:ProjectTypes) ASSERT (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:ProjectTypes) ASSERT (node.key) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Features) ASSERT (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Features) ASSERT (node.key) IS UNIQUE',
    ];

    constraintArr.forEach((element) => {
      neo4Transaction
        .run(element)
        .then((res) => {
          console.log(res);
        })
        .catch((err) => {
          console.log(err);

          neo4Transaction.rollback();
        });
    });
    neo4Transaction.commit();
    neo4Transaction.close();

    /* without transaction
    arr.forEach(async (element) => {
      await this.neo4jService
        .write(element)
        .then((res) => {
          console.log(res);
        })
        .catch((err) => {
          console.log(err);
        });
    });
    */
    return 'constraints succesfully created';
  }
  async create(realm) {
    try {
      const realmUniqness = await this.neo4jService.findByLabelAndFilters(['Infra'], { realm: 'Signum' });

      if (realmUniqness.length > 0) {
        throw new HttpException('realm must bu uniqe for Root node', 400);
      }

      //create  node with multi or single label
      const infraNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'Infra',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Infra'],
      );

      //SONRADAN ORGANIZATIONA TASINACAKK!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
      const ifmNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: realm,
          realm: realm,
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Root'],
      );

      const sapTr = await this.neo4jService.createNode(
        {
          name: 'SAP',
          realm: realm,
          isRoot: true,
          language: 'tr',
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['Sap_tr'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        ifmNode.identity.low,
        ifmNode.labels,
        { isDeleted: false },
        sapTr.identity.low,
        sapTr.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const desigoMain = await this.neo4jService.createNode(
        {
          name: 'Desigo Main',
          realm: realm,
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['DesigoMain'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        ifmNode.identity.low,
        ifmNode.labels,
        { isDeleted: false },
        desigoMain.identity.low,
        desigoMain.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const yysNode = await this.neo4jService.createNode(
        {
          name: 'YYS',
          realm: realm,
          isRoot: true,
          language: 'tr',
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['YysMain'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        ifmNode.identity.low,
        ifmNode.labels,
        { isDeleted: false },
        yysNode.identity.low,
        yysNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const siemensMainNode = await this.neo4jService.createNode(
        {
          name: 'Siemens',
          realm: realm,
          isRoot: true,
          language: 'tr',
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['SiemensMain'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        ifmNode.identity.low,
        ifmNode.labels,
        { isDeleted: false },
        siemensMainNode.identity.low,
        siemensMainNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const classificaton = await this.neo4jService.createNode(
        {
          name: realm+'Classification',
          realm: realm,
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['Classification'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        ifmNode.identity.low,
        ifmNode.labels,
        { isDeleted: false },
        classificaton.identity.low,
        classificaton.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const types = await this.neo4jService.createNode(
        {
          name: 'Types',
          realm: realm,
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['Types'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        ifmNode.identity.low,
        ifmNode.labels,
        { isDeleted: false },
        types.identity.low,
        types.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const spares = await this.neo4jService.createNode(
        {
          name: 'Spares',
          realm: realm,
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['Spares'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        ifmNode.identity.low,
        ifmNode.labels,
        { isDeleted: false },
        spares.identity.low,
        spares.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const resources = await this.neo4jService.createNode(
        {
          name: 'Resources',
          realm: realm,
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['Resources'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        ifmNode.identity.low,
        ifmNode.labels,
        { isDeleted: false },
        resources.identity.low,
        resources.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const components = await this.neo4jService.createNode(
        {
          name: 'Components',
          realm: realm,
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['Components'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        ifmNode.identity.low,
        ifmNode.labels,
        { isDeleted: false },
        components.identity.low,
        components.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const satRequests = await this.neo4jService.createNode(
        {
          name: 'SatRequests',
          realm: realm,
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['SatRequests'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        ifmNode.identity.low,
        ifmNode.labels,
        { isDeleted: false },
        satRequests.identity.low,
        satRequests.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const blockRequests = await this.neo4jService.createNode(
        {
          name: 'BlockRequests',
          realm: realm,
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['BlockRequests'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        ifmNode.identity.low,
        ifmNode.labels,
        { isDeleted: false },
        blockRequests.identity.low,
        blockRequests.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const consumptionHeaders = await this.neo4jService.createNode(
        {
          name: 'ConsumptionHeaders',
          realm: realm,
          isRoot: true,
          isDeleted: false,
          isActive: true,
          canDelete: false,
          canCopied: true,
        },
        ['ConsumptionHeaders'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        ifmNode.identity.low,
        ifmNode.labels,
        { isDeleted: false },
        consumptionHeaders.identity.low,
        consumptionHeaders.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      ////////////////////////////////////////////////////////////////////////////////////
      return infraNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async importClassificationFromExcel(file: Express.Multer.File, language: string) {
    let data = [];
    let columnNames: string[] = [];
    let columnsLength: number;

    let buffer = new Uint8Array(file.buffer);
    const workbook = new exceljs.Workbook();

    await workbook.xlsx.load(buffer).then(function async(book) {
      const instructionsSheet = book.getWorksheet(1);
      const realmAndValue = instructionsSheet
        .getRow(1)
        .values.splice(1)
        .map((x) => x.toLocaleLowerCase());

      // if (!realmAndValue.includes('realm') || realmAndValue.length != 2) {
      //   console.log('realm and its value are not');
      // } else {
      const sheet = book.getWorksheet(20);

      columnsLength = book.getWorksheet(20)._columns?.length; //column length of specific sheet

      for (let i = 1; i <= columnsLength; i++) {
        data.push(sheet.getColumn(i).values);
      }

      //console.log(data.length)
      // for(let a = 0; a < data.length; a++){
      //   columnNames.push(data[a][1]);
      // }

      //}
    });

    let [
      ApprovalBy,
      AreaUnit,
      AssetType,
      category_facility,
      category_space,
      category_element,
      category_product,
      category_role,
      ...others
    ] = data;

    //let firstThree = [ApprovalBy, AreaUnit, AssetType];
    let classifications = [category_facility, category_space, category_role];

    /////////// classifications ////////////////////////////////
    for (let i = 0; i < classifications.length; i++) {
      let deneme = [];

      for (let index = 2; index < classifications[i].length; index++) {
        const element = classifications[i][index].split(new RegExp(/\s{3,}|:\s/g));

        deneme.push(element);
      }
      for (let i = 0; i < deneme.length; i++) {
        deneme[i][0] = deneme[i][0].replace(/ /g, '-');
      }

      let collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

      deneme.sort(collator.compare[0]);

      ////// add digits to codes /////
      for (let index = 0; index < deneme.length; index++) {
        deneme[index][0] = deneme[index][0].replaceAll('-', '');
      }
      let long = await Math.max(...deneme.map((val) => val[0].length));

      for (let index = 0; index < deneme.length; index++) {
        if (deneme[index][0].length == 4) {
          deneme[index][0] = deneme[index][0].match(/.{2}/g);
          for (let i = 0; i < (long - 4) / 2; i++) {
            deneme[index][0].push(['00']);
          }
          deneme[index][0] = deneme[index][0].join('-');
        } else if (deneme[index][0].length == 6) {
          deneme[index][0] = deneme[index][0].match(/.{2}/g);
          for (let i = 0; i < (long - 6) / 2; i++) {
            deneme[index][0].push(['00']);
          }
          deneme[index][0] = deneme[index][0].join('-');
        } else if (deneme[index][0].length == 8) {
          deneme[index][0] = deneme[index][0].match(/.{2}/g);
          for (let i = 0; i < (long - 8) / 2; i++) {
            deneme[index][0].push(['00']);
          }
          deneme[index][0] = deneme[index][0].join('-');
        } else if (deneme[index][0].length == 10) {
          deneme[index][0] = deneme[index][0].match(/.{2}/g);
          for (let i = 0; i < (long - 10) / 2; i++) {
            deneme[index][0].push(['00']);
          }
          deneme[index][0] = deneme[index][0].join('-');
        } else if (deneme[index][0].length == 12) {
          deneme[index][0] = deneme[index][0].match(/.{2}/g);
          for (let i = 0; i < (long - 12) / 2; i++) {
            deneme[index][0].push(['00']);
          }
          deneme[index][0] = deneme[index][0].join('-');
        } else if (deneme[index][0].length == 14) {
          deneme[index][0] = deneme[index][0].match(/.{2}/g);
          for (let i = 0; i < (long - 14) / 2; i++) {
            deneme[index][0].push(['00']);
          }
          deneme[index][0] = deneme[index][0].join('-');
        } else if (deneme[index][0].length == 16) {
          deneme[index][0] = deneme[index][0].match(/.{2}/g);
          for (let i = 0; i < (long - 16) / 2; i++) {
            deneme[index][0].push(['00']);
          }
          deneme[index][0] = deneme[index][0].join('-');
        }
      }
      let classificationName2 = `OmniClass${deneme[0][0].slice(0, 2)}`;

      let newClassification = [];
      let codearray = [];

      for (let q = 0; q < deneme.length; q++) {
        let parentcode = '';
        var z = 0;
        codearray = await deneme[q][0].split('-');

        for (let j = 0; j < codearray.length; j++) {
          if (codearray[j] == '00') {
            z = z + 1;
          }
        }

        if (z == 0) {
          for (let i = 0; i < codearray.length - 1; i++) {
            if (parentcode == '') {
              parentcode = codearray[i];
            } else {
              parentcode = parentcode + '-' + codearray[i];
            }
          }
          if (codearray.length == 4) {
            parentcode = parentcode + '-' + '00';
          }
        } else {
          if (z == 1) {
            for (let i = 0; i < codearray.length - 2; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            parentcode = parentcode + '-' + '00-00';
          } else if (z == 2) {
            for (let i = 0; i < codearray.length - 3; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            parentcode = parentcode + '-' + '00-00-00';
          } else if (z == 3) {
            for (let i = 0; i < codearray.length - 4; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            if (parentcode == '') {
              parentcode = '00-00-00-00';
            } else {
              parentcode = parentcode + '-' + '00-00-00-00';
            }
          } else if (z == 4) {
            for (let i = 0; i < codearray.length - 5; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            if (parentcode == '') {
              parentcode = '00-00-00-00-00';
            } else {
              parentcode = parentcode + '-' + '00-00-00-00-00';
            }
          } else if (z == 5) {
            for (let i = 0; i < codearray.length - 6; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = (await parentcode) + '-' + codearray[i];
              }
            }
            if (parentcode == '') {
              parentcode = '00-00-00-00-00-00';
            } else {
              parentcode = (await parentcode) + '-' + '00-00-00-00-00-00';
            }
          } else if (z == 6) {
            for (let i = 0; i < codearray.length - 7; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = (await parentcode) + '-' + codearray[i];
              }
            }
            if (parentcode == '') {
              parentcode = '00-00-00-00-00-00-00';
            } else {
              parentcode = (await parentcode) + '-' + '00-00-00-00-00-00-00';
            }
          }
        }

        var codestr = '';
        for (let t = 0; t < codearray.length; t++) {
          if (codestr == '') {
            codestr = codearray[t];
          } else {
            codestr = codestr + '-' + codearray[t];
          }
        }

        let dto = {
          code: codestr,
          parentCode: parentcode.length < codestr.length ? parentcode + '-00' : parentcode,
          name: deneme[q][1],
          key: generateUuid(),
          isDeleted: false,
          isActive: true,
          canDelete: true,
          canDisplay: true,
        };

        newClassification.push(dto);
      }

      const realmName = 'Signum';
      ///////// the process start here

      let cypher = `Match (a:Infra {realm:"${realmName}"})-[:PARENT_OF]->(n:Classification {realm:"${realmName}"}) MERGE (b:${classificationName2}_${language} {code:"${newClassification[0].parentCode}",isActive: true,name:"${classificationName2}",isDeleted:${newClassification[i].isDeleted},canCopied:true,canDelete:false,realm:"${realmName}",isRoot:true,canDisplay:true,language:"${language}"}) MERGE (n)-[:PARENT_OF]->(b)`;
      let data = await this.neo4jService.write(cypher);

      for (let i = 0; i < newClassification.length; i++) {
        let cypher2 = `MATCH (n:${classificationName2}_${language}) where n.code="${newClassification[i].parentCode}" MERGE (b:${classificationName2}_${language} {code:"${newClassification[i].code}",parentCode:"${newClassification[i].parentCode}",name:"${newClassification[i].name}",isDeleted:${newClassification[i].isDeleted},isActive:${newClassification[i].isActive},canDelete:${newClassification[i].canDelete},canDisplay:${newClassification[i].canDisplay},language:"${language}"}) MERGE (n)-[:PARENT_OF]->(b)`;
        let data2 = await this.neo4jService.write(cypher2);
      }
    }
  }

  async importDefaultValuesOfFacilityClassification() {
    const filePath = path.resolve(__dirname.replace('dist', 'src'), 'infra-facility.xlsx');
    const workbook = new exceljs.Workbook();
    const content = await workbook.xlsx.readFile(filePath);

    let classificationNode = await this.neo4jService.findByLabelAndFilters(['Classification'], { realm: 'Signum' });

    let columnLength = content['_worksheets'][1]['_columns'].length;

    for (let i = 0; i < columnLength; i++) {
      let array = content['_worksheets'][1]['_columns'][i].values as Array<string>;

      let [name, language] = array[1].split('_');
      console.log(name, language);
      const mainNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name,
          realm: 'Signum',
          isRoot: true,
          canCopied: true,
          isActive: true,
          language,
        },
        [name + '_' + language],
      );

      for (let index = 2; index < array.length; index++) {
        let [childCode, childValue] = array[index].split(': ');
        console.log(childCode, childValue);
        let node = await this.neo4jService.createNode(
          {
            canDelete: true,
            canDisplay: true,
            isDeleted: false,
            name: childValue,
            code: childCode + (index - 1),
            isActive: true,
            language,
          },
          [name],
        );

        await this.neo4jService.addRelations(node.identity.low, mainNode.identity.low);
      }
      await this.neo4jService.addRelations(mainNode.identity.low, classificationNode[0].get('n').identity.low);
    }
  }
}

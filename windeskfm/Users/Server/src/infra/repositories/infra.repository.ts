/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
const exceljs = require('exceljs');
import * as path from 'path';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { InfraInterface } from 'src/common/interface/infra.interface';
@Injectable()
export class InfraRepository implements InfraInterface {
  constructor(private readonly neo4jService: Neo4jService, private readonly kafkaService: NestKafkaService) {}
  async createConstraints() {
    const neo4Transaction = await this.neo4jService.beginTransaction();
    const constraintArr = [
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Infra) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Root) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:WorkSpaces) ASSERT (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:WorkSpaces) ASSERT (node.key) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:ProjectTypes) ASSERT (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:ProjectTypes) ASSERT (node.key) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Features) ASSERT (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Features) ASSERT (node.key) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:User) ASSERT (node.referenceId) IS UNIQUE',

      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Classification) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:LanguageMain) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:EmployeeMain) ASSERT  (node.realm) IS UNIQUE',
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
  async create() {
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
      const usersNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'Users',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Users'],
      );
      const groupsNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'Groups',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Groups'],
      );
      const cronJobsNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'CronJobs',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['CronJobs'],
      );

      const workSpaceGroupsNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'WorkSpaceGroups',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['WorkSpaceGroups'],
      );
      const folderGroupsNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'FolderGroups',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['FolderGroups'],
      );

      const projectGroupsNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'ProjectGroups',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['ProjectGroups'],
      );
      const applicationGroupsNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'ApplicationGroups',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['ApplicationGroups'],
      );

      const decisionModelNotationsNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'DecisionModelNotations',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['DecisionModelNotations'],
      );

      const rolesNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'Roles',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Roles'],
      );

      //note main roles
      const mainRolesNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'MainRolesNode',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['MainRolesNode'],
      );

      //note composite roles
      const compositeRolesNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'CompositeRolesNode',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['CompositeRolesNode'],
      );

      //? create

      const createFaultTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'CreateFault001',
          displayName: 'CreateFault',
          code: 'Fault001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const createMaintenanceTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'CreateMaintenance001',
          displayName: 'CreateMaintenance',
          code: 'Maintenance001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const createIssueTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'CreateIssue001',
          displayName: 'CreateIssue',
          code: 'Issue001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const createMaterialRequestTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'CreateMaterialRequest001',
          displayName: 'CreateMaterialRequest',
          code: 'MaterialRequest001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const createSupportTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'CreateSupport001',
          displayName: 'CreateSupport',
          code: 'Support001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      //! Delete

      const deleteFaultTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'DeleteFault001',
          displayName: 'DeleteFault',
          code: 'Fault001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const deleteMaintenanceTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'DeleteMaintenance001',
          displayName: 'DeleteMaintenance',
          code: 'Maintenance001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const deleteIssueTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'DeleteIssue001',
          displayName: 'DeleteIssue',
          code: 'Issue001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const deleteMaterialRequestTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'DeleteMaterialRequest001',
          displayName: 'DeleteMaterialRequest',
          code: 'MaterialRequest001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const deleteSupportTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'DeleteSupport001',
          displayName: 'DeleteSupport',
          code: 'Support001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      //* Update

      const updateFaultTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'UpdateFault001',
          displayName: 'UpdateFault',
          code: 'Fault001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const updateMaintenanceTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'UpdateMaintenance001',
          displayName: 'UpdateMaintenance',
          code: 'Maintenance001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const updateIssueTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'UpdateIssue001',
          displayName: 'UpdateIssue',
          code: 'Issue001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const updateMaterialRequestTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'UpdateMaterialRequest001',
          displayName: 'UpdateMaterialRequest',
          code: 'MaterialRequest001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const updateSupportTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'UpdateSupport001',
          displayName: 'UpdateSupport',
          code: 'Support001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      // todo : view

      const viewFaultTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'ViewFault001',
          displayName: 'ViewFault',
          code: 'Fault001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const viewMaintenanceTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'ViewMaintenance001',
          displayName: 'ViewMaintenance',
          code: 'Maintenance001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const viewIssueTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'ViewIssue001',
          displayName: 'ViewIssue',
          code: 'Issue001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const viewMaterialRequestTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'ViewMaterialRequest001',
          displayName: 'VievMaterialRequest',
          code: 'MaterialRequest001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const viewSupportTaskRoleNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          name: 'ViewSupport001',
          displayName: 'VievSupport',
          code: 'Support001',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          isActive: true,
        },
        ['Role'],
      );

      const classificationNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, name: 'Classification', realm: 'Signum', canCopied: true, isRoot: true },
        ['Classification'],
      );

      const employeeCategoryTR = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isActive: true,
          name: 'Çalışan Kategorisi',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          language: 'tr',
        },
        ['EmployeeCategory_tr'],
      );
      const employeeCategoryEN = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isActive: true,
          name: 'Employee Category',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          language: 'en',
        },
        ['EmployeeCategory_en'],
      );
      const employeeCategoryAR = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isActive: true,
          name: 'Employee Category',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          language: 'ar',
        },
        ['EmployeeCategory_ar'],
      );

      await this.neo4jService.addRelations(employeeCategoryTR.identity.low, classificationNode.identity.low);
      await this.neo4jService.addRelations(employeeCategoryEN.identity.low, classificationNode.identity.low);
      await this.neo4jService.addRelations(employeeCategoryAR.identity.low, classificationNode.identity.low);

      const languagesNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, name: 'Languages', realm: 'Signum', canCopied: true, isRoot: true },
        ['LanguageMain'],
      );

      const languageTR = await this.neo4jService.createNode(
        { isDeleted: false, isActive: true, name: 'Türkçe', realm: 'Signum', canCopied: true, isRoot: true },
        ['Tr', 'Lang'],
      );

      const languageEN = await this.neo4jService.createNode(
        { isDeleted: false, isActive: true, name: 'English', realm: 'Signum', canCopied: true, isRoot: true },
        ['En', 'Lang'],
      );

      const languageAR = await this.neo4jService.createNode(
        { isDeleted: false, isActive: true, name: 'Arabic', realm: 'Signum', canCopied: true, isRoot: true },
        ['Ar', 'Lang'],
      );

      await this.neo4jService.addRelations(languageTR.identity.low, languagesNode.identity.low);
      await this.neo4jService.addRelations(languageEN.identity.low, languagesNode.identity.low);
      await this.neo4jService.addRelations(languageAR.identity.low, languagesNode.identity.low);

      const employeeMainNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isActive: true,
          name: 'EmployeeMain',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
        },
        ['EmployeeMain'],
      );

      await this.neo4jService.addRelations(employeeMainNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(classificationNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(languagesNode.identity.low, infraNode.identity.low);

      await this.neo4jService.addRelations(usersNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(groupsNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(cronJobsNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(decisionModelNotationsNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(workSpaceGroupsNode.identity.low, groupsNode.identity.low);
      await this.neo4jService.addRelations(folderGroupsNode.identity.low, groupsNode.identity.low);
      await this.neo4jService.addRelations(projectGroupsNode.identity.low, groupsNode.identity.low);
      await this.neo4jService.addRelations(applicationGroupsNode.identity.low, groupsNode.identity.low);
      await this.neo4jService.addRelations(rolesNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(mainRolesNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(compositeRolesNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(createFaultTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(deleteFaultTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(updateFaultTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(viewFaultTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(createMaintenanceTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(updateMaintenanceTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(deleteMaintenanceTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(viewMaintenanceTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(createIssueTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(updateIssueTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(deleteIssueTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(viewIssueTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(createMaterialRequestTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(updateMaterialRequestTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(deleteMaterialRequestTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(viewMaterialRequestTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(createSupportTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(updateSupportTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(deleteSupportTaskRoleNode.identity.low, rolesNode.identity.low);
      await this.neo4jService.addRelations(viewSupportTaskRoleNode.identity.low, rolesNode.identity.low);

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

  //sonrdan eklenenler, sıfırdan yaratmalarda sadece yukarıdakileri kullanın.
  async createConstraints1() {
    const neo4Transaction = await this.neo4jService.beginTransaction();
    const constraintArr = [
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:Classification) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:LanguageMain) ASSERT  (node.realm) IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS ON (node:EmployeeMain) ASSERT  (node.realm) IS UNIQUE',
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

    return 'constraints succesfully created';
  }
  async create1() {
    try {
      const realmUniqness = await this.neo4jService.findByLabelAndFilters(['Infra'], { realm: 'Signum' });

      if (realmUniqness.length == 0) {
        throw new HttpException('Infra node not found for signum', 400);
      }
      const infraNode = realmUniqness[0].get('n');
      //create  node with multi or single label

      const classificationNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, name: 'Classification', realm: 'Signum', canCopied: true, isRoot: true },
        ['Classification'],
      );

      const employeeCategoryTR = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isActive: true,
          name: 'Çalışan Kategorisi',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          language: 'tr',
        },
        ['EmployeeCategory_tr'],
      );
      const employeeCategoryEN = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isActive: true,
          name: 'Employee Category',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          language: 'en',
        },
        ['EmployeeCategory_en'],
      );
      const employeeCategoryAR = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isActive: true,
          name: 'Employee Category',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
          language: 'ar',
        },
        ['EmployeeCategory_ar'],
      );

      await this.neo4jService.addRelations(employeeCategoryTR.identity.low, classificationNode.identity.low);
      await this.neo4jService.addRelations(employeeCategoryEN.identity.low, classificationNode.identity.low);
      await this.neo4jService.addRelations(employeeCategoryAR.identity.low, classificationNode.identity.low);

      const languagesNode = await this.neo4jService.createNode(
        { canDelete: false, isDeleted: false, name: 'Languages', realm: 'Signum', canCopied: true, isRoot: true },
        ['LanguageMain'],
      );

      const languageTR = await this.neo4jService.createNode(
        { isDeleted: false, isActive: true, name: 'Türkçe', realm: 'Signum', canCopied: true, isRoot: true },
        ['Tr', 'Lang'],
      );

      const languageEN = await this.neo4jService.createNode(
        { isDeleted: false, isActive: true, name: 'English', realm: 'Signum', canCopied: true, isRoot: true },
        ['En', 'Lang'],
      );

      const languageAR = await this.neo4jService.createNode(
        { isDeleted: false, isActive: true, name: 'Arabic', realm: 'Signum', canCopied: true, isRoot: true },
        ['Ar', 'Lang'],
      );

      await this.neo4jService.addRelations(languageTR.identity.low, languagesNode.identity.low);
      await this.neo4jService.addRelations(languageEN.identity.low, languagesNode.identity.low);
      await this.neo4jService.addRelations(languageAR.identity.low, languagesNode.identity.low);

      const employeeMainNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isActive: true,
          name: 'EmployeeMain',
          realm: 'Signum',
          canCopied: true,
          isRoot: true,
        },
        ['EmployeeMain'],
      );

      await this.neo4jService.addRelations(employeeMainNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(classificationNode.identity.low, infraNode.identity.low);
      await this.neo4jService.addRelations(languagesNode.identity.low, infraNode.identity.low);

      return infraNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
}

import { HttpException, HttpStatus, Inject, Injectable, forwardRef } from '@nestjs/common';

// import { CustomNeo4jError, Neo4jService,RelationDirection } from '@signumtte/sgnm-neo4j';

import { CreateClassificationDto } from '../dto/create-classification.dto';
import { UpdateClassificationDto } from '../dto/update-classification.dto';
import { Classification } from '../entities/classification.entity';
import { CustomTreeError } from 'src/common/const/custom.error.enum';
import {
  Neo4jService,
  library_server_error,
  CustomNeo4jError,
  filterArrayForEmptyString,
  dynamicLabelAdder,
  dynamicFilterPropertiesAdderAndAddParameterKeyNew,
  dynamicFilterPropertiesAdder,
  dynamicNotLabelAdder,
  changeObjectKeyName,
} from '@signumtte/sgnm-neo4j/dist';
import { classificationInterface } from 'src/common/interface/classification.interface';

import { I18NEnums } from 'src/common/const/i18n.enum';
import { WrongClassificationParentExceptions } from 'src/common/badRequestExceptions/bad.request.exception';
import { CustomIfmCommonError } from 'src/common/const/custom-ifmcommon.error.enum';
import { has_children_error, not_unique, wrong_parent_error } from 'src/common/const/custom.error.object';
import { RelationName } from 'src/common/const/relation.name.enum';
import {
  classification_already_exist,
  classification_already_exist_object,
  classification_import_error,
  classification_import_error_object,
  default_error,
} from 'src/common/const/custom.classification.error';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { ClassificationNotFountException } from 'src/common/notFoundExceptions/not.found.exception';
import { LabelCodeDto } from 'src/common/commonDto/label.code.dto';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import { OtherSystemVirtualNode, OtherSystemVirtualNodeOgm, VirtualNode } from 'src/common/baseobject/virtual.node';
import { ConfigService } from '@nestjs/config';
import { OtherSystemVirtualNodeDto } from '../dto/otherSystem.virtualNode.dto';
import { ClassificationModelClass } from '../model/classification.model';
import { OgmService } from 'src/ogm/ogm.service';
import { getCurrentTimeForTimeZone } from 'src/common/func/common.func';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { PenaltyClassificationLabelEnum } from 'src/common/const/classification.enum';
const exceljs = require('exceljs');
const { v4: uuidv4 } = require('uuid');

@Injectable()
export class ClassificationRepository
  extends ClassificationModelClass
  implements classificationInterface<Classification> {
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async getClassificationsByLanguage(header) {
    const { realm, language } = header;
    const root_node = await this.neo4jService.findByLabelAndFilters(
      [Neo4jLabelEnum.CLASSIFICATION],
      { isDeleted: false, isCanceled: false, realm: realm },
      [],
    );
    if (!root_node) {
      throw new ClassificationNotFountException(realm);
    }

    const root_id = root_node[0].get('n').identity.low;
    const _id = root_node[0].get('n').identity;
    const root_labels = root_node[0].get('n').labels;

    const firstNodes = await this.neo4jService.findChildrensByIdAndFilters(
      root_id,
      root_labels,
      { isDeleted: false, isCanceled: false },
      [],
      { isDeleted: false, isCanceled: false },
      RelationName.PARENT_OF,
      { isDeleted: false, isCanceled: false },
      1,
    );

    let lbls = firstNodes.map((item) => {
      const lbl = item.get('children').labels.map((item1) => {
        if (item1.endsWith('_' + language)) {
          return item1;
        }
      });
      if (lbl[0] != undefined && lbl[0] != null) {
        return lbl[0];
      }
    });
    lbls = lbls.filter((item) => {
      if (item != undefined) {
        return item;
      }
    });
    let labels = [...new Set(lbls)];
    let root = { root: { parent_of: [], root_id, _id, ...root_node[0]['_fields'][0].properties } };
    for (let i = 0; i < labels.length; i++) {
      let node = await this.neo4jService.findByLabelAndFiltersWithTreeStructure(
        [labels[i].toString()],
        { realm: realm, isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
      );
      if (node['root']['properties'] != null) {
        node['root']['properties']['_id'] = node['root']['identity'];
        root.root.parent_of.push(node['root']['properties']);
      } else {
        root.root.parent_of.push(node['root']);
      }
    }
    root = await this.neo4jService.changeObjectChildOfPropToChildren(root);
    return root;
  }

  async getAClassificationByRealmAndLabelNameAndLanguage(labelCodeDto: LabelCodeDto, header, roles?:any) {
    try {
      
      const { realm, language } = header;
      const { label, code, selectedKey, selectedKeys,
          filteredKeys, taskType, criter
         } = labelCodeDto;

      const root_node = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.CLASSIFICATION],
        { isDeleted: false, isCanceled: false, realm: realm },
        [],
      )

      let isHelpDeskUser = false; 
      if (roles && roles?.length > 0) {
        let helpDesk = roles?.filter(item => (item =='helpdesk_user' || item =='helpdesk_manager'));
        if (helpDesk && helpDesk?.length > 0) {
            isHelpDeskUser = true
        } 
      }



      let root = { root: { parent_of: [], ...root_node[0]['_fields'][0].properties } };
      let node = await this.neo4jService.findByLabelAndFiltersWithTreeStructure(
        [label[0] + '_' + language],
        { realm: realm, isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isDeleted: false, isCanceled: false, isActive: true},
      );

      root.root.parent_of.push(node['root']);
      root = await this.neo4jService.changeObjectChildOfPropToChildren(root);
      let selectedNode;
      if (code != undefined) {
        selectedNode = await this.neo4jService.findChildrensByLabelsAndFilters(
          [label[0] + '_' + language],
          { isDeleted: false, isCanceled: false, isActive: true },
          [],
          { isDeleted: false, isCanceled: false, isActive: true, language, code },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );
        if (selectedNode.length > 0) {
          root['selectedNode'] = selectedNode[0].get('children').properties.key;
        }
      }


      let filteredNodes = []
      if (taskType && taskType != "Issue001") {
        if (label[0]=='RootCause') {
              filteredNodes = root?.root['children'][0]['children'].map((item) => {
         
               if ( !item.isHelpDeskRootCause ) {
                return item;
               }
          });
          filteredNodes = filteredNodes?.filter(f => f != undefined);
        }
      }
      else {
       if (!criter) {

        if (filteredKeys && filteredKeys?.length > 0 && label[0]=='RootCause') {
         filteredNodes = root?.root['children'][0]['children'].map((item) => {
         let filteredKey = filteredKeys?.filter(item1 => item1 == item.key ); 
         if ((filteredKey && filteredKey?.length > 0) ||  (isHelpDeskUser && item.isHelpDeskRootCause) ) {
           return item;
         }
        });
        filteredNodes = filteredNodes?.filter(f => f != undefined);
        delete root?.root['children'][0]['children'];
        root.root['children'][0]['children'] = filteredNodes
      }
      else if ((!filteredKeys || filteredKeys?.length == 0) && label[0]=='RootCause') {

        if (isHelpDeskUser) {
            filteredNodes = root?.root['children'][0]['children'].map((item) => {
            if (item.isHelpDeskRootCause ) {
              return item;
            }
          
          });
        }
        else {
          filteredNodes = [];
        }
          

          filteredNodes = filteredNodes?.filter(f => f != undefined);
          delete root?.root['children'][0]['children'];
          root.root['children'][0]['children'] = filteredNodes
        } 
      }
      else {

        if (filteredKeys && filteredKeys?.length > 0 && label[0]=='RootCause') {
         filteredNodes = root?.root['children'][0]['children'].map((item) => {
         let filteredKey = filteredKeys?.filter(item1 => item1 == item.key) ;
          if ((filteredKey && filteredKey?.length > 0) || (isHelpDeskUser && item.isHelpDeskRootCause) ) {
              return item;
          }
        });
        filteredNodes = filteredNodes?.filter(f => f != undefined);
        delete root?.root['children'][0]['children'];
        root.root['children'][0]['children'] = filteredNodes
      }
      else if ((!filteredKeys || filteredKeys?.length == 0) && label[0]=='RootCause') {

          filteredNodes = root?.root['children'][0]['children'].map((item) => {
 
              return item;
            
          });

          filteredNodes = filteredNodes?.filter(f => f != undefined);
          delete root?.root['children'][0]['children'];
          root.root['children'][0]['children'] = filteredNodes
        } 

      }
    }


      



      return root;
    } catch (error) {
      throw error;
    }
  }

  // mobil // kodun düzenlenmesi gerekiyor
  async getRequestTypeWithTaskCount(header) {
    try {
      const { user, realm, language } = header;
      const label = ['RequestType'];
      const root_node = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.CLASSIFICATION],
        { isDeleted: false, isCanceled: false, realm: realm },
        [],
      );
      let root = {
        root: { parent_of: [], ...root_node[0]['_fields'][0].properties },
      };
      let node = await this.neo4jService.findByLabelAndFiltersWithTreeStructure(
        [label[0] + '_' + language],
        { realm: realm, isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isDeleted: false, isCanceled: false, isActive: true },
      );
      root.root.parent_of.push(node['root']);
      root = await this.neo4jService.changeObjectChildOfPropToChildren(root);

      const travelTree = async (root) => {
        let count = 0;
        const tasksLength = await this.neo4jService.read(
          `match (n:RequestType{isDeleted:false, isCanceled:false})<-[:REQUESTTYPE{isDeleted:false, isCanceled:false}]-(t:Task{isDeleted:false, isCanceled:false}) where id(n)=${root._id.toInt()} match(t)-[:CURRENT_STATE{ isDeleted:false, isCanceled:false, hasDone: false }]->(s:State{ isDeleted:false, isCanceled:false }) match (s)-[:WILL_ASSIGN_TO{ isDeleted:false, isCanceled:false }]-(g:UserGroup{isDeleted:false, isCanceled:false}) match(g)-[:HAS_MEMBER]->(u:User{ isDeleted:false, isCanceled:false }) where u.referenceId='${user.id
          }' return count(t) as length`,
        );
        count += tasksLength.records.length > 0 ? tasksLength.records[0].get('length').toInt() : 0;
        if (root.children) {
          root.children = await Promise.all(
            root.children.map(async (item) => {
              const child = await travelTree(item);
              if (child) {
                count += child.taskCount;
              }
              return child;
            }),
          );
        }

        return {
          id: root._id.toInt(),
          name: root.name,
          taskCount: count,
          children: root.children,
        };
      };

      return travelTree(root.root.children[0]);
    } catch (error) {
      throw error;
    }
  }

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  // async setIsActiveFalseOfClassificationAndItsChild(idLabel: IdentifierLabelDto, header) {
  //   const { realm, language } = header;
  //   const { identifier: id, label } = idLabel;

  //   await this.neo4jService.updateByIdAndFilter(Number(id), label, { isDeleted:false, isCanceled:false }, [], { isActive: false });

  //   const children = await this.neo4jService.findChildrensByIdAndFilters(
  //     Number(id),
  //     label,
  //     { isDeleted:false, isCanceled:false },
  //     [],
  //     { isDeleted:false, isCanceled:false },
  //     RelationName.PARENT_OF,
  //     { isDeleted:false, isCanceled:false },
  //     1,
  //   );

  //   if (children && children.length > 0) {
  //     await this.neo4jService.updateNodeChildrensByIdAndFilter(
  //       Number(id),
  //       label,
  //       { isDeleted:false, isCanceled:false },
  //       [],
  //       { isDeleted:false, isCanceled:false },
  //       RelationName.PARENT_OF,
  //       { isDeleted:false, isCanceled:false },
  //       '',
  //       [],
  //       { isActive: false },
  //     );
  //   }
  // }
  async setIsActiveTrueOfClassificationAndItsChild(idLabel: IdentifierLabelDto, header) {
    const { realm, authorization, language } = header;
    const { identifier: code, label } = idLabel;

    const classificationNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
      [Neo4jLabelEnum.CLASSIFICATION],
      { isDeleted: false, isCanceled: false, realm },
      label,
      { isDeleted: false, isCanceled: false, code },
      RelationName.PARENT_OF,
      { isDeleted: false, isCanceled: false },
      '',
    );

    let currenLangClassNode;

    if (classificationNodes?.length > 0) {
      for (let i = 0; i < classificationNodes?.length; i++) {
        if (classificationNodes[i].get('children').properties.language == language) {
          currenLangClassNode = classificationNodes[i].get('children');
        }

        await this.neo4jService.updateNodeChildrensByIdAndFilter(
          classificationNodes[0].get('parent').identity.low,
          classificationNodes[0].get('parent').labels,
          { isDeleted: false, isCanceled: false },
          classificationNodes[0].get('children').labels,
          { isDeleted: false, isCanceled: false, code: classificationNodes[0].get('children').properties.code },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
          [],
          { isActive: true },
        );
      }
      await this.classificatioOtherSystemOperations(
        realm,
        authorization,
        currenLangClassNode.identity.low,
        label,
        true,
      );
    }
  }
  async setIsActiveFalseOfClassificationAndItsChild(idLabel: IdentifierLabelDto, header) {
    const { realm, authorization, language } = header;
    const { identifier: code, label } = idLabel;

    const classificationNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
      [Neo4jLabelEnum.CLASSIFICATION],
      { isDeleted: false, isCanceled: false, realm },
      label,
      { isDeleted: false, isCanceled: false, code },
      RelationName.PARENT_OF,
      { isDeleted: false, isCanceled: false },
      '',
    );

    let currenLangClassNode;

    if (classificationNodes?.length > 0) {
      for (let i = 0; i < classificationNodes?.length; i++) {
        if (classificationNodes[i].get('children').properties.language == language) {
          currenLangClassNode = classificationNodes[i].get('children');
        }

        await this.neo4jService.updateNodeChildrensByIdAndFilter(
          classificationNodes[0].get('parent').identity.low,
          classificationNodes[0].get('parent').labels,
          { isDeleted: false, isCanceled: false },
          classificationNodes[0].get('children').labels,
          { isDeleted: false, isCanceled: false, code: classificationNodes[0].get('children').properties.code },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
          [],
          { isActive: false },
        );
      }
      await this.classificatioOtherSystemOperations(
        realm,
        authorization,
        currenLangClassNode.identity.low,
        label,
        false,
      );
    }
  }

  async getClassificationsRootByLabel(label: string, header: any) {
    try {
      const { realm, language } = header;
      const rootNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.CLASSIFICATION],
        {
          realm,
        },
        [label],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      const resultArray = [];

      if (!rootNode.length) {
        return resultArray;
      } else {
        resultArray.push(rootNode[0].get('children'));
        return resultArray;
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findOneByRealm(header) {
    // const {realm} = header;
    // //let node = await this.neo4jService.findByRealmWithTreeStructure(label, realm);
    // let node = await this.neo4jService.findByLabelAndFiltersWithTreeStructure(
    //   ['FacilityStructure'],{"realm":realm, "isDeleted":false},[],{"isDeleted":false, "canDisplay":true}
    // )
    // if (!node) {
    //   throw new ClassificationNotFountException(realm);
    // }
    // node = await this.neo4jService.changeObjectChildOfPropToChildren(node);
    // return node;
  }
  async newOrderNumber(root: any, realm: any, language: string) {
    try {
      const children = await this.neo4jService.findChildrensByIdAndFilters(
        +root.elementId,
        root.labels,
        { isDeleted: false, realm },
        [],
        {
          isDeleted: false,
          language: language
        },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1
      );

      const mappedChildren = children.map(child => child.get("children"))
      const sortIDs = mappedChildren
        .map(child => Number(child.properties.sortID))
        .filter(id => !isNaN(id));
      const maxSortID = sortIDs.length > 0 ? Math.max(...sortIDs) : 0;
      const newSortID = maxSortID + 1;
      return newSortID;
    }
    catch (error) {
      throw new HttpException('Error during newOrderNumber', error);
    }

  }
  async create(createClassificationDtoInput: CreateClassificationDto, header) {
    try {
      const { realm, language, authorization } = header;
      const {labelName, issueRequestType, featureList, proposalName, ...createClassificationDto} = createClassificationDtoInput;
       let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const appLanguages = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.LANGUAGES],
        { isDeleted: false, isCanceled: false, realm },
        [],
        { isDeleted: false, isCanceled: false, realm },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (appLanguages?.length == 0) {
        throw new HttpException('Application languages not found', HttpStatus.NOT_FOUND);
      }
      const languages = appLanguages.map((lang) => {
        return lang.get('children').properties.name;
      });

      function assignDtoPropToEntity(entity, dto) {
        Object.keys(dto).forEach((element) => {
          if (element != 'parentId' && element != 'parentKey') {
            entity[element] = dto[element];
          }
        });
        entity['language'] = language;
        return entity;
      }
      const classification = new Classification();
      const root = await this.neo4jService.findByIdAndFilters(Number(createClassificationDto['parentId']),
        [],
        {
          isDeleted: false
        },)

      const newSortID = await this.newOrderNumber(root, realm, language);
      createClassificationDto.sortID = newSortID;

      const classificationObject = assignDtoPropToEntity(classification, createClassificationDto);
      let value;

      if (root['labels'][0] === Neo4jLabelEnum.CLASSIFICATION && root['properties'].realm == realm) {
        const mainNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
          [Neo4jLabelEnum.CLASSIFICATION],
          { isDeleted: false, isCanceled: false, realm },
          [],
          { isDeleted: false, isCanceled: false, language },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );
        //Uniqness control between  main nodes name
        mainNodes.forEach((item) => {
          if (item.get('children')?.labels?.includes(labelName)) {
             throw new HttpException(not_unique({ val: labelName }), 400);
          }
          if (item.get('children').properties.name == classificationObject.name) {
            throw new HttpException(not_unique({ val: classificationObject.name }), 400);
          }
        });

        const sameCode = await this.neo4jService.findChildrensByLabelsAndFilters(
          [Neo4jLabelEnum.CLASSIFICATION],
          { isDeleted: false, isCanceled: false, realm },
          [],
          { isDeleted: false, isCanceled: false, code: classificationObject?.code, language },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );

        //Code uniqness control
        if (sameCode?.[0] && sameCode?.[0].get('children')?.properties?.code) {
          throw new HttpException(not_unique({ val: classificationObject.code }), 400);
        }
        value = await this.neo4jService.createNode(classificationObject, [labelName]);
        
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          Number(createClassificationDto['parentId']),
          [],
          { isDeleted: false, isCanceled: false },
          value['identity'].low,
          [],
          { isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          RelationDirection.RIGHT,
        );
      } else {
        const sameCode = await this.neo4jService.findChildrensByLabelsAndFilters(
          [Neo4jLabelEnum.CLASSIFICATION],
          { isDeleted: false, isCanceled: false, realm },
          [],
          { isDeleted: false, isCanceled: false, code: classificationObject.code, language },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );

        //Code uniqness control
        if (sameCode?.[0] && sameCode?.[0].get('children')?.properties?.code) {
          throw new HttpException(not_unique({ val: classificationObject.code }), 400);
        }


       


         

            const subNodes = await this.neo4jService.findChildrensByIdAndFilters(
             Number(createClassificationDto['parentId']),
              [],
              {isDeleted: false, isCanceled: false },
              [],
              { isDeleted: false, isCanceled: false},
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              1
            );

            //Uniqness control between  main nodes name
          //   //TASK NO : CMMS-2305
          // subNodes.forEach((item) => {
          //   if (
          //     item?.get('children')?.properties?.name == classificationObject?.name
          //     &&
          //     item?.get('children')?.properties?.code != classificationObject?.code
          //     )
          //    {
          //     throw new HttpException(
          //       not_unique({ val: classificationObject?.name }),
          //       400,
          //     );
          //   }
          // });
             
          


        //const label = classificationObject['labels'][0].split('_')[0];
        const label = labelName;
        delete classificationObject['labels'];

        let labels = [];
        if (label == 'IssueRequestType') {
          labels = [label, 'Penalty']
          // Add featureList property if provided
          if (featureList && featureList.length > 0) {
            classificationObject.featureList = featureList;
          }
        }
        else if (PenaltyClassificationLabelEnum[label]) {
          labels = [PenaltyClassificationLabelEnum[label], 'Penalty']   
        }
        else {
          labels = [label];   
        }
    


        value = await this.neo4jService.createNode(classificationObject, labels);
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          Number(createClassificationDto['parentId']),
          [],
          { isDeleted: false, isCanceled: false },
          value['identity'].low,
          [],
          { isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          RelationDirection.RIGHT,
        );
        
        let rootCauseMainNodeConnectionName = language=='en' ? 'parentOfEnConnection': language=='tr' ? 'parentOfTrConnection':
        language=='ar' ? 'parentOfArConnection': null;


        const isRootCauseFirstLevel = await this.rootCauseModel.find({
            where: { isDeleted: false, isCanceled: false,id: +value['identity'].low },
            selectionSet:`{
                ${rootCauseMainNodeConnectionName} (where: {node:{isDeleted: false, isCanceled: false}, edge:{isDeleted: false, isCanceled: false}}) {
                  edges {
                    node {
                    name
                    }
                  }
                }
            }
            `
         })

         if (label == 'RootCause' && issueRequestType && issueRequestType.length > 0 && 
                          isRootCauseFirstLevel?.[0]?.[rootCauseMainNodeConnectionName]?.edges?.length > 0)  {
            await this.rootCauseModel.update({
              where: { isDeleted: false, isCanceled: false,id: +value['identity'].low},
              
             connect: {
               issueRequestTypes: [{
                  where: {node: {code_IN: issueRequestType, isDeleted: false, isCanceled: false, language} },
                  edge: { isDeleted: false, isCanceled: false, createdAt: currentDateTimeAsUTC, updatedAt: currentDateTimeAsUTC }
               }]
             }  
             });
         }



        if (label=='IssueRequestType' && proposalName) {


           await this.issueRequestTypeModel.update({
              where: { isDeleted: false, isCanceled: false,id: +value['identity'].low},
              
             connect: {
               proposalName: [{
                  where: {node: {key_IN: [proposalName], isDeleted: false, isCanceled: false, language} },
                  edge: { isDeleted: false, isCanceled: false, createdAt: currentDateTimeAsUTC, updatedAt: currentDateTimeAsUTC }
               }]
             }  
             });
          }


        }

      ///////////////////////


      const tree = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        value.identity.low,
        value.identity.labels,
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      let mainClassificationNode;
      let classificationRootNode;
      let otherSystemNodes;
      if (tree?.length > 0) {
        for (let i = 0; i < tree.length; i++) {
          if (
            !tree[i].get('parent').labels.includes(Neo4jLabelEnum.ROOT) &&
            !tree[i].get('parent').labels.includes(Neo4jLabelEnum.CLASSIFICATION) &&
            tree[i].get('parent').properties.realm == realm
          ) {
            mainClassificationNode = tree[i].get('parent');
          }
          if (tree[i].get('parent').labels.includes(Neo4jLabelEnum.CLASSIFICATION)) {
            classificationRootNode = tree[i].get('parent');
          }
        }
        if (mainClassificationNode) {
          otherSystemNodes = await this.neo4jService.findChildrensByIdAndFilters(
            mainClassificationNode.identity.low,
            mainClassificationNode.identity.labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            RelationName.OTHER_SYSTEM_UPDATE,
            { isDeleted: false, isCanceled: false },
            1,
          );

        if (realm == 'IFM') {  
          if (otherSystemNodes?.length > 0) {
            const allLangClasslflcations = await this.neo4jService.findChildrensByIdAndFilters(
              classificationRootNode.identity.low,
              classificationRootNode.labels,
              { isDeleted: false, isCanceled: false },
              value.labels,
              { isDeleted: false, isCanceled: false, code: value.properties.code },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              '',
            );
            let names = [];
            for (let j = 0; j < allLangClasslflcations.length; j++) {
              let name = {
                VariableName: 'name_' + allLangClasslflcations[j].get('children').properties.language,
                Value: allLangClasslflcations[j].get('children').properties.name,
              };
              names.push(name);
            }

            for (let z = 0; z < languages.length; z++) {
              let isLangExists = false;
              for (let k = 0; k < names.length; k++) {
                if (names[k].VariableName.split('_')[1] == languages[z]) {
                  isLangExists = true;
                }
              }
              if (!isLangExists) {
                let name = { VariableName: 'name_' + languages[z], Value: '-' };
                names.push(name)
              };
            }
            const body = {
              ClassificationName: tree[0].get('children').labels[0],
              Id: value.properties.code,
              Names: names,
              isActive: true
            };

            for (let j = 0; j < otherSystemNodes?.length; j++) {
              const addClassificationUrlName = otherSystemNodes[j]?.get('children')?.properties?.url;
              const addClassificationUrl = await this.configService.get(addClassificationUrlName);
              if (value?.properties?.code?.includes('_')) {
                  const n8nusername = await this.configService.get("N8N_USER_NAME");
                  const n8nuserpassword = await this.configService.get("N8N_USER_PASSWORD");
                  const apikey = Buffer.from(`${n8nusername}:${n8nuserpassword}`).toString("base64");
                  const n8nAuth = {
                    "Authorization": `Basic ${apikey}`
                  };
                await this.httpService.post(addClassificationUrl, body,  n8nAuth );
              }
            }
          }
        }
        
        }
      }

      ///////////////////////

      value['properties']['id'] = value['identity'].low;
      const result = { id: value['identity'].low, labels: value['labels'], properties: value['properties'] };

      return result;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomTreeError.NOT_UNIQUE) {
          throw new HttpException(
            { key: I18NEnums.NOT_UNIQUE, args: { val: error.response?.params.val } },
            HttpStatus.BAD_REQUEST,
          );
        } else {
          throw new HttpException({ message: error.response?.message, code: error.response?.code }, error.status);
        }
      } else {
        throw new HttpException(library_server_error, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async classificatioOtherSystemOperations(realm, authorization, _id, label, isActive?) {
    try {
      const appLanguages = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.LANGUAGES],
        { isDeleted: false, isCanceled: false, realm },
        [],
        { isDeleted: false, isCanceled: false, realm },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (appLanguages?.length == 0) {
        throw new HttpException('Application languages not found', HttpStatus.NOT_FOUND);
      }
      const languages = appLanguages.map((lang) => {
        return lang.get('children').properties.name;
      });

      /////////////// OTHRT SYSTEM OPERATIONS ////////////////////

      ///////////////////////

      const tree = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +_id,
        label,
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      let mainClassificationNode;
      let classificationRootNode;
      let otherSystemNodes;
      if (tree?.length > 0) {
        for (let i = 0; i < tree.length; i++) {
          if (
            !tree[i].get('parent').labels.includes(Neo4jLabelEnum.ROOT) &&
            !tree[i].get('parent').labels.includes(Neo4jLabelEnum.CLASSIFICATION) &&
            tree[i].get('parent').properties.realm == realm
          ) {
            mainClassificationNode = tree[i].get('parent');
          }
          if (tree[i].get('parent').labels.includes(Neo4jLabelEnum.CLASSIFICATION)) {
            classificationRootNode = tree[i].get('parent');
          }
        }
        if (mainClassificationNode) {
          otherSystemNodes = await this.neo4jService.findChildrensByIdAndFilters(
            mainClassificationNode.identity.low,
            mainClassificationNode.identity.labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            RelationName.OTHER_SYSTEM_UPDATE,
            { isDeleted: false, isCanceled: false },
            1,
          );

          if (otherSystemNodes?.length > 0) {
            const allLangClasslflcations = await this.neo4jService.findChildrensByIdAndFilters(
              classificationRootNode.identity.low,
              classificationRootNode.labels,
              { isDeleted: false, isCanceled: false },
              label,
              { isDeleted: false, isCanceled: false, code: tree[0].get('children').properties.code },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              '',
            );
            let names = [];
            for (let j = 0; j < allLangClasslflcations.length; j++) {
              let name = {
                VariableName: 'name_' + allLangClasslflcations[j].get('children').properties.language,
                Value: allLangClasslflcations[j].get('children').properties.name,
              };
              names.push(name);
            }

            for (let z = 0; z < languages.length; z++) {
              let isLangExists = false;
              for (let k = 0; k < names.length; k++) {
                if (names[k].VariableName.split('_')[1] == languages[z]) {
                  isLangExists = true;
                }
              }
              if (!isLangExists) {
                let name = { VariableName: 'name_' + languages[z], Value: '-' };
                names.push(name);
              }
            }
            let body;
            if (isActive != undefined) {
              body = {
                ClassificationName: tree[0].get('children').labels[0],
                Id: tree[0].get('children').properties.code,
                Names: names,
                isActive: isActive,
              };
            } else {
              body = {
                ClassificationName: tree[0].get('children').labels[0],
                Id: tree[0].get('children').properties.code,
                Names: names,
              };
            }

            for (let j = 0; j < otherSystemNodes.length; j++) {
              const addClassificationUrl = otherSystemNodes[j].get('children').properties.url;
              try {
                const url = await this.configService.get(addClassificationUrl);
                if (body?.Id?.includes('_')) {
                   const n8nusername = await this.configService.get("N8N_USER_NAME");
                  const n8nuserpassword = await this.configService.get("N8N_USER_PASSWORD");
                  const apikey = Buffer.from(`${n8nusername}:${n8nuserpassword}`).toString("base64");
                  const n8nAuth = {
                    "Authorization": `Basic ${apikey}`
                  };
                  await this.httpService.post(url, body,  n8nAuth );
                }

              }
              catch (error) {
                console.error("Failed to retrieve URL from config service", error);
              }
            }
          }
        }

      }
    } catch (error) { }
  }

  async update(idLabel: IdentifierLabelDto, updateClassificationDtoInput: UpdateClassificationDto, header) {
    const { realm, language, authorization } = header;
    try {
     
      const { identifier: _id, label } = idLabel;
      const updateClassificationDtoWithoutLabelsAndParentId = {};
      const {labelName, issueRequestType, featureList, proposalName, ...updateClassificationDto} = updateClassificationDtoInput;

      Object.keys(updateClassificationDto).forEach((element) => {
        if (element != 'labels' && element != 'parentId' && element != 'updatedAt') {
          updateClassificationDtoWithoutLabelsAndParentId[element] = updateClassificationDto[element];
        }
      });

      const parentNode = await this.neo4jService.getParentByIdAndFilters(
        +_id,
        label,
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (parentNode) {
        if (
          parentNode.get('parent').labels.includes(Neo4jLabelEnum.CLASSIFICATION) &&
          parentNode.get('parent')['properties'].realm == realm
        ) {
          const mainNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.CLASSIFICATION],
            { isDeleted: false, isCanceled: false, realm },
            [],
            { isDeleted: false, isCanceled: false, language },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );
          //Uniqness control between  main nodes name
          mainNodes.forEach((item) => {
            if (
              item.get('children').properties.name == updateClassificationDtoWithoutLabelsAndParentId['name'] 
              &&
              ((item.get('children').properties.code && 
              updateClassificationDtoWithoutLabelsAndParentId?.['code'] && 
              item.get('children').properties.code != updateClassificationDtoWithoutLabelsAndParentId?.['code']) ||
               (
                _id != item.get('children').identity.low
               ))
              )
             {
              throw new HttpException(
                not_unique({ val: updateClassificationDtoWithoutLabelsAndParentId['name'] }),
                400,
              );
            }
          });

          // const sameCode = await this.neo4jService.findChildrensByLabelsAndFilters(
          //   [Neo4jLabelEnum.CLASSIFICATION],
          //   { isDeleted: false, isCanceled: false, realm },
          //   [],
          //   {
          //     isDeleted: false,
          //     isCanceled: false,
          //     code: updateClassificationDtoWithoutLabelsAndParentId['code'],
          //     language,
          //   },
          //   RelationName.PARENT_OF,
          //   { isDeleted: false, isCanceled: false },
          //   '',
          // );
          //Code uniqness control
          // if (sameCode.length) {
          //   sameCode.forEach((item) => {
          //     if (
          //       item.get('children').identity.low != +_id &&
          //       item.get('children').properties.code == updateClassificationDtoWithoutLabelsAndParentId?.['code']
          //     ) {
          //       throw new HttpException(
          //         not_unique({ val: updateClassificationDtoWithoutLabelsAndParentId['code'] }),
          //         400,
          //       );
          //     }
          //   });
          // }
        } else {
          
          const mainNode = await this.neo4jService.getParentByIdAndFilters(
            +_id,
            [],
            { isDeleted: false, isCanceled: false },
            [],
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1
          );
          if (mainNode?.length > 0) {

            const subNodes = await this.neo4jService.findChildrensByIdAndFilters(
              mainNode.get('parent').identity.low,
              mainNode.get('parent').labels,
              { isDeleted: false, isCanceled: false },
              [],
              { isDeleted: false, isCanceled: false},
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              1
            );

            //Uniqness control between  main nodes name
          // subNodes.forEach((item) => {
          //   if (
          //     item.get('children').properties.name == updateClassificationDtoWithoutLabelsAndParentId['name'] 
          //     &&
          //     item.get('children').properties.code != updateClassificationDtoWithoutLabelsAndParentId?.['code']
          //     )
          //    {
          //     throw new HttpException(
          //       not_unique({ val: updateClassificationDtoWithoutLabelsAndParentId['name'] }),
          //       400,
          //     );
          //   }
          // });
             
          }

          
          // const sameCode = await this.neo4jService.findChildrensByLabelsAndFilters(
          //   [Neo4jLabelEnum.CLASSIFICATION],
          //   { isDeleted: false, isCanceled: false, realm },
          //   [],
          //   {
          //     isDeleted: false,
          //     isCanceled: false,
          //     code: updateClassificationDtoWithoutLabelsAndParentId['code'],
          //     language,
          //   },
          //   RelationName.PARENT_OF,
          //   { isDeleted: false, isCanceled: false },
          //   '',
          // );
          // //Code uniqness control
          // if (sameCode.length) {
          //   sameCode.forEach((item) => {
          //     if (
          //       item.get('children').identity.low != +_id &&
          //       item.get('children').properties.code == updateClassificationDtoWithoutLabelsAndParentId?.['code']
          //     ) {
          //       throw new HttpException(
          //         not_unique({ val: updateClassificationDtoWithoutLabelsAndParentId['code'] }),
          //         400,
          //       );
          //     }
          //   });
          // }
        }
      } 

      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      // let modelName =
      //   updateClassificationDto?.labels?.[0]?.charAt(0)?.toLowerCase() +
      //   updateClassificationDto?.labels?.[0]?.slice(1) +
      //   'Model';
      // let typeName =
      //   updateClassificationDto?.labels?.[0]?.charAt(0)?.toLowerCase() +
      //   updateClassificationDto?.labels?.[0]?.slice(1) +
      //   's';
      // console.log(modelName);

      // const updatedNode = await this[modelName].update({
      //   where: {
      //     id: +_id,
      //   },
      //   update: {
      //     ...updateClassificationDtoWithoutLabelsAndParentId,
      //     updatedAt: currentDateTimeAsUTC,
      //   },
      // });


      const {code,labels, updatedAt, ...upd} = updateClassificationDto;


      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        +_id,
        label,
        { isDeleted: false, isCanceled: false },
        [],
        { ...upd, ...(featureList && { featureList }), updatedAt: currentDateTimeAsUTC },
      )

      

      await this.classificatioOtherSystemOperations(realm, authorization, _id, label);

      // const result = {
      //   id: updatedNode[typeName]?.[0]?.id,
      //   labels: updatedNode[typeName]?.[0]?.labels,
      //   properties: updatedNode[typeName]?.[0],
      // };


       if (label?.includes('RootCause')) {

        let rootCauseMainNodeConnectionName = language=='en' ? 'parentOfEnConnection': language=='tr' ? 'parentOfTrConnection':
        language=='ar' ? 'parentOfArConnection': null;


        const isRootCauseFirstLevel = await this.rootCauseModel.find({
            where: { isDeleted: false, isCanceled: false,id: +_id },
            selectionSet:`{
                ${rootCauseMainNodeConnectionName} (where: {node:{isDeleted: false, isCanceled: false}, edge:{isDeleted: false, isCanceled: false}}) {
                  edges {
                    node {
                    name
                    }
                  }
                }

                issueRequestTypesConnection (where: {node:{isDeleted: false, isCanceled: false, language:"${language}"}, edge:{isDeleted: false, isCanceled: false}}) {
                  edges {
                    node {
                     code
                    }
                  }
                }
            }
            `
         })

         if (issueRequestType && issueRequestType.length > 0 && isRootCauseFirstLevel?.[0]?.[rootCauseMainNodeConnectionName]?.edges?.length > 0)  {
           const existingIssueRequestTypes = isRootCauseFirstLevel?.[0]?.issueRequestTypesConnection?.edges?.map(e => e.node.code) || undefined;

            await this.rootCauseModel.update({
              where: { isDeleted: false, isCanceled: false,id: +_id},

             ...(existingIssueRequestTypes && {
                
                update: {
                  issueRequestTypes: [{
                     where: { node: { code_IN: existingIssueRequestTypes.filter(x => !issueRequestType.includes(x)), isDeleted: false, isCanceled: false, language} },
                     update: {

                      edge: {isDeleted: true,  updatedAt: currentDateTimeAsUTC}
                     }
                  }]
                }
             }), 

            

              
             connect: {
               issueRequestTypes: [{
                  where: {node: {code_IN: issueRequestType.filter(x => !existingIssueRequestTypes.includes(x)), isDeleted: false, isCanceled: false, language} },
                  edge: { isDeleted: false, isCanceled: false, createdAt: currentDateTimeAsUTC, updatedAt: currentDateTimeAsUTC },
                  overwrite: false
               }]
             }  
             });
         }

       }


       if (label?.includes('IssueRequestType') && proposalName) {

        // let rootCauseMainNodeConnectionName = language=='en' ? 'parentOfEnConnection': language=='tr' ? 'parentOfTrConnection':
        // language=='ar' ? 'parentOfArConnection': null;


        const issueRequestTypeNode = await this.issueRequestTypeModel.find({
            where: { isDeleted: false, isCanceled: false,id: +_id },
            selectionSet:`{
                proposalNameConnection (where: {node:{isDeleted: false, isCanceled: false}, edge:{isDeleted: false, isCanceled: false}}) {
                  edges {
                    node {
                    name
                    key
                    code
                    }
                  }
                }

            }
            `
         })

         if ( issueRequestTypeNode?.[0]?.proposalNameConnection?.edges?.length > 0)  {
           const existingProposalName = issueRequestTypeNode?.[0]?.proposalNameConnection?.edges?.map(e => e.node.key) || undefined;

            await this.issueRequestTypeModel.update({
              where: { isDeleted: false, isCanceled: false,id: +_id},

             ...(existingProposalName?.length > 0 && {
                
                update: {
                  proposalName: [{
                     where: { node: { key_IN: existingProposalName.filter(x => proposalName != x), isDeleted: false, isCanceled: false, language} },
                     update: {

                      edge: {isDeleted: true,  updatedAt: currentDateTimeAsUTC}
                     }
                  }]
                }
             }), 

            

              
             connect: {
               proposalName: [{
                  where: {node: {key_IN: [proposalName],  isDeleted: false, isCanceled: false, language} },
                  edge: { isDeleted: false, isCanceled: false, createdAt: currentDateTimeAsUTC, updatedAt: currentDateTimeAsUTC },
                  overwrite: false
               }]
             }  
             });
         }
         else {

           await this.issueRequestTypeModel.update({
              where: { isDeleted: false, isCanceled: false,id: +_id},
              
             connect: {
               proposalName: [{
                  where: {node: {key_IN: [proposalName], isDeleted: false, isCanceled: false, language} },
                  edge: { isDeleted: false, isCanceled: false, createdAt: currentDateTimeAsUTC, updatedAt: currentDateTimeAsUTC }
               }]
             }  
             });

         }

       }



      const result = {
        id: updatedNode.elementId,
        labels: updatedNode.labels,
        properties: updatedNode.properties,
      };

      return result;
    } catch (error) {
      if (error.response?.code == CustomTreeError.HAS_CHILDREN) {
        throw new HttpException({ key: I18NEnums.NODE_HAS_CHILD, args: { name: realm } }, HttpStatus.BAD_REQUEST);
      } else if (error.response?.code == CustomTreeError.NOT_UNIQUE) {
        throw new HttpException(
          { key: I18NEnums.NOT_UNIQUE, args: { val: error.response?.params.val } },
          HttpStatus.BAD_REQUEST,
        );
      } else {
        throw new HttpException({ key: I18NEnums.NODE_NOT_FOUND, args: { name: realm } }, HttpStatus.BAD_REQUEST);
      }
    }
  }

  //NEO4J REVISED
  async delete(_id: string, label: string[], realm: string, language: string, authorization) {
    try {


      const children = await this.neo4jService.findChildrensByIdAndFilters(
        Number(_id),
        Array.isArray(label) ? label : [label],
        {},
        [],
        { isDeleted: false },
        'PARENT_OF',
        { isDeleted: false },
        1,
      );

      if (children && children.length == 0) {
        let deletedNode = await this.neo4jService.updateByIdAndFilter(
          +_id,
          Array.isArray(label) ? label : [label],
          { isDeleted: false, canDelete: true },
          [],
          {
            isDeleted: true,
          },
        );



        const tree = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
          +_id,
          Array.isArray(label) ? label : [label],
          { isDeleted: true, isCanceled: false },
          [],
          { isDeleted: false, isCanceled: false },
          [],
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );
        let mainClassificationNode;
        let classificationRootNode;
        let otherSystemNodes;
        let code;

        if (tree?.length > 0) {
          code = tree[0].get('children').properties.code;
          for (let i = 0; i < tree.length; i++) {
            if (
              !tree[i].get('parent').labels.includes(Neo4jLabelEnum.ROOT) &&
              !tree[i].get('parent').labels.includes(Neo4jLabelEnum.CLASSIFICATION) &&
              tree[i].get('parent').properties.realm == realm
            ) {
              mainClassificationNode = tree[i].get('parent');
            }
            if (tree[i].get('parent').labels.includes(Neo4jLabelEnum.CLASSIFICATION)) {
              classificationRootNode = tree[i].get('parent');
            }
          }

          if (mainClassificationNode) {
            otherSystemNodes = await this.neo4jService.findChildrensByIdAndFilters(
              mainClassificationNode.identity.low,
              mainClassificationNode.identity.labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false, isCanceled: false },
              RelationName.OTHER_SYSTEM_UPDATE,
              { isDeleted: false, isCanceled: false },
              1,
            );


          if (realm == 'IFM') {
            for (let j = 0; j < otherSystemNodes.length; j++) {
              const addClassificationUrlName = otherSystemNodes[j].get('children').properties.url;
              const addClassificationUrl = await this.configService.get(addClassificationUrlName);
              //   https://windesktest-n8n.ifm.gov.tr/webhook/YYS/addRequestType

              const urlArray = addClassificationUrl.split('/');
              const deleteUrl =  urlArray[0]+ '//'+urlArray[2]+'/'+urlArray[3]+'/dd5fed9d-7230-42b8-b888-eb3966a93617/YYS/delete/requestType/'+code+'/'+language
              //urlArray[4] = "delete"
              //const deleteUrl = urlArray.join('/') + `/${code}/${language}`;

              // const ubDeletedRequesTypes = await this.neo4jService.findChildrensByIdAndFilters (
              //   classificationRootNode.identity.low,
              //   classificationRootNode.labels,
              //   { isDeleted: false, isCanceled: false },
              //   Array.isArray(label) ? label : [label],
              //   { isDeleted: false, isCanceled: false, code },
              //   RelationName.PARENT_OF,
              //   { isDeleted: false, isCanceled: false },
              //   '',
              // )

              // if (!ubDeletedRequesTypes || ubDeletedRequesTypes.length == 0) {    // tüm dillerde bu classification silindi ise bu bilgiyi  YYS ye gönder
              //   await this.httpService.delete(deleteUrl, { authorization });
              // }


              if (code?.includes('_')) {
                console.log("WORKORDER REQUEST TYPE SİLİNMEK İÇİN WINTEGRATON A GÖNDERİLİYOR")

                const n8nusername = await this.configService.get("N8N_USER_NAME");
                const n8nuserpassword = await this.configService.get("N8N_USER_PASSWORD");
                const apikey = Buffer.from(`${n8nusername}:${n8nuserpassword}`).toString("base64");
                const n8nAuth = {
                  "Authorization": `Basic ${apikey}`
                };

                await this.httpService.delete(deleteUrl,  n8nAuth );
                console.log("WORKORDER REQUEST TYPE SİLİNMEK İÇİN WINTEGRATON A GÖNDERİLDİ")
              }
            }
           }
          }
        }
      }

      else {
        throw new HttpException(has_children_error(_id), 400);
      }
    } catch (error) {
      if (error.response?.code == CustomTreeError.HAS_CHILDREN) {
        throw new HttpException({ key: I18NEnums.NODE_HAS_CHILD, args: { name: _id } }, HttpStatus.BAD_REQUEST);
      } else {
        throw new HttpException({ key: I18NEnums.NODE_NOT_FOUND, args: { name: _id } }, HttpStatus.BAD_REQUEST);
      }
    }
  }
  //NEO4J REVISED
  async changeNodeBranch(_id, label, target_parent_id, target_parent_label, header) {
    const a = 0;
    try {
      const { realm, language } = header;
      const new_parent = await this.neo4jService.findByIdAndFilters(
        +target_parent_id,
        target_parent_label,
        { isDeleted: false, isCanceled: false },
        [],
      );
      const node = await this.neo4jService.findByIdAndFilters(+_id, label, { isDeleted: false, isCanceled: false }, []);
      if (new_parent['labels'] && new_parent['labels'].includes('Classification')) {
        throw new HttpException(
          wrong_parent_error({ node1: node['properties'].name, node2: new_parent['properties'].name }),
          400,
        );
      }
      const nodeChilds = await this.neo4jService.findChildrensByIdAndFilters(
        +_id,
        label,
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '', // ????????  1 or ""
      );
      const parent_of_new_parent = await this.neo4jService.getParentByIdAndFilters(
        new_parent['identity'].low,
        target_parent_label,
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (parent_of_new_parent && parent_of_new_parent['_fields'][0]['identity'].low == _id) {
        throw new HttpException(
          wrong_parent_error({ node1: node['properties'].name, node2: new_parent['properties'].name }),
          400,
        );
      }
      for (let i = 0; i < nodeChilds['length']; i++) {
        if (
          parent_of_new_parent &&
          parent_of_new_parent['_fields'][0]['identity'].low == nodeChilds[i]['_fields'][1]['identity'].low
        ) {
          throw new HttpException(
            wrong_parent_error({ node1: node['properties'].name, node2: new_parent['properties'].name }),
            400,
          );
        }
      }

      if (new_parent['labels'] && new_parent['labels'].includes('Classification')) {
        if (node['labels'] && node['labels'].length == 0) {
          throw new HttpException(
            wrong_parent_error({ node1: node['properties'].name, node2: new_parent['properties'].name }),
            400,
          );
        }
      }
      //burada hata verdi
      const old_parent = await this.neo4jService.getParentByIdAndFilters(
        +_id,
        label,
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        //{ isDeleted:false, isCanceled:false },
        {},
        1,
      );
      if (old_parent != undefined) {
        // await this.neo4jService.deleteRelationByIdAndRelationNameWithFilters(
        //   old_parent['_fields'][0]['identity'].low,
        //   {},
        //   +_id,
        //   {},
        //   'PARENT_OF',
        //   RelationDirection.RIGHT,
        // );
        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
          old_parent['_fields'][0]['identity'].low,
          old_parent['_fields'][0].labels,
          { isDeleted: false, isCanceled: false },
          +_id,
          label,
          { isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          { isDeleted: true, isCanceled: false },
          RelationDirection.RIGHT,
        );
      }
      // await this.neo4jService.addRelationByIdAndRelationNameWithFilters(
      //   +target_parent_id,
      //   { isDeleted:false, isCanceled:false, isActive: true },
      //   +_id,
      //   { isDeleted:false, isCanceled:false },
      //   'PARENT_OF',
      //   RelationDirection.RIGHT,
      // );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        +target_parent_id,
        target_parent_label,
        { isDeleted: false, isCanceled: false },
        +_id,
        label,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
    } catch (error) {
      let code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
        if (error.response?.code == CustomIfmCommonError.EXAMPLE1) {
        }
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
          // örnek değişecek
          throw new WrongClassificationParentExceptions(_id, target_parent_id);
        }
      } else if (code >= 9000 && code <= 9999) {
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          throw new WrongClassificationParentExceptions(
            error.response?.params['node1'],
            error.response?.params['node2'],
          );
        }
      } else {
        throw new HttpException('', 500);
      }
    }
  }
  /////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  //NEO4J REVISED
  async findOneNodeByKey(keyLabel: IdentifierLabelDto, header) {
    const { realm, language } = header;
    const { identifier: key, label } = keyLabel;
    try {
      const node = await this.neo4jService.findByLabelAndFilters(
        label,
        { isDeleted: false, isCanceled: false, key: key },
        ['Virtual'],
      );

      if (label.includes('IssueRequestType') ) {
         const cypher = `match(n:IssueRequestType {key:"${key}", isDeleted:false, isCanceled:false})-
         [:REPLACED_WITH {isDeleted:false, isCanceled:false}]->(m:IssueRequestType {isDeleted:false, isCanceled:false}) return n,m`;
         const nodes = await this.neo4jService.read(cypher);
         if (nodes?.['records']?.length > 0 ) {
           node[0]['_fields'][0]['properties']['replacementIssueRequestType']=  nodes?.['records']?.[0]?.['_fields'][1]?.['properties'];
         }
      }

      const result = {
        id: node[0]['_fields'][0]['identity'].low,
        labels: node[0]['_fields'][0]['labels'],
        properties: node[0]['_fields'][0]['properties'],
      };
      return result;
    } catch (error) {
      if (error.response?.code == 5001) {
        throw new HttpException({ key: I18NEnums.NODE_NOT_FOUND, args: { name: key } }, HttpStatus.NOT_FOUND);
      } else {
        throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  //lazyload dealer ?
  async getClassificationByIsActiveStatus(header) {
    // const {realm, language} = header
    // const root_node = await this.neo4jService.findByLabelAndFilters(
    //   ['Classification'],
    //   { isDeleted:false, isCanceled:false, realm: realm },
    //   [],
    // );
    // const root_id = root_node[0]['_fields'][0]['identity'].low;
    // const _id = root_node[0]['_fields'][0]['identity'];
    // const firstNodes = await this.neo4jService.findChildrensByIdOneLevel(
    //   root_id,
    //   { isDeleted:false, isCanceled:false },
    //   [],
    //   { isDeleted:false, isCanceled:false, isActive: true },
    //   'PARENT_OF',
    // );
    // let lbls = firstNodes.map((item) => {
    //   if (item['_fields'][1]['labels'][0] && item['_fields'][1]['labels'][0].endsWith('_' + language)) {
    //     return item['_fields'][1]['labels'][0];
    //   }
    // });
    // lbls = lbls.filter((item) => {
    //   if (item != undefined) {
    //     return item;
    //   }
    // });
    // let labels = [...new Set(lbls)];
    // let root = { root: { parent_of: [], root_id, _id, ...root_node[0]['_fields'][0].properties } };
    // for (let i = 0; i < labels.length; i++) {
    //   let node = await this.neo4jService.findByLabelAndFiltersWithTreeStructure(
    //     [labels[i].toString()],
    //     { realm: realm, isDeleted:false, isCanceled:false },
    //     [],
    //     { isDeleted:false, isCanceled:false, isActive: true },
    //   );
    //   if (node['root']['properties'] != null) {
    //     node['root']['properties']['_id'] = node['root']['identity'];
    //     root.root.parent_of.push(node['root']['properties']);
    //   } else {
    //     root.root.parent_of.push(node['root']);
    //   }
    // }
    // root = await this.neo4jService.changeObjectChildOfPropToChildren(root);
    // return root;
  }

  async findChildrenByFacilityTypeNode(language: string, realm: string, typename: string) { }

  //berkay
  async addAClassificationFromExcel(file: Express.Multer.File, header) {
    try {
      const { realm, language } = header;
      let data;
      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();
      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(1);
        data = firstSheet.getColumn(1).values.filter((e) => e != null);
      });
      let label = await data[0].replaceAll(' ', '_');
      let checkClassification = await this.neo4jService.findByLabelAndFilters([`${label}_${language}`], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });
      if (checkClassification.length == 0) {
        let params = {
          isRoot: true,
          isActive: true,
          name: label,
          isDeleted: false,
          isCanceled: false,
          key: generateUuid(),
          canDelete: true,
          realm: realm,
          canDisplay: true,
          language: language,
        };
        let labels = [label + '_' + language];
        let node = await this.neo4jService.createNode(params, labels);

        let parent = await this.neo4jService.findChildrensByLabelsOneLevel(
          ['Root'],
          { isDeleted: false, isCanceled: false, realm: realm },
          ['Classification'],
          { isDeleted: false, isCanceled: false, realm: realm },
        );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          parent[0]['_fields'][1]['identity'].low,
          [],
          {},
          node['identity'].low,
          [],
          {},
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          RelationDirection.RIGHT,
        );

        for (let i = 1; i < data.length; i++) {
          function key2() {
            return uuidv4();
          }
          let params = {
            name: data[i],
            key: key2(),
            isActive: true,
            isDeleted: false,
            isCanceled: false,
            canDelete: true,
            canDisplay: true,
            language: language,
            code: data[0] + i,
          };
          let labels = [data[0]];
          let node = await this.neo4jService.createNode(params, labels);
          let parent = await this.neo4jService.findByLabelAndFilters(
            [data[0] + '_' + language],
            { isDeleted: false, isCanceled: false },
            [],
          );
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            parent[0]['_fields'][0]['identity'].low,
            [],
            {},
            node['identity'].low,
            [],
            {},
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );
        }
      } else {
        throw new HttpException(classification_already_exist_object(), 400);
      }
      
      return { success: true, message: 'Classification imported successfully' };
    } catch (error) {
      console.error('Error in addAClassificationFromExcel:', error);
      if (error?.response?.code === 10001) {
        throw new classification_already_exist();
      } else if (error?.response?.code === 10002) {
        throw new classification_import_error();
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  //berkay - düzeltildi
  async addAClassificationWithCodeFromExcel(file: Express.Multer.File, realm: string, language: string) {
    try {
      let data = [];
      let columnName;
      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();

      await workbook.xlsx.load(buffer).then(function async(book) {
          const firstSheet = book.getWorksheet(1);
          data = firstSheet?.getColumn(1).values.filter((e) => e != null);
      });
      columnName = data.shift();

      let label = await columnName.replaceAll(' ', '_');

      let checkClassification = await this.neo4jService.findByLabelAndFilters([`${label}_${language}`], {
        realm,
        isDeleted: false,
      });

      let classificationArray = [];

      for (let i = 0; i < data.length; i++) {
        const [first, ...rest] = data[i].split(new RegExp(/:/g));
        let arr = [first, rest.join(': ')];

        classificationArray.push(arr);
      }

      for (let i = 0; i < classificationArray.length; i++) {
        classificationArray[i][0] = classificationArray[i][0].replace(/ /g, '-');
      }
      let collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

      classificationArray.sort(collator.compare[0]);
      let newClassification = [];
      let codearray = [];
       let success=0;
        let unsucces=0
        let total = 0
        let unsuccescodes = "";
      for (let q = 0; q < classificationArray.length; q++) {
       
        let parentcode = classificationArray[q][0].split('-').slice(0, -1).join('-');
        let codestr = classificationArray[q][0];
       
        let dto = {
          code: codestr,
          parentCode: parentcode,
          name: classificationArray[q][1],
          key: generateUuid(),
          isDeleted: false,
          isActive: true,
          canDelete: true,
          canDisplay: true,
          isCanceled: false,
        };
        newClassification.push(dto);
      }
      ///// the process start here

      
      let lbls = [label + '_' + language];

      let mainNode = null;

      if(checkClassification.length == 0)
      {
        let params = {
          code: newClassification[0].parentCode,
          name: columnName,
          isDeleted: false,
          canCopied: true,
          canDelete: false,
          realm: realm,
          isRoot: true,
          canDisplay: true,
          key: generateUuid(),
          isActive: true,
          language: language,
          isCanceled: false,
        };
        
       try {
         let node = await this.neo4jService.createNode(params, lbls);
        mainNode = node;

        let parent = await this.neo4jService.findChildrensByLabelsOneLevel(
          ['Root'],
          { isDeleted: false, realm: realm },
          ['Classification'],
          { isDeleted: false, realm: realm },
        );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          parent[0]['_fields'][1]['identity'].low,
          [''],
          {},
          node['identity'].low,
          [''],
          {},
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          RelationDirection.RIGHT,
        );
        success++
       } 
       catch (e1){
        unsucces++
        unsuccescodes = unsuccescodes+' ,'+params?.code;
        console.log("============== code", params?.code)
       }
       
      }else{
        mainNode = checkClassification[0]['_fields'][0]
      }

      for (let i = 0; i < newClassification.length; i++) {
        let params = {
          code: newClassification[i].code,
          parentCode: newClassification[i].parentCode,
          name: newClassification[i].name,
          isDeleted: newClassification[i].isDeleted,
          isActive: newClassification[i].isActive,
          canDelete: newClassification[i].canDelete,
          key: generateUuid(),
          canDisplay: newClassification[i].canDisplay,
          language: language,
          isCanceled: false,
        };

        const sameCode = await this.neo4jService.findChildrensByLabelsAndFilters(
          [Neo4jLabelEnum.CLASSIFICATION],
          { isDeleted: false, realm },
          [],
          { isDeleted: false, code: newClassification[i].code, language },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );

        //Code uniqness control
        if (sameCode[0] && sameCode[0].get('children').properties.code == newClassification[i].code) {
          // throw new HttpException(not_unique({ val: newClassification[i].code }), 400);
          continue;
        }
       try{

        let labels = [label];
        let node = await this.neo4jService.createNode(params, labels);
        let parent = null;
        if(newClassification[i].parentCode){
          let parentData = await this.neo4jService.findByLabelAndFilters(
            [],
            { isDeleted: false, code: newClassification[i].parentCode, language: language, isCanceled: false },
            [],
          );
          parent = parentData.length > 0 ? parentData[0]['_fields'][0] : null;
        }else{
          parent = mainNode;
        }

        if(parent == null || parent == undefined){
          // parent not found, skip this node
          continue;
        }

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          parent['identity'].low,
          [''],
          {},
          node['identity'].low,
          [''],
          {},
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          RelationDirection.RIGHT,
        );
        success++
        // await this.neo4jService.addRelationByIdAndRelationNameWithoutFilters(
        //   parent[0]['_fields'][0]['identity'].low,
        //   node['identity'].low,
        //   'PARENT_OF',
        //   RelationDirection.RIGHT,
        // );
      }
      catch(e2)  {
        unsucces++
        unsuccescodes = unsuccescodes+' ,'+params?.code;
         console.log("============== code", params?.code)
      }
       total++
       if (total > 653) {
        console.log("kkkkkkkkkkkkkk")
       }
    }
     
      console.log("=====================================================başarılı====",success);
      console.log("=====================================================hata====",unsucces);
      console.log("=====================================================unsuccescodes====",unsuccescodes);
      
      
      console.log('Classification import completed successfully');
      return { success: true, message: 'Classification imported successfully' };
    } catch (error) {
      console.error('Error in addAClassificationWithCodeFromExcel:', error);
      if (error?.response?.code === 10001) {
        throw new classification_already_exist();
      } else if (error?.response?.code === 10002) {
        throw new classification_import_error();
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async addAClassificationWithCodeFromExcelForSAP(file: Express.Multer.File, header) {
    try {
      const { realm, language } = header;
      let data = [];
      let columnName;
      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();

      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(1);
        data = firstSheet?.getColumn(1).values.filter((e) => e != null);
      });
      columnName = data.shift();

      let label = await columnName.replaceAll(' ', '_');

      let checkClassification = await this.neo4jService.findByLabelAndFilters([`${label}_${language}`], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });

      if (checkClassification.length == 0) {
        let classificationArray = [];

        for (let i = 0; i < data.length; i++) {
          const [first, ...rest] = data[i].split(new RegExp(/:/g));
          let arr = [first, rest.join(': ')];

          classificationArray.push(arr);
        }

        let newClassification = [];
        let codearray = [];

        for (let q = 0; q < classificationArray.length; q++) {
          let dto = {
            code: classificationArray[q][0],
            name: classificationArray[q][1],
            key: generateUuid(),
            isDeleted: false,
            isCanceled: false,
            isActive: true,
            canDelete: true,
            canDisplay: true,
          };
          newClassification.push(dto);
        }
        ///// the process start here

        let params = {
          code: '',
          name: columnName,
          isDeleted: false,
          isCanceled: false,
          canCopied: true,
          canDelete: false,
          realm: realm,
          isRoot: true,
          canDisplay: true,
          key: generateUuid(),
          isActive: true,
          language: language,
        };
        let lbls = [label + '_' + language];
        let mainNode = await this.neo4jService.createNode(params, lbls);

        let parent = await this.neo4jService.findChildrensByLabelsOneLevel(
          ['Root'],
          { isDeleted: false, isCanceled: false, realm: realm },
          ['Classification'],
          { isDeleted: false, isCanceled: false, realm: realm },
        );
        // let spaNode = await this.neo4jService.findChildrensByIdAndFilters(
        //   parent[0]['_fields'][1]['identity'].low,
        //   ['Classification'],
        //   { isDeleted:false, isCanceled:false, realm: realm },
        //   [`Sap_${language}`],
        //   {isDeleted:false, isCanceled:false, realm: realm},
        //   RelationName.PARENT_OF,
        //   { isDeleted:false, isCanceled:false},
        //   1
        //   )

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          parent[0]['_fields'][1]['identity'].low,
          [],
          {},
          mainNode['identity'].low,
          [],
          {},
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          RelationDirection.RIGHT,
        );

        for (let i = 0; i < newClassification.length; i++) {
          let params = {
            code: newClassification[i].code,
            name: newClassification[i].name,
            isDeleted: newClassification[i].isDeleted,
            isActive: newClassification[i].isActive,
            canDelete: newClassification[i].canDelete,
            key: newClassification[i].key,
            canDisplay: newClassification[i].canDisplay,
            language: language,
          };

          let labels = [label];
          let node = await this.neo4jService.createNode(params, labels);
          let parent2 = await this.neo4jService.findByLabelAndFilters(
            [],
            { isDeleted: false, isCanceled: false, key: mainNode['properties'].key, language: language },
            [],
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            parent2[0]['_fields'][0]['identity'].low,
            [],
            {},
            node['identity'].low,
            [],
            {},
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );
        }
      } else {
        throw new HttpException(classification_already_exist_object(), 400);
      }
    } catch (error) {
      if (error?.response?.code === 10001) {
        throw new classification_already_exist();
      } else if (error?.response?.code === 10002) {
        throw new classification_import_error();
      } else {
        throw new HttpException(error.message, 400);
      }
    }
  }
  async addAClassificationWithThreeDigitCodeFromExcel(file: Express.Multer.File, header: any) {
    try {
      const { realm, language } = header;
      let data = [];
      let columnName;
      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();

      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(1);
        data = firstSheet?.getColumn(1).values.filter((e) => e != null);
      });
      columnName = data.shift();

      let label = await columnName.replaceAll(' ', '_');

      let checkClassification = await this.neo4jService.findByLabelAndFilters([`${label}_${language}`], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });

      if (checkClassification.length == 0) {
        let classificationArray = [];

        for (let i = 0; i < data.length; i++) {
          const [first, ...rest] = data[i].split(new RegExp(/:/g));
          let arr = [first, rest.join(': ')];

          classificationArray.push(arr);
        }

        for (let i = 0; i < classificationArray.length; i++) {
          classificationArray[i][0] = classificationArray[i][0].replace(/ /g, '-');
        }
        let collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

        classificationArray.sort(collator.compare[0]);
        let newClassification = [];
        let codearray = [];

        for (let q = 0; q < classificationArray.length; q++) {
          let parentcode = '';
          var z = 0;
          codearray = await classificationArray[q][0].split('-');
          for (let j = 0; j < codearray.length; j++) {
            if (codearray[j] == '000') {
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
              parentcode = parentcode + '-' + '000';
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
              parentcode = parentcode + '-' + '000-000';
            } else if (z == 2) {
              for (let i = 0; i < codearray.length - 3; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              parentcode = parentcode + '-' + '000-000-000';
            } else if (z == 3) {
              for (let i = 0; i < codearray.length - 4; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '000-000-000-000';
              } else {
                parentcode = parentcode + '-' + '000-000-000-000';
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
                parentcode = '000-000-000-000-000';
              } else {
                parentcode = parentcode + '-' + '000-000-000-000-000';
              }
            } else if (z == 5) {
              for (let i = 0; i < codearray.length - 6; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '000-000-000-000-000-000';
              } else {
                parentcode = parentcode + '-' + '000-000-000-000-000-000';
              }
            } else if (z == 6) {
              for (let i = 0; i < codearray.length - 7; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '000-000-000-000-000-000-000';
              } else {
                parentcode = parentcode + '-' + '000-000-000-000-000-000-000';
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
            parentCode: parentcode.length < codestr.length ? parentcode + '-000' : parentcode,
            name: classificationArray[q][1],
            key: generateUuid(),
            isDeleted: false,
            isCanceled: false,
            isActive: true,
            canDelete: true,
            canDisplay: true,
          };
          newClassification.push(dto);
        }
        ///// the process start here

        let params = {
          code: newClassification[0].parentCode,
          name: columnName,
          isDeleted: false,
          isCanceled: false,
          canCopied: true,
          canDelete: false,
          realm: realm,
          isRoot: true,
          canDisplay: true,
          key: generateUuid(),
          isActive: true,
          language: language,
        };
        let lbls = [label + '_' + language];
        let node = await this.neo4jService.createNode(params, lbls);

        let parent = await this.neo4jService.findChildrensByLabelsOneLevel(
          ['Root'],
          { isDeleted: false, isCanceled: false, realm: realm },
          ['Classification'],
          { isDeleted: false, isCanceled: false, realm: realm },
        );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          parent[0]['_fields'][1]['identity'].low,
          [],
          {},
          node['identity'].low,
          [],
          {},
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          RelationDirection.RIGHT,
        );

        for (let i = 0; i < newClassification.length; i++) {
          let params = {
            code: newClassification[i].code,
            parentCode: newClassification[i].parentCode,
            name: newClassification[i].name,
            isDeleted: newClassification[i].isDeleted,
            isActive: newClassification[i].isActive,
            canDelete: newClassification[i].canDelete,
            key: generateUuid(),
            canDisplay: newClassification[i].canDisplay,
            language: language,
          };

          const sameCode = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.CLASSIFICATION],
            { isDeleted: false, isCanceled: false, realm },
            [],
            { isDeleted: false, isCanceled: false, code: newClassification[i].code, language },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            '',
          );

          //Code uniqness control
          if (sameCode[0] && sameCode[0].get('children').properties.code == newClassification[i].code) {
            throw new HttpException(not_unique({ val: newClassification[i].code }), 400);
          }

          let labels = [label];
          let node = await this.neo4jService.createNode(params, labels);
          let parent = await this.neo4jService.findByLabelAndFilters(
            [],
            { isDeleted: false, isCanceled: false, code: newClassification[i].parentCode, language: language },
            [],
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            parent[0]['_fields'][0]['identity'].low,
            [''],
            {},
            node['identity'].low,
            [''],
            {},
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );
        }
      } else {
        throw new HttpException(classification_already_exist_object(), 400);
      }
    } catch (error) {
      if (error?.response?.code === 10001) {
        throw new classification_already_exist();
      } else if (error?.response?.code === 10002) {
        throw new classification_import_error();
      } else {
        throw error;
      }
    }
  }
  //lazyload dealer ?
  async getNodeByClassificationLanguageRealmAndCode(classificationName: string, header, code: string) {
    try {
      const { realm, language } = header;
      // const cypher = `match (n:${classificationName}_${language} {realm:"${realm}"})-[:PARENT_OF*]->(m {code:"${code}"}) return m`;

      const data = await this.neo4jService.findChildrensByLabelsAndFilters(
        [classificationName + '_' + language],
        { realm, isDeleted: false, isCanceled: false },
        [],
        { code: code, language: language, isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      const resultArr = [];
      if (!data.length) {
        return resultArr;
      } else {
        return {
          ...data[0].get('children').properties,
          id: data[0].get('children').identity.low,
          labels: data[0].get('children').labels,
        };
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  //NEO4J REVISED
  async getNodeByLanguageRealmAndCode(header, code: string) {
    try {
      const { realm, language } = header;
      const rootClassification = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.CLASSIFICATION],
        { isDeleted: false, isCanceled: false, realm },
        [],
        { isDeleted: false, isCanceled: false, code, language },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      const classificationWithChildren = await this.neo4jService.findChildrensByIdAndFilters(
        rootClassification[0].get('children').identity.low,
        rootClassification[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        rootClassification[0].get('children').labels,
        { isDeleted: false, isCanceled: false, language },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      const result = rootClassification[0].get('children');
      const isLeaf = !classificationWithChildren || classificationWithChildren.length === 0;
      
      result.properties.leaf = isLeaf;
      
      return result;
    } catch (error) {
      throw error;
    }
  }
  //berkay - düzeltildi
  async checkExcelFile(file: Express.Multer.File) {
    try {
      let data = [];
      let columnName;
      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();

      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(1);
        data = firstSheet?.getColumn(1).values.filter((e) => e != null);
      });
      columnName = data.shift();

      for (let i = 1; i < data.length; i++) {
        if (!data[i].match(/([0-9-]{1,})([:])([a-zA-Z\s\(\)İĞÜŞÖÇığüşöç:]*)/)) {
          throw new HttpException(classification_import_error_object(), 400);
        }
      }

      return { statusCode: 200 };
    } catch (error) {
      if (error?.response?.code === 10002) {
        throw new classification_import_error();
      } else {
        throw error;
      }
    }
  }
  //lazyload dealer ?
  async findOneFirstLevelByRealm(label: string, header) {
    // const {realm, language} = header
    // let node = await this.neo4jService.findByLabelAndNotLabelAndFiltersWithTreeStructureOneLevel(
    //   [label + '_' + language],
    //   ['Virtual'],
    //   { isDeleted:false, isCanceled:false, realm: realm },
    //   [],
    //   ['Virtual'],
    //   { isDeleted:false, isCanceled:false, canDisplay: true },
    // );
    // if (!node) {
    //   throw new FacilityStructureNotFountException(realm);
    // }
    // node = await this.neo4jService.changeObjectChildOfPropToChildren(node);
    // return node['root']['children'];
  }

  ///////////////
  async findChildrensByIdAndFiltersWithChildrenOfChildrens3Criteria_V2(
    main_root_id: number,
    main_root_labels: string[] = [''],
    main_root_filters: object = {},
    main_relation_name: string,
    main_relation_filters: object = {},
    main_relation_depth: number | '',
    mainReverseRelation: boolean = false,
    root_labels: string[] = [''],
    root_filters: object = {},
    root_exculuded_labels: string[] = [''],
    children_labels: Array<string> = [],
    children_filters: object = {},
    children_exculuded_labels: string[] = [''],
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | '',
    reverseRelation: boolean = false,
    databaseOrTransaction?: string,
  ) {
    try {
      if (!relation_name) {
        throw new HttpException('required_fields_must_entered', 404);
      }
      const mainRootLabelsWithoutEmptyString = filterArrayForEmptyString(main_root_labels);
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);
      const rootExcludedLabelsWithoutEmptyString = filterArrayForEmptyString(root_exculuded_labels);
      const childrenExcludedLabelsLabelsWithoutEmptyString = filterArrayForEmptyString(children_exculuded_labels);

      let parameters = {};

      let cypher;
      let response;

      let relation_filters_child_parametric = {};

      let relation_filters_parametric = {};

      Object.entries(relation_filters).forEach((element, index) => {
        if (typeof element[1] != 'object') {
          relation_filters_parametric[element[0]] = element[1];
        }
      });

      cypher =
        `MATCH p=(w` +
        dynamicLabelAdder(mainRootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdderAndAddParameterKeyNew(main_root_filters, FilterPropertiesType.NODE, '9') +
        `${mainReverseRelation ? '<' : ''}-[h:${main_relation_name}*1..${main_relation_depth}` +
        dynamicFilterPropertiesAdderAndAddParameterKeyNew(main_relation_filters, FilterPropertiesType.RELATION, '8') +
        ` ]-${mainReverseRelation ? '' : '>'}(n` +
        dynamicLabelAdder(rootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdder(root_filters) +
        `${reverseRelation ? '<' : ''}-[r:${relation_name}*1..${relation_depth}` +
        dynamicFilterPropertiesAdderAndAddParameterKeyNew(relation_filters, FilterPropertiesType.RELATION, '2') +
        ` ]-${mainReverseRelation ? '' : '>'} (m ` +
        dynamicLabelAdder(childrenLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdderAndAddParameterKeyNew(children_filters, FilterPropertiesType.NODE, '3');

      if (rootExcludedLabelsWithoutEmptyString && rootExcludedLabelsWithoutEmptyString.length > 0) {
        cypher = cypher + ' and ' + dynamicNotLabelAdder('n', rootExcludedLabelsWithoutEmptyString);
      }
      if (childrenExcludedLabelsLabelsWithoutEmptyString && childrenExcludedLabelsLabelsWithoutEmptyString.length > 0) {
        cypher = cypher + ' and ' + dynamicNotLabelAdder('m', childrenExcludedLabelsLabelsWithoutEmptyString);
      }

      cypher =
        cypher +
        ` where id(w) = ${main_root_id}  RETURN w as parent,n as children, h as relation, m as children_children, r as relation_children `;

      relation_filters = changeObjectKeyName(relation_filters_parametric, '2');
      children_filters = changeObjectKeyName(children_filters, '3');
      main_root_filters = changeObjectKeyName(main_root_filters, '9');
      main_relation_filters = changeObjectKeyName(main_relation_filters, '8');

      parameters = {
        ...parameters,

        ...children_filters,
        ...relation_filters,
        ...root_filters,
        ...main_root_filters,
        ...main_relation_filters,
      };
      // eslint-disable-next-line prefer-const
      response = await this.neo4jService.read(cypher, parameters, databaseOrTransaction);
      return response['records'];
    } catch (error) {
      if (error.response?.code) {
        throw new HttpException({ message: error.response?.message, code: error.response?.code }, error.status);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async addOtherSystemVirtualNodeToClassification(addVirtualNodeClassificationDto: OtherSystemVirtualNodeDto, header) {
    try {
      const { realm, language, authorization } = header;
      const { classificationLabel, referenceLabel, url, urlType } = addVirtualNodeClassificationDto;

      const classRootNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.CLASSIFICATION],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      if (classRootNode?.length == 0) {
        throw new HttpException('Classification Ana düğümü bulunamadı.', HttpStatus.NOT_FOUND);
      }

      const allLangClasslflcations = await this.findChildrensByIdAndFiltersWithChildrenOfChildrens3Criteria_V2(
        classRootNode[0].get('n').identity.low,
        classRootNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false, realm },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
        false,
        [],
        { isDeleted: false, isCanceled: false },
        [],
        [classificationLabel],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
        false,
      );

      let labels = [];

      if (allLangClasslflcations?.length > 0) {
        for (let i = 0; i < allLangClasslflcations.length; i++) {
          labels.push({
            id: allLangClasslflcations[i].get('children').identity.low,
            label: allLangClasslflcations[i].get('children').labels[0],
          });
        }
      }

      labels = [...new Map(labels.map((item) => [item['label'], item])).values()];

      //BURA

      const virtualNode = new OtherSystemVirtualNodeOgm();

      virtualNode['referenceId'] = '-';
      virtualNode['referenceLabel'] = [referenceLabel];
      virtualNode['url'] = url;
      virtualNode['urlType'] = urlType;

      const createdVirtualNode = await this.neo4jService.createNode(virtualNode, [
        referenceLabel,
        Neo4jLabelEnum.VIRTUAL,
      ]);

      for (let i = 0; i < labels.length; i++) {
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          +labels[i].id,
          [labels[i].label],
          { isDeleted: false, isCanceled: false },
          createdVirtualNode.identity.low,
          createdVirtualNode.labels,
          { isDeleted: false, isCanceled: false },
          RelationName.OTHER_SYSTEM_UPDATE,
          { isDeleted: false, isCanceled: false },
        );
      }

      return virtualNode;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomTreeError.NOT_UNIQUE) {
          throw new HttpException(
            { key: I18NEnums.NOT_UNIQUE, args: { val: error.response?.params.val } },
            HttpStatus.BAD_REQUEST,
          );
        } else {
          throw new HttpException({ message: error.response?.message, code: error.response?.code }, error.status);
        }
      } else {
        throw new HttpException(library_server_error, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }
  async getClassificationNodesUp(header, mainModelName, code) {
    try {
      const node = await this.issueRequestTypeModel.find({
        selectionSet: `
            {
            code
            parentOfIssueRequestTypeConnection(where: {node:{isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false}}) {
             edges {
              node {
               code
             }
           }
          }
          } 
          `,
        where: { isDeleted: false, isCanceled: false, code },
      });

      if (node?.[0]?.parentOfIssueRequestTypeConnection?.edges?.length > 0) {
        return node?.[0]?.parentOfIssueRequestTypeConnection?.edges?.[0]?.node?.code;
      } else {
        return undefined;
      }
    } catch (error) {
      throw error;
    }
  }

  async addOrUpdateClassificationWithCodeFromExcel(file: Express.Multer.File, header) {
    try {
      const { realm, language } = header;

      let data = [];
      let columnName;
      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();
      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(1);
        data = firstSheet?.getColumn(1).values.filter((e) => e != null);
      });
      columnName = data.shift();
      let label = await columnName.replaceAll(' ', '_');
      let classificationArray = [];
      for (let i = 0; i < data.length; i++) {
        const [first, ...rest] = data[i].split(new RegExp(/:/g));
        let arr = [first, rest.join(': ')];
        classificationArray.push(arr);
      }
      for (let i = 0; i < classificationArray.length; i++) {
        classificationArray[i][0] = classificationArray[i][0].replace(/ /g, '-');
      }
      let collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
      classificationArray.sort(collator.compare[0]);
      let newClassification = [];
      let codearray = [];
      for (let q = 0; q < classificationArray.length; q++) {
        let parentcode = '';
        var z = 0;
        codearray = await classificationArray[q][0].split('-');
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
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            if (parentcode == '') {
              parentcode = '00-00-00-00-00-00';
            } else {
              parentcode = parentcode + '-' + '00-00-00-00-00-00';
            }
          } else if (z == 6) {
            for (let i = 0; i < codearray.length - 7; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            if (parentcode == '') {
              parentcode = '00-00-00-00-00-00-00';
            } else {
              parentcode = parentcode + '-' + '00-00-00-00-00-00-00';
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
          name: classificationArray[q][1],
          key: generateUuid(),
          isDeleted: false,
          isActive: true,
          canDelete: true,
          canDisplay: true,
          isCanceled: false,
        };
        newClassification.push(dto);
      }
      let checkClassification = await this.neo4jService.findByLabelAndFilters([`${label}_${language}`], {
        realm,
        isDeleted: false,
      });
      if (checkClassification.length === 0) {
        let params = {
          code: newClassification[0].parentCode,
          name: columnName,
          isDeleted: false,
          canCopied: true,
          canDelete: false,
          realm: realm,
          isRoot: true,
          canDisplay: true,
          key: generateUuid(),
          isActive: true,
          language: language,
          isCanceled: false,
        };
        let lbls = [label + '_' + language];
        let node = await this.neo4jService.createNode(params, lbls);

        let parent = await this.neo4jService.findChildrensByLabelsOneLevel(
          ['Root'],
          { isDeleted: false, realm: realm },
          ['Classification'],
          { isDeleted: false, realm: realm },
        );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          parent[0]['_fields'][1]['identity'].low,
          [''],
          {},
          node['identity'].low,
          [''],
          {},
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          RelationDirection.RIGHT,
        );
      }
      for (let i = 0; i < newClassification.length; i++) {
        let params = {
          code: newClassification[i].code,
          parentCode: newClassification[i].parentCode,
          name: newClassification[i].name,
          isDeleted: newClassification[i].isDeleted,
          isActive: newClassification[i].isActive,
          canDelete: newClassification[i].canDelete,
          key: generateUuid(),
          canDisplay: newClassification[i].canDisplay,
          language: language,
          isCanceled: false,
        };
        const existingNode = await this.neo4jService.findChildrensByLabelsAndFilters(
          [],
          { isDeleted: false, code: newClassification[i].parentCode, language },
          [],
          { isDeleted: false, code: newClassification[i].code, language },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );
        if (existingNode[0]) {
          // Update existing node
          await this.neo4jService.updateByIdAndFilter(
            existingNode[0]['_fields'][1]['identity'].low,
            existingNode[0]['_fields'][1]['labels'],
            {},
            [],
            params,
          );
        } else {
          // Create new node
          let labels = [label];
          let node = await this.neo4jService.createNode(params, labels);
          let parent = await this.neo4jService.findByLabelAndFilters(
            [],
            { isDeleted: false, code: newClassification[i].parentCode, language: language, isCanceled: false },
            [],
          );
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            parent[0]['_fields'][0]['identity'].low,
            [''],
            {},
            node['identity'].low,
            [''],
            {},
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );
        }
      }
    } catch (error) {
      if (error?.response?.code === 10001) {
        throw new classification_already_exist();
      } else if (error?.response?.code === 10002) {
        throw new classification_import_error();
      } else {
        throw error;
      }
    }
  }

  async addOrUpdateHierarchicalClassification(file: Express.Multer.File, header) {
    try {
      const { realm, language } = header;
      let data = [];
      let columnName;
      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();
      // Read Excel file
      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(1);
        data = firstSheet?.getColumn(1).values.filter((e) => e != null);
      });
      columnName = data.shift();
      let label = await columnName.replaceAll(' ', '_');
      let classificationArray = [];
      // Parse data into hierarchical structure
      for (let i = 0; i < data.length; i++) {
        const [code, ...nameParts] = data[i].split(/:/g);
        const name = nameParts.join(':').trim();
        classificationArray.push([code.trim(), name]);
      }
      // Sort by code for hierarchical order
      classificationArray.sort((a, b) => a[0].localeCompare(b[0]));
      // Process into hierarchical structure
      let newClassification = [];
      for (const [code, name] of classificationArray) {
        const [parentCode, childCode] = code.split('_');
        const parentCodeStr = childCode ? `${parentCode}_0` : code;

        let dto = {
          code: code,
          parentCode: childCode ? parentCodeStr : '', // Parent nodes will have empty parentCode
          name: name,
          key: generateUuid(),
          isDeleted: false,
          isActive: true,
          canDelete: true,
          canDisplay: true,
          isCanceled: false,
          level: childCode ? 2 : 1,
        };
        newClassification.push(dto);
      }
      // Check if classification exists
      let checkClassification = await this.neo4jService.findByLabelAndFilters([`${label}_${language}`], {
        realm,
        isDeleted: false,
      });
      // Create root node if doesn't exist
      if (checkClassification.length === 0) {
        let params = {
          code: '',
          name: columnName,
          isDeleted: false,
          canCopied: true,
          canDelete: false,
          realm: realm,
          isRoot: true,
          canDisplay: true,
          key: generateUuid(),
          isActive: true,
          language: language,
          isCanceled: false,
        };
        let lbls = [label + '_' + language];
        let node = await this.neo4jService.createNode(params, lbls);
        let parent = await this.neo4jService.findChildrensByLabelsOneLevel(
          ['Root'],
          { isDeleted: false, realm: realm },
          ['Classification'],
          { isDeleted: false, realm: realm },
        );
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          parent[0]['_fields'][1]['identity'].low,
          [''],
          {},
          node['identity'].low,
          [''],
          {},
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          RelationDirection.RIGHT,
        );
      }
      // Create or update nodes
      for (const item of newClassification) {
        let params = {
          code: item.code,
          parentCode: item.parentCode,
          name: item.name,
          isDeleted: false,
          isActive: true,
          canDelete: true,
          key: generateUuid(),
          canDisplay: true,
          language: language,
          isCanceled: false,
        };
        // Check if node exists
        const existingNode = await this.neo4jService.findChildrensByLabelsAndFilters(
          [],
          { isDeleted: false, realm },
          [],
          { isDeleted: false, code: item.code, language },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );
        if (existingNode[0]) {
          // Update existing node
          await this.neo4jService.updateByIdAndFilter(
            existingNode[0]['_fields'][1]['identity'].low,
            existingNode[0]['_fields'][1]['labels'],
            {},
            [],
            params,
          );
        } else {
          // Create new node
          let labels = [label];
          let node = await this.neo4jService.createNode(params, labels);
          // Check if this is a parent node (ends with _0)
          if (item.code.endsWith('_0')) {
            // Find the root classification node
            const rootClassification = await this.neo4jService.findByLabelAndFilters(
              [`${label}_${language}`],
              { realm, isDeleted: false },
              [],
            );
            if (rootClassification && rootClassification[0]) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                rootClassification[0]['_fields'][0]['identity'].low,
                [''],
                {},
                node['identity'].low,
                [''],
                {},
                RelationName.PARENT_OF,
                { isDeleted: false, isCanceled: false },
                RelationDirection.RIGHT,
              );
            }
          } else {
            // Find parent node for child nodes
            let parent = await this.neo4jService.findByLabelAndFilters(
              [],
              { isDeleted: false, code: item.parentCode, language, isCanceled: false },
              [],
            );
            if (parent && parent[0]) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                parent[0]['_fields'][0]['identity'].low,
                [''],
                {},
                node['identity'].low,
                [''],
                {},
                RelationName.PARENT_OF,
                { isDeleted: false, isCanceled: false },
                RelationDirection.RIGHT,
              );
            }
          }
        }
      }
    } catch (error) {
      if (error?.response?.code === 10001) {
        throw new classification_already_exist();
      } else if (error?.response?.code === 10002) {
        throw new classification_import_error();
      } else {
        throw error;
      }
    }
  }


  async orderUpdate(checkItemsData, header) {
    try {

      if (!checkItemsData || checkItemsData.length === 0) {
        return "No data to update.";
      }

      for (const item of checkItemsData) {

        if (item.sortID == null) {
          continue;
        }
        let updateNode = await this.neo4jService.updateByIdAndFilter(
          item.id,
          Array.isArray(item.labels) ? item.labels : [item.labels],
          { isDeleted: false },
          [],
          {
            sortID: item.sortID
          },
        );

      }
      return "Update reorder successful!";
    } catch (error) {
      console.error("Error during orderUpdate:", error);
      return `Error: ${error.message}`;
    }
  }

  // Search terimini optimize et (partial matching için)
  optimizeSearchTerm(searchTerm) {
    const terms = searchTerm.trim().split(/\s+/);
    const optimizedTerms = [];

    terms.forEach(term => {
      // Orijinal terimi ekle
      optimizedTerms.push(term);

      // Kısa kelimeler için wildcard ekle (3-6 karakter arası)
      if (term.length >= 3 && term.length <= 6) {
        optimizedTerms.push(term + '*');
      }

      // // Fuzzy search ekle (4+ karakter için)
      // if (term.length >= 4) {
      //   optimizedTerms.push(term + '~');
      // }
    });

    return optimizedTerms.join(' OR ');
  }

  buildIssueRequestTypeHierarchyString(parentType, issueRequestType) {
    const parts = [];
    if (parentType && parentType.properties) {
      parts.push(parentType.properties.name || parentType.properties.code);
    }
    if (issueRequestType && issueRequestType.properties) {
      parts.push(issueRequestType.properties.name || issueRequestType.properties.code);
    }
    return parts.join(' → ');
  }

  async searchIssueRequestTypes(searchTerm, limit = 20, realm, language) {
    try {
      // Search terimini optimize et
      const optimizedSearchTerm = this.optimizeSearchTerm(searchTerm);
      console.log(`Original: "${searchTerm}" → Optimized: "${optimizedSearchTerm}"`);

      const result = await this.neo4jService.read(`
        CALL db.index.fulltext.queryNodes("issueRequestTypeIndexing", $searchTerm)
        YIELD node, score
        WITH node, score
        ORDER BY score DESC
        LIMIT $prelimit

        CALL {
          WITH node, score
          CALL apoc.path.expandConfig(node, {
            relationshipFilter: 'PARENT_OF>',    /* use 'PARENT_OF>|<PARENT_OF' if you need both directions */
            minLevel: 0,
            maxLevel: 1000,
            bfs: true,
            uniqueness: 'NODE_GLOBAL',
            filterStartNode: true,
            limit: 2000
          }) YIELD path
          WITH last(nodes(path)) AS issueRequestType, score AS seedScore
          WHERE issueRequestType:IssueRequestType
            AND issueRequestType.language   = $language
            AND issueRequestType.isDeleted  = false
            AND issueRequestType.isCanceled = false
          RETURN issueRequestType, seedScore
        }

        WITH node, issueRequestType, seedScore
        WITH issueRequestType,
            max(CASE WHEN node = issueRequestType THEN seedScore + 1.0 ELSE seedScore END) AS maxScore

        WITH collect(DISTINCT {irt: issueRequestType, maxScore: maxScore}) AS hits
        UNWIND hits AS h
        WITH h.irt AS issueRequestType, h.maxScore AS maxScore

        OPTIONAL MATCH (parentType:IssueRequestType)-[:PARENT_OF]->(issueRequestType)
        WHERE parentType.language   = $language
          AND parentType.isDeleted  = false
          AND parentType.isCanceled = false

        WITH issueRequestType, parentType, maxScore,
            ( size( (issueRequestType)-[:PARENT_OF]->(:IssueRequestType {
                language:$language, isDeleted:false, isCanceled:false
              }) ) > 0 ) AS hasChildren

        WITH issueRequestType, parentType,
            (maxScore + CASE WHEN hasChildren THEN 0.5 ELSE 0.0 END) AS score

        RETURN DISTINCT issueRequestType, parentType, score
        ORDER BY score DESC,
                CASE WHEN parentType IS NULL THEN 0 ELSE 1 END,
                issueRequestType.name
        LIMIT $limit;
      `, {
        searchTerm: optimizedSearchTerm,
        limit: this.neo4jService.int(limit),
        language: language,
        prelimit: this.neo4jService.int(limit * 5) // Pre-limit to control work done
      });

      const checkIsLeaf = async (issueRequestType) => {
        if (!issueRequestType) return true;

        const children = await this.neo4jService.findChildrensByIdAndFilters(
          issueRequestType.identity.low,
          issueRequestType.labels,
          { isDeleted: false, isCanceled: false, language: issueRequestType.properties.language },
          ['IssueRequestType'],
          { isDeleted: false, isCanceled: false, language: issueRequestType.properties.language },
          'PARENT_OF',
          { isDeleted: false, isCanceled: false },
          1
        );
        if (children && children.length > 0) {
          return false;
        }
        return true;
      };

      const issueRequestTypes = await Promise.all(result.records.map(async record => {
        const issueRequestType = record.get('issueRequestType');
        const parentType = record.get('parentType');
        const score = record.get('score');

        let isLeaf = true;
        if (issueRequestType) {
          isLeaf = await checkIsLeaf(issueRequestType);
        }

        return {
          issueRequestType: issueRequestType ? {
            ...issueRequestType.properties,
            id: issueRequestType.identity.low,
            labels: issueRequestType.labels,
            isLeaf: isLeaf
          } : null,
          parentType: parentType ? {
            ...parentType.properties,
            id: parentType.identity.low,
            labels: parentType.labels
          } : null,
          score: score,
          hierarchy: this.buildIssueRequestTypeHierarchyString(parentType, issueRequestType)
        };
      }));

      return issueRequestTypes;
    } catch (error) {
      console.error('Error searching issue request types:', error);
      throw error;
    }
  }

  async searchIssueRequestTypesUsingFulltext(searchString: string, limit: number, header) {
    try {
      const { realm, language } = header;

      if (!searchString || searchString.trim().length === 0) {
        throw new HttpException({ message: 'Search query is required' }, 400);
      }

      console.log(`Searching for IssueRequestType: "${searchString}"`);

      const results = await this.searchIssueRequestTypes(searchString.trim(), limit, realm, language);

      return {
        query: searchString,
        total: results.length,
        results: results,
        realm: realm,
        language: language
      };

    } catch (error) {
      console.error('IssueRequestType search error:', error);
      throw new HttpException({ message: 'Search failed' }, 500);
    }
  }

  async updatePenaltyClassifications(penaltyData: object[], header) {
    try {
      const { realm, language } = header;

      if (!penaltyData || penaltyData.length === 0) {
        throw new HttpException({ message: 'No penalty data provided' }, 400);
      }

      // Update each penalty classification
      if (penaltyData?.[0]?.['code']) {
        for (const penalty in penaltyData) {
          await this.penaltyModel.update({
            where: {
              code: penaltyData[penalty]?.['code'],
              isDeleted: false,
              isCanceled: false
            },
            update: {

              classType: penaltyData[penalty]?.['classType'],
              errorScore: penaltyData[penalty]?.['errorScore']?.toString(),
              penaltyRate: penaltyData[penalty]?.['penaltyRate']?.toString(),
              slaType: penaltyData[penalty]?.['slaType']

            }

          });
        }
      }
      else {
        for (const penalty in penaltyData) {
          await this.issueRequestTypeModel.update({
            where: {
              code: penaltyData[penalty]?.['serviceCode'],
              isDeleted: false,
              isCanceled: false
            },
            update: {
              serviceCorrectionCoefficient: penaltyData[penalty]?.['serviceCorrectionCoefficient']?.toString()
            }

          });
        }
      }
     

      return { message: 'Penalty classifications updated successfully' };
    } catch (error) {
      console.error('Error updating penalty classifications:', error);
      throw new HttpException({ message: 'Update failed' }, 500);
    }
  }

    async getParentsOfAClassification(header, code: string, label) {
       
     const {language} = header;
     const model = label+"Model";

     const classificationTree =  await this.issueRequestTypeModel.find({
       where: {
          isDeleted: false,
          isCanceled: false,
          code,
          language
       },
       selectionSet: `

         {
          recursiveParentsOfIssueRequestType {
            name
            key
            code
          }
          key
          code
          name
        }
        
       `
     });
     let result = [];
     result = classificationTree?.[0]?.recursiveParentsOfIssueRequestType.map((item) => {
       return {key: item?.key, code:item.code , name:item?.name}
     })
     result = result?.reverse();
     result.push({key: classificationTree?.[0].key, code:classificationTree?.[0]?.code , name:classificationTree?.[0]?.name})

     return result;

  }

    async getClassicationIdsCodes(code, header) {
    try {
      const {realm, authorization} = header;

            const classification = await this.issueRequestTypeModel.find({
            selectionSet: `{
              code
              id
              language
            }
            `,
            where: {
              code, isDeleted:false, isCanceled: false 
            }
          })

        if ( classification && classification?.length > 0) {
           const result =  classification?.map((item) => {
            return {code: item?.code, id:item?.id, language: item?.language}
           });
            return result;
        }  
      
      return [];
} 
catch(e1) {
  console.log('requestType not found',e1)
   }  
  }

  private validateLabel(label: string) {
    if (!Object.values(Neo4jLabelEnum).includes(label as Neo4jLabelEnum)) {
      throw new Error(`Security Alert: Invalid label '${label}' provided!`);
    }
  }

  async getChildrenByLabelAndCodes(labelCodesDto, header) {
    try {
      const { label, code } = labelCodesDto;
      const { realm, language } = header;

      this.validateLabel(label);

      // PARENT_OF ilişkisini takip ederek tüm çocukları getir
      const cypherQuery = `
        MATCH (parent:${label})
        WHERE parent.code IN $codes 
          AND parent.isDeleted = false 
          AND parent.isCanceled = false
          AND parent.language = $language
        OPTIONAL MATCH path = (parent)-[:PARENT_OF*]->(child)
        WHERE ALL(node IN nodes(path) WHERE node.isDeleted = false AND node.isCanceled = false AND node.language = $language)
        WITH parent, 
             CASE WHEN child IS NOT NULL 
               THEN collect(DISTINCT {
                 code: child.code,
                 id: id(child),
                 key: child.key,
                 name: child.name,
                 language: child.language
               })
               ELSE []
             END as children
        RETURN {
          parentCode: parent.code,
          parentName: parent.name,
          parentKey: parent.key,
          parentId: id(parent),
          children: children
        } as result
      `;

      const result = await this.neo4jService.read(cypherQuery, {
        codes: code,
        realm: realm,
        language: language
      });

      if (!result || !result.records || result.records.length === 0) {
        return [];
      }

      const allChildren = result.records
        .map(record => record.get('result'))
        .filter(item => item.children && item.children.length > 0);

      return allChildren;
    } catch (e) {
      console.log('Error getting children by label and codes:', e);
      throw e;
    }
  }
}

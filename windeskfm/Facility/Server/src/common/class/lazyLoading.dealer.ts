import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { I18NEnums } from '../const/i18n.enum';
import { changeObjectKeyName, dynamicFilterPropertiesAdder, dynamicFilterPropertiesAdderAndAddParameterKey, dynamicLabelAdder, dynamicNotLabelAdder, filterArrayForEmptyString, Neo4jService, required_fields_must_entered } from '@signumtte/sgnm-neo4j/dist';
import { LazyLoadingInterface } from 'src/common/interface/lazyLoading.interface';
import { RelationName } from '../const/relation.name.enum';
import { IdentifierLabelDto } from '../commonDto/identifier.label.dto';
import { FilterPropertiesType } from './search.string.from.nodes.dealer';
import { customSort } from '../func/common.func';

@Injectable()
export class LazyLoadingRepository implements LazyLoadingInterface {
  constructor(private readonly neo4jService: Neo4jService) {}

  async loadByLabel(
    label: string,
    rootFilters: object,
    leafType: string,
    childerenFilters: object,
    childrensChildFilter: object,
    excluted_labels_for_children: string[] = [''],
    header: any
  ) {
    try {
      const node = await this.neo4jService.findByLabelAndFilters([label], rootFilters);

      if (!node) {
        throw new HttpException(
          { key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key: label } },
          HttpStatus.NOT_FOUND,
        );
      }

      const firstLevelChildren = await this.neo4jService.findChildrensByIdAndNotLabels(
        node[0].get('n').identity.low,
        node[0].get('n').labels,
        rootFilters,
        [],
        [],
        childerenFilters,
        excluted_labels_for_children,
        RelationName.PARENT_OF,
        {},
        1,
      );
      if (!firstLevelChildren.length) {
        return { ...node[0].get('n').properties };
      }

      const root_id = node[0].get('n').identity.low;
     

      const children = await Promise.all(
        firstLevelChildren.map(async (item) => {
         
    
          const firstLevelChildrensChildren = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            item.get('children').labels,
            { key: item.get('children').properties.key },
            [],
            childrensChildFilter,
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );

          return {
            labels: item.get('children').labels,
            ...item.get('children').properties,
            id: item.get('children').identity.low,
            leaf: firstLevelChildrensChildren.length <= 0 || item.get('children').labels.includes(leafType),
          };
         
        }),
      );

      return {
        ...node[0].get('n').properties,
        id: root_id,
        leaf: children.length <= 0,
        children,
      };
     
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async loadByLabelAndIds(
    label: string,
    rootFilters: object,
    leafType: string,
    childerenFilters: object,
    childrensChildFilter: object,
    excluted_labels_for_children: string[] = [''],
    header: any,
    parentIds: number[],
  ) {
    try {
      const node = await this.neo4jService.findByLabelAndFilters([label], rootFilters);

      if (!node) {
        throw new HttpException(
          { key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key: label } },
          HttpStatus.NOT_FOUND,
        );
      }

      const firstLevelChildren = await this.neo4jService.findChildrensByIdAndNotLabels(
        node[0].get('n').identity.low,
        node[0].get('n').labels,
        rootFilters,
        [],
        [],
        childerenFilters,
        excluted_labels_for_children,
        RelationName.PARENT_OF,
        {},
        1,
      );
      if (!firstLevelChildren.length) {
        return { ...node[0].get('n').properties };
      }

      const root_id = node[0].get('n').identity.low;
     
      //const labels = message.value.parentLabel.filter((e) => e !== 'Virtual');

      const children1 = await Promise.all(
        firstLevelChildren.map(async (item) => {
          let i  =  0;
          parentIds.forEach((item1) => {
           if (item1== item.get('children').identity.low) {
             i = 1;
           }
          });
          if (i == 1) {
          const firstLevelChildrensChildren = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            item.get('children').labels,
            { key: item.get('children').properties.key },
            [],
            childrensChildFilter,
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );

          return {
            labels: item.get('children').labels,
            ...item.get('children').properties,
            id: item.get('children').identity.low,
            leaf: firstLevelChildrensChildren.length <= 0 || item.get('children').labels.includes(leafType),
          };
         } 
        }),
      );

      const children = children1.filter((e) => e !== undefined);

      
  

      return {
        ...node[0].get('n').properties,
        id: root_id,
        leaf: children.length <= 0,
        children,
      };
     
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  
  async loadByLabelAndChildrenIdsAndLabels(
    label: string,
    rootFilters: object,
    leafType: string,
    childerenFilters: object,
    childrensChildFilter: object,
    excluted_labels_for_children: string[] = [''],
    header: any,
    idsLabels: IdentifierLabelDto[]
  ) {
    try {
      const node = await this.neo4jService.findByLabelAndFilters([label], rootFilters);

      if (!node) {
        throw new HttpException(
          { key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key: label } },
          HttpStatus.NOT_FOUND,
        );
      }

      const firstLevelChildren = await this.neo4jService.findChildrensByIdAndNotLabelsAndChildrenIdsAndLabels(
        node[0].get('n').identity.low,
        node[0].get('n').labels,
        rootFilters,
        [],
        idsLabels,
        childerenFilters,
        excluted_labels_for_children,
        RelationName.PARENT_OF,
        {},
        "",
      );
      if (!firstLevelChildren.length) {
        return { ...node[0].get('n').properties };
      }

      const root_id = node[0].get('n').identity.low;

      const children = await Promise.all(
        firstLevelChildren.map(async (item) => {
          const firstLevelChildrensChildren = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            item.get('children').labels,
            { key: item.get('children').properties.key },
            [],
            childrensChildFilter,
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );

          return {
            labels: item.get('children').labels,
            ...item.get('children').properties,
            id: item.get('children').identity.low,
            leaf: firstLevelChildrensChildren.length <= 0 || item.get('children').labels.includes(leafType),
          };
        }),
      );

      return {
        ...node[0].get('n').properties,
        id: root_id,
        leaf: children.length <= 0,
        children,
      };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async loadByLabelAndIdAndChildrenIdsAndLabels(
    id: string,
    label: string,
    rootFilters: object,
    leafType: string,
    childerenFilters: object,
    childrensChildFilter: object,
    excluted_labels_for_children: string[] = [''],
    header: any,
    idsLabels: IdentifierLabelDto[]
  ) {
    try {
      const node = await this.neo4jService.findByIdAndFilters(+id, [label],  rootFilters);

      if (!node) {
        throw new HttpException(
          { key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key: label } },
          HttpStatus.NOT_FOUND,
        );
      }

      const firstLevelChildren = await this.neo4jService.findChildrensByIdAndNotLabelsAndChildrenIdsAndLabels(
        node.identity.low,
        node.labels,
        rootFilters,
        [],
        idsLabels,
        childerenFilters,
        excluted_labels_for_children,
        RelationName.PARENT_OF,
        {},
        "",
      );
      if (!firstLevelChildren.length) {
        return { ...node.properties };
      }

      const root_id = node.identity.low;

      const children = await Promise.all(
        firstLevelChildren.map(async (item) => {
          const firstLevelChildrensChildren = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            item.get('children').labels,
            { key: item.get('children').properties.key },
            [],
            childrensChildFilter,
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );

          return {
            labels: item.get('children').labels,
            ...item.get('children').properties,
            id: item.get('children').identity.low,
            leaf: firstLevelChildrensChildren.length <= 0 || item.get('children').labels.includes(leafType),
          };
        }),
      );

      return {
        ...node.properties,
        id: root_id,
        leaf: children.length <= 0,
        children,
      };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async loadByKey(
    key: string,
    leafType = '',
    rootLabels = [''],
    rootFilters: object,
    childrenLabels = [''],
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_children: string[] = [''],
  ) {
    try {
      const node = await this.neo4jService.findByLabelAndFilters(rootLabels, { key, ...rootFilters });

      if (!node.length) {
        throw new HttpException({ key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key } }, HttpStatus.NOT_FOUND);
      }

      const firstLevelChildren = await this.neo4jService.findChildrensByIdAndNotLabels(
        node[0].get('n').identity.low,
        rootLabels,
        { key, ...rootFilters },
        [],
        childrenLabels,
        childerenFilters,
        excluded_labels_for_children,
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (!firstLevelChildren.length) {
        return { ...node[0].get('n').properties };
      }

      const root_id = node[0].get('n').identity.low;

      const children = await Promise.all(
        firstLevelChildren.map(async (item) => {
          const firstLevelChildrensChildren = await this.neo4jService.findChildrensByIdAndNotLabels(
            item.get('children').identity.low,
            item.get('children').labels,
            { key: item.get('children').properties.key },
            [],
            [],
            childrensChildFilter,
            [],
            'PARENT_OF',
            { isDeleted: false },
            1,
          );
            
            // if(leafType === 'Space' && rootLabels[0]==='Floor'){
            //     item.get('children').properties.name = item.get('children').properties.architecturalCode + " / " + item.get('children').properties.name
            // }

          return {
            labels: item.get('children').labels,
            ...item.get('children').properties,
            id: item.get('children').identity.low,
            leaf: firstLevelChildrensChildren.length <= 0 || item.get('children').labels.includes(leafType),
          };
        }),
      );
      if(children.length>1) {

        let _children =children.sort(customSort);
        
        return {
          ...node[0].get('n').properties,
          id: root_id,
          leaf: children.length <= 0,
          children:_children,
        };
      }
      
      else {
        return {
          ...node[0].get('n').properties,
          id: root_id,
          leaf: children.length <= 0,
          children,
        };
      }
  
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  ////////////////////
  async findChildrensByIdAndNotLabelsNotChildrenIds(
    root_id: number,
    root_labels: string[] = [""],
    root_filters: object = {},
    root_exculuded_labels: string[] = [""],
    children_labels: Array<string> = [""],
    children_filters: object = {},
    children_excluded_labels: string[] = [""],
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | "",
    notChildrenIds
  ) {
    try {
      if (!relation_name) {
        throw new HttpException(required_fields_must_entered, 404);
      }
      const rootExcludedLabelsWithoutEmptyString = filterArrayForEmptyString(
        root_exculuded_labels
      );
      const childrenExcludedLabelsLabelsWithoutEmptyString =
        filterArrayForEmptyString(children_excluded_labels);
      const rootLabelsWithoutEmptyString =
        filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString =
        filterArrayForEmptyString(children_labels);

      const notChildrenIdsWithoutEmptyString =
        filterArrayForEmptyString(notChildrenIds);

      let parameters = { root_id, ...root_filters };
      let cypher;
      let response;

      cypher =
        `MATCH p=(n` +
        dynamicLabelAdder(rootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdder(root_filters) +
        `-[r:${relation_name}*1..${relation_depth} ` +
        dynamicFilterPropertiesAdderAndAddParameterKey(
          relation_filters,
          FilterPropertiesType.RELATION,
          "2"
        ) +
        `]->(m` +
        dynamicLabelAdder(childrenLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdderAndAddParameterKey(
          children_filters,
          FilterPropertiesType.NODE,
          "3"
        ) +
        `  WHERE  id(n) = $root_id `;
      if (
        rootExcludedLabelsWithoutEmptyString &&
        rootExcludedLabelsWithoutEmptyString.length > 0
      ) {
        cypher =
          cypher +
          " and " +
          dynamicNotLabelAdder("n", rootExcludedLabelsWithoutEmptyString);
      }
      if (
        childrenExcludedLabelsLabelsWithoutEmptyString &&
        childrenExcludedLabelsLabelsWithoutEmptyString.length > 0
      ) {
        cypher =
          cypher +
          " and " +
          dynamicNotLabelAdder(
            "m",
            childrenExcludedLabelsLabelsWithoutEmptyString
          );
      }

      if (notChildrenIdsWithoutEmptyString.length > 0) {
        let notChildrenIdsCondition = ` and (id(m) = ${notChildrenIdsWithoutEmptyString[0]} `;
        notChildrenIdsWithoutEmptyString.forEach((item) => {
          if (item !=notChildrenIdsWithoutEmptyString[0]) {
            notChildrenIdsCondition = notChildrenIdsCondition + ` or id(m) = ${item} `    ;
          }
        });
        notChildrenIdsCondition = notChildrenIdsCondition + ') ';  
        cypher =
          cypher + notChildrenIdsCondition;
      }
 



      cypher = cypher + ` RETURN n as parent,m as children, r as relation`;
      relation_filters = changeObjectKeyName(relation_filters, "2");
      children_filters = changeObjectKeyName(children_filters, "3");
      parameters = { ...parameters, ...children_filters, ...relation_filters };

      response = await this.neo4jService.read(cypher, parameters);

      return response["records"];
    } catch (error) {
      if (error.response?.code) {
        throw new HttpException(
          { message: error.response?.message, code: error.response?.code },
          error.status
        );
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  //////////////////////
  async loadById(
    id: number,
    leafType = '',
    rootLabels = [''],
    rootFilters: object,
    childrenLabels = [''],
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_children: string[] = [''],
    parentIdS:  string[] = [''],
  ) {
     try {
      const node = await this.neo4jService.findByIdAndFilters(id, rootLabels, rootFilters);

      // if (!node.length) {
      //   throw new HttpException({ key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { id } }, HttpStatus.NOT_FOUND);
      // }
  
      const firstLevelChildren = await this.findChildrensByIdAndNotLabelsNotChildrenIds(
        node.identity.low,
        node.labels,
        {},
        [],
        childrenLabels,
        childerenFilters,
        excluded_labels_for_children,
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
        parentIdS
      );


      if (!firstLevelChildren.length) {
        return { ...node.properties, id:node.identity.low };
      }

      const root_id = node.identity.low;

      const children = await Promise.all(
        firstLevelChildren.map(async (item) => {
          const firstLevelChildrensChildren = await this.neo4jService.findChildrensByIdAndNotLabels(
            item.get('children').identity.low,
            item.get('children').labels,
            { key: item.get('children').properties.key },
            [],
            [],
            childrensChildFilter,
            [],
            'PARENT_OF',
            { isDeleted: false },
            1,
          );

          if(item.get('children').labels.includes('Space')){
            item.get('children').properties.name = item.get('children').properties.architecturalCode + " / " + item.get('children').properties.name
          }

          return {
            labels: item.get('children').labels,
            ...item.get('children').properties,
            id: item.get('children').identity.low,
            leaf: firstLevelChildrensChildren.length <= 0 || item.get('children').labels.includes(leafType),
          };
        }),
      );
      

      if(children.length>1) {

        let _children =children.sort(customSort);
        
        return {
          ...node.properties,
          id: root_id,
          leaf: children.length <= 0,
          children:_children,
        };
      }
      
      else {
        return {
          ...node.properties,
          id: root_id,
          leaf: children.length <= 0,
          children,
        };
      }
     } catch (error) {
      console.log(error)
       throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async loadByPath(
    path: string[],
    label: string,
    leafType: string,
    rootLabels = [''],
    rootFilters: object,
    childerenLabel = [''],
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_parent: string[] = [''],
    excluded_labels_for_children: string[] = [''],
  ) {
    try {
      const rootWithChildren: any = await this.loadByLabel(
        label,
        rootFilters,
        leafType,

        childerenFilters,
        childrensChildFilter,
        excluded_labels_for_parent,
        {},
      );

      // referans tutucu
      const temp: any = new Map();

      for (const item of rootWithChildren.children) {
        temp[item.key] = item;
      }
      delete rootFilters['realm'];
      for (const item of path) {
        const loadedChildren = await this.loadByKey(
          item,
          leafType,
          rootLabels,
          rootFilters,
          childerenLabel,
          childerenFilters,
          childrensChildFilter,
          excluded_labels_for_children,
        );

        if (loadedChildren.children) {
          temp[item].children = loadedChildren.children.map((child: any) => ({
            ...child,
            id: child.id,
            leaf: child.leaf,
          }));
          for (const it of temp[item].children) {
            temp[it.key] = it;
          }
        }
      }
      return rootWithChildren;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async loadByPathById(
    labelOfRealmNode: string,
    labelOfRealmNodeFilters: object,
    leafType: string,
    pathOfNodes: object[],
    nodeFilters: object,
    childerenLabel = [''],
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_parent: string[] = [''],
    excluded_labels_for_children: string[] = ['']

  ) {
    try {
      const rootWithChildren: any = await this.loadByLabel(
        labelOfRealmNode,
        labelOfRealmNodeFilters,
        leafType,
        childerenFilters,
        childrensChildFilter,
        excluded_labels_for_parent,
        {}

      );

      // referans tutucu
      const temp: any = new Map();
      //temp[rootWithChildren.key] = rootWithChildren;
      for (const item of rootWithChildren.children) {
        temp[item.key] = item;
      }

       

      for (const item of pathOfNodes) {
        //console.log(item)
        const loadedChildren = await this.loadById(
          item['identity'].low,
          leafType,
          item['labels'],
          nodeFilters,
          childerenLabel,
          childerenFilters,
          childrensChildFilter,
          excluded_labels_for_children,
        );
         console.log(loadedChildren);

        if (loadedChildren.children) {
          temp[item['properties'].key].children = loadedChildren.children.map((child: any) => ({
            ...child,
            id: child.id,
            leaf: child.leaf,
          }));
          for (const it of temp[item['properties'].key].children) {
            temp[it.key] = it;
          }
        }
        
      }
     
      return rootWithChildren;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  
  async loadByPathByIdAndParentIds(
    labelOfRealmNode: string,
    labelOfRealmNodeFilters: object,
    leafType: string,
    pathOfNodes: object[],
    nodeFilters: object,
    childerenLabel = [''],
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_parent: string[] = [''],
    excluded_labels_for_children: string[] = [''],
    parentIdS

  ) {
    try {
      const rootWithChildren: any = await this.loadByLabelAndIds(
        labelOfRealmNode,
        labelOfRealmNodeFilters,
        leafType,
        childerenFilters,
        childrensChildFilter,
        excluded_labels_for_parent,
        {},
        parentIdS

      );

      // referans tutucu
      const temp: any = new Map();

      for (const item of rootWithChildren.children) {
        if (item) {
          temp[item.key] = item;
        }
        
      }

       

      for (const item of pathOfNodes) {

        const loadedChildren = await this.loadById(
          item['identity'].low,
          leafType,
          item['labels'],
          nodeFilters,
          childerenLabel,
          childerenFilters,
          childrensChildFilter,
          excluded_labels_for_children,
          parentIdS
        );
       
        if (temp[item['properties'].key]) {
          if (loadedChildren.children) {
            temp[item['properties'].key].children = loadedChildren.children.map((child: any) => ({
              ...child,
              id: child.id,
              leaf: child.leaf,
            }));
            for (const it of temp[item['properties'].key].children) {
              temp[it.key] = it;
            }
          }
        }
      
      }
     
      return rootWithChildren;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }



  async loadClassificationWithPath(path: string[], realm: string, language: string) {
    try {
      const rootWithChildren: any = await this.getClassificationRootAndChildrenByLanguageAndRealm(realm, language);

      // referans tutucu
      const temp: any = new Map();

      for (const item of rootWithChildren.children) {
        temp[item.key] = item;
      }
      for (const item of path) {
        const loadedChildren = await this.loadClassification(item, [temp[item].labels[0]], null);
        temp[item].children = loadedChildren.children.map((child: any) => ({
          ...child.properties,
          id: child.identity.low,
          leaf: child.leaf,
        }));
        for (const it of temp[item].children) {
          temp[it.key] = it;
        }
      }
      return rootWithChildren;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async getClassificationRootAndChildrenByLanguageAndRealm(realm: string, language: string) {
    try {
      const root_node = await this.neo4jService.findByLabelAndFilters(
        ['Classification'],
        { isDeleted: false, realm: realm },
        [],
      );
      const root_id = root_node[0]['_fields'][0]['identity'].low;
      // const firstNodes = await this.neo4jService.findChildrensByIdAndFilters(
      //   root_id,
      //   root_node[0]['_fields'][0].labels,
      //   { isDeleted: false },
      //   [],
      //   { isDeleted: false },
      //   'PARENT_OF',
      //   {},
      //   1
      // );
      const firstNodes = await this.neo4jService.findChildrensByIdAndFilters(
        root_id,
        ['Classification'],
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const childrenByLanguage = firstNodes.filter((item) => item['_fields'][1]['labels'][0].endsWith('_' + language));

      const children = await Promise.all(
        childrenByLanguage.map(async (item) => {
          // const temp = await this.neo4jService.findChildrensByIdAndFilters(
          //   item['_fields'][1]['identity'].low,
          //   item['_fields'][1].labels,
          //   { isDeleted: false },
          //   [],
          //   { isDeleted: false },
          //   'PARENT_OF',
          //   {},
          // );
          const temp = await this.neo4jService.findChildrensByIdAndFilters(
            item['_fields'][1]['identity'].low,
            [item['_fields'][1]['labels'][0]],
            { isDeleted: false },
            [],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );

          return {
            ...item['_fields'][1].properties,
            labels: item['_fields'][1]['labels'],
            id: item['_fields'][1]['identity'].low,
            leaf: temp.length <= 0,
          };
        }),
      );

      return {
        ...root_node[0]['_fields'][0].properties,
        id: root_id,
        leaf: children.length <= 0,
        children,
      };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async loadClassification(key: string, label: string[], header) {
    try {
      const node = await this.neo4jService.findByLabelAndFilters(label, { key, isDeleted: false }, []);

      if (!node.length) {
        throw new HttpException({ key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key: key } }, HttpStatus.NOT_FOUND);
      }
      // const temp2 = await this.neo4jService.findChildrensByLabelAndNotLabels(
      //   [],
      //   { isDeleted: false, key },
      //   [],
      //   [],
      //   { canDisplay: true, isDeleted: false },
      //   [],
      //   'PARENT_OF',
      //   {},
      //   1
      // );
      const temp2 = await this.neo4jService.findChildrensByIdAndFilters(
        node[0].get('n').identity.low,
        label,
        { isDeleted: false, key },
        [],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      const children = temp2.map((item) => item.get('children'));

      for (const item of children) {
        // const childrenOfItem = await this.neo4jService.findChildrensByLabelAndNotLabels(
        //   item.labels,
        //   { isDeleted: false, key: item.properties.key },
        //   [],
        //   [],
        //   { canDisplay: true, isDeleted: false },
        //   [],
        //   'PARENT_OF',
        //   {},
        //   1
        // );
        const childrenOfItem = await this.neo4jService.findChildrensByIdAndFilters(
          item.identity.low,
          item.labels,
          { isDeleted: false, key: item.properties.key },
          [],
          { canDisplay: true, isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        item.leaf = childrenOfItem.map((item) => item.get('children')).length <= 0;
        item.properties['labels'] = item.labels;
        item.properties['id'] = item.identity.low;
      }
      return { ...node[0].get('n'), children };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async getClassificationRootAndChildrenByLanguageAndRealmAndIsActive(
    realm: string,
    language: string,
    isActive: boolean,
  ) {
    try {
      const root_node = await this.neo4jService.findByLabelAndFilters(
        ['Classification'],
        { isDeleted: false, realm: realm, isActive },
        [],
      );
      const root_id = root_node[0]['_fields'][0]['identity'].low;
      // const firstNodes = await this.neo4jService.findChildrensByIdAndFilters(
      //   root_id,
      //   root_node[0]['_fields'][0].labels,
      //   { isDeleted: false, isActive },
      //   [],
      //   { isDeleted: false, isActive },
      //   'PARENT_OF',
      //   {},
      //   1
      // );
      const firstNodes = await this.neo4jService.findChildrensByIdAndFilters(
        root_id,
        [root_node[0]['_fields'][0]['labels'][0]],
        { isDeleted: false, isActive },
        [],
        { isDeleted: false, isActive },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      const childrenByLanguage = firstNodes.filter((item) => item['_fields'][1]['labels'][0].endsWith('_' + language));

      const children = await Promise.all(
        childrenByLanguage.map(async (item) => {
          // const temp = await this.neo4jService.findChildrensByIdAndFilters(
          //   item['_fields'][1]['identity'].low,
          //   item['_fields'][1].labels,
          //   { isDeleted: false, isActive },
          //   [],
          //   { isDeleted: false, isActive },
          //   'PARENT_OF',
          //   {},
          //   1
          // );
          const temp = await this.neo4jService.findChildrensByIdAndFilters(
            item['_fields'][1]['identity'].low,
            [item['_fields'][1]['labels'][0]],
            { isDeleted: false, isActive },
            [],
            { isDeleted: false, isActive },
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );
          return {
            ...item['_fields'][1].properties,
            id: item['_fields'][1]['identity'].low,
            leaf: temp.length <= 0,
          };
        }),
      );

      return {
        ...root_node[0]['_fields'][0].properties,
        id: root_id,
        leaf: children.length <= 0,
        children,
      };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async loadClassificationByIsActive(key: string, label: string[], header, isActive: boolean) {
    try {
      const node = await this.neo4jService.findByLabelAndFilters(label, { key, isActive });

      if (!node) {
        throw new HttpException({ key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key: key } }, HttpStatus.NOT_FOUND);
      }
      const temp2 = await this.neo4jService.findChildrensByLabelsAndFilters(
        label,
        { isDeleted: false, key, isActive },
        [],
        { canDisplay: true, isDeleted: false, isActive },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const children = temp2.map((item) => item.get('children'));
      for (const item of children) {
        // const childrenOfItem = await this.neo4jService.findChildrensByLabelAndNotLabels(
        //   item.labels,
        //   { isDeleted: false, key: item.properties.key, isActive },
        //   [],
        //   [],
        //   { canDisplay: true, isDeleted: false, isActive },
        //   [],
        //   'PARENT_OF',
        //   {},
        //   1
        // );
        const childrenOfItem = await this.neo4jService.findChildrensByLabelsAndFilters(
          [item.properties.labels[0]],
          { isDeleted: false, key: item.properties.key, isActive },
          [],
          { canDisplay: true, isDeleted: false, isActive },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        item.leaf = childrenOfItem.map((item) => item.get('children')).length <= 0;
      }
      return { ...node[0].get('n'), children };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async loadClassificationWithPathByIsActive(path: string[], realm: string, language: string, isActive: boolean) {
    try {
      const rootWithChildren: any = await this.getClassificationRootAndChildrenByLanguageAndRealmAndIsActive(
        realm,
        language,
        isActive,
      );

      // referans tutucu
      const temp: any = new Map();

      for (const item of rootWithChildren.children) {
        temp[item.key] = item;
      }
      for (const item of path) {
        const loadedChildren = await this.loadClassificationByIsActive(item['key'], item['label'], null, isActive);
        temp[item['key']].children = loadedChildren.children.map((child: any) => ({
          ...child.properties,
          id: child.identity.low,
          leaf: child.leaf,
        }));
        for (const it of temp[item['key']].children) {
          temp[it.key] = it;
        }
      }
      return rootWithChildren;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}

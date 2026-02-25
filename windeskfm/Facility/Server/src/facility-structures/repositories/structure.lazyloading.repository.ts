import { HttpException, Injectable, Logger } from '@nestjs/common';

import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { LazyLoadingRepository } from 'src/common/class/lazyLoading.dealer';
import { node_not_found } from 'src/common/const/custom.error.object';
import { RelationName } from 'src/common/const/relation.name.enum';
import { LazyLoadingPathDto } from 'src/common/dto/lazy.loading.path.dto';
import { LazyLoadingPathByIdDto } from 'src/common/dto/lazy.loading.path.id.dto';
import { LazyLoadingPathByKeyDto } from 'src/common/dto/lazy.loading.path.key.dto ';
import { FacilityLazyLoadingInterface } from 'src/common/interface/facility.lazyloading.interface';
import { LazyLoadingByKeyDto } from '../dto/lazy.loading.dto';

@Injectable()
export class FacilityStructureLazyLoadingRepository implements FacilityLazyLoadingInterface {
  constructor(
    private readonly lazyLoadingDealer: LazyLoadingRepository,
    private readonly neo4jService: Neo4jService,
  ) { }

  private readonly logger = new Logger(FacilityStructureLazyLoadingRepository.name);

  async getPathById(lazyLoadingPathByKeyDto: LazyLoadingPathByIdDto, header: any) {
    try {
      const { id, leafType, nodeLabels } = lazyLoadingPathByKeyDto;

      const { realm } = header;
      let cypher = `MATCH (n) WHERE id(n)=${+id} and n.isDeleted=false RETURN n`;
      const node = await this.neo4jService.read(cypher);
      let parents = [];
      if (node && node?.records?.length > 0) {
        parents = await (
          await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
            +id,
            nodeLabels,
            { isDeleted: false },
            [],
            { isDeleted: false },
            ['Root', 'FacilityStructure'],
            RelationName.PARENT_OF,
            {},
            '',
          )
        )
          .map((item) => item.get('parent'))
          .reverse();
      }

      const tree = await this.lazyLoadingDealer.loadByPathById(
        'FacilityStructure',
        { realm, isDeleted: false },
        leafType,
        parents,
        { isDeleted: false },
        [''],
        { isDeleted: false, canDisplay: true },
        { isDeleted: false, canDisplay: true },
      );
      let selectedPath = {};
      selectedPath[tree['key']] = true;
      parents.forEach((item) => {
        selectedPath[item.properties.key] = true;
      });
      tree['selectedPath'] = selectedPath;
      return tree;
    } catch (error) {}
  }

  async getPathByKey(lazyLoadingPathByKeyDto: LazyLoadingPathByKeyDto, header: any) {
    try {
      const { key, leafType, childrenLabels, rootLabels } = lazyLoadingPathByKeyDto;
      const { realm } = header;
      const node = await this.neo4jService.findByLabelAndFilters([], { key });
      if (!node.length) {
        throw new HttpException(node_not_found({ key }), 400);
      }

      const parents = await (
        await this.neo4jService.findChildrensByLabelAndNotLabels(
          [],
          {},
          ['Root', 'FacilityStructure'],
          [],
          { key },
          [],
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        )
      )
        // await this.neo4jService.findChildrensByLabelsAndFiltersWithNotLabels([], {}, [], { key }, [
        //   'Root',
        //   'FacilityStructure',
        // ])
        .map((item) => item.get('parent').properties.key)
        .reverse();

      const tree = await this.lazyLoadingDealer.loadByPath(
        parents,
        'FacilityStructure',
        leafType,
        rootLabels,
        { realm, isDeleted: false },
        childrenLabels,
        { isDeleted: false, canDisplay: true },
        { isDeleted: false, canDisplay: true },
      );
      return tree;
    } catch (error) {}
  }

  async findRootByRealm(header) {
    try {
      const { realm } = header;
      const tree = await this.lazyLoadingDealer.loadByLabel(
        'FacilityStructure',
        { realm, isDeleted: false },
        'Space',
        { isDeleted: false, canDisplay: true },
        { isDeleted: false, canDisplay: true },
        [''],
        header,
      );
      console.log(tree);
      return tree;
    } catch (error) {}
  }

  async getPath(lazyLoadingPathDto: LazyLoadingPathDto, header) {
    try {
      const { realm, language } = header;
      const { path } = lazyLoadingPathDto;

      const tree = await this.lazyLoadingDealer.loadByPath(
        path,
        'FacilityStructure',
        'Space',
        [''],
        { realm, isDeleted: false },
        [''],
        { isDeleted: false, canDisplay: true },
        { isDeleted: false, canDisplay: true },
      );
      return tree;
    } catch (error) {}
  }

  //REVISED FOR NEW NEO4J
  async findChildrensByKey(lazyLoadingByKeyDto: LazyLoadingByKeyDto, header) {
    try {
      const { key, childrenLabels, leafType, rootLabels } = lazyLoadingByKeyDto;
      const tree = await this.lazyLoadingDealer.loadByKey(
        key,
        leafType,
        rootLabels,
        { isDeleted: false, canDisplay: true },
        childrenLabels,
        { isDeleted: false, canDisplay: true },
        { isDeleted: false },
      );
      return tree;
    } catch (error) {}
  }

  async getTree(header) {
    const { realm } = header;

    this.logger.verbose(realm);

    if (!realm) throw new Error("Realm is required");

    const cypherQuery = `
  MATCH (l1:FacilityStructure)-[l1r:PARENT_OF]-(l2:Building)
        -[l2r:PARENT_OF]-(l3:Block)
        -[l3r:PARENT_OF]-(l4:Floor)
        -[l4r:PARENT_OF]-(l5:Space)
  WHERE
    l1.realm = $realm AND
    l1.isDeleted = false AND
    l2.isDeleted = false AND
    l3.isDeleted = false AND
    l4.isDeleted = false AND
    l5.isDeleted = false AND
    l1r.isDeleted = false AND
    l2r.isDeleted = false AND
    l3r.isDeleted = false AND
    l4r.isDeleted = false

  // 1. Group Spaces (l5) under their specific Floor (l4)
  WITH
    l1, l2, l3, l4,
    collect({
      label: head(labels(l5)),
      level: 5.0,
      key: l5.key,
      name: l5.name,
      code: l5.code // Assuming spaces might have codes/numbers
    }) AS spaces

  // 2. Group Floors (l4) under their specific Block (l3)
  WITH
    l1, l2, l3,
    collect({
      label: head(labels(l4)),
      level: 4.0,
      key: l4.key,
      name: l4.name,
      children: spaces
    }) AS floors

  // 3. Group Blocks (l3) under their specific Building (l2)
  WITH
    l1, l2,
    collect({
      label: head(labels(l3)),
      level: 3.0,
      key: l3.key,
      name: l3.name,
      children: floors
    }) AS blocks

  // 4. Group Buildings (l2) under their specific Facility (l1)
  WITH
    l1,
    collect({
      label: head(labels(l2)),
      level: 2.0,
      key: l2.key,
      name: l2.name,
      children: blocks
    }) AS buildings

  // 5. Return the Facility with the nested tree
  RETURN {
    label: head(labels(l1)),
    level: 1.0,
    key: l1.key,
    name: l1.name,
    children: buildings
  } AS structure
`;

    const response = await this.neo4jService.read(cypherQuery, { realm });

    if (response.records.length === 0) return [];

    const rawStructures = response.records.map(record => record.get('structure'));

    const resultJson = this.parseNeo4jIntegers(rawStructures);

    return resultJson;
  }

  async getAllParentsOfAnyGivenStructureId(structureId: number) {
    const cypherQuery = `
    MATCH (target)
    WHERE 
      id(target) = $structureId AND
      target.isDeleted = false

    // Find the path from the absolute Root (no incoming parents) down to the Target
    MATCH path = (root)-[:PARENT_OF*0..]->(target)
    WHERE 
      NOT (root)<-[:PARENT_OF]-() AND                      // Ensure we start at the very top
      ALL(n IN nodes(path) WHERE n.isDeleted = false) AND  // Ensure ancestors aren't deleted
      ALL(r IN relationships(path) WHERE r.isDeleted = false) // Ensure relations aren't deleted

    // Extract the nodes from the path and shape them like other lazy-loading responses
    WITH nodes(path) AS pathNodes
    UNWIND pathNodes AS node

    RETURN {
      label: head(labels(node)),
      key: node.key,
      id: id(node),
      name: node.name,
      level: CASE head(labels(node))
        WHEN 'FacilityStructure' THEN 1
        WHEN 'Building' THEN 2
        WHEN 'Block' THEN 3
        WHEN 'Floor' THEN 4
        WHEN 'Space' THEN 5
        ELSE 0
      END
    } AS structure
  `;

    const response = await this.neo4jService.read(cypherQuery, {
      structureId: this.neo4jService.int(structureId),
    });

    if (response.records.length === 0) return [];

    const rawStructures = response.records.map((record) => record.get('structure'));

    const resultJson = this.parseNeo4jIntegers(rawStructures);

    this.logger.verbose('All parents of any given structure id:', resultJson);

    return resultJson;
  }

  private parseNeo4jIntegers(obj) {
    if (obj === null || obj === undefined) return obj;

    // Handle Neo4j Integer object (check for low/high properties or verify prototype)
    if (typeof obj === 'object' && 'low' in obj && 'high' in obj) {
      // If you have neo4j-driver imported, you can use neo4j.integer.toNumber(obj)
      // Otherwise, this simple math works for numbers < 9 quadrillion:
      return obj.low;
    }

    // Handle Arrays (recursive)
    if (Array.isArray(obj)) {
      return obj.map(item => this.parseNeo4jIntegers(item));
    }

    // Handle Objects (recursive)
    if (typeof obj === 'object') {
      return Object.keys(obj).reduce((acc, key) => {
        acc[key] = this.parseNeo4jIntegers(obj[key]);
        return acc;
      }, {});
    }

    return obj;
  }
}

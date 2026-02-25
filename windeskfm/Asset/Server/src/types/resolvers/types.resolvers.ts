import { Args, Context, Int, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { TypesService } from '../services/types.service';
import { Type, TypeWhereProperties, TypeOptionProperties, SuperSet, Material } from 'src/graphql/gql-types';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { Roles } from 'nest-keycloak-connect';
import { SubRoles } from 'src/common/const/roles.enum';
import { TypesMaterialsLoader, TypesMeasurementUnitsLoader } from '../loaders/types.loader';

/**
 * Convert SuperSet enum to Neo4jLabelEnum
 */
function superSetToNeo4jLabel(superSet: SuperSet): Neo4jLabelEnum {
  switch (superSet) {
    case SuperSet.Spare:
      return Neo4jLabelEnum.SPARE;
    case SuperSet.Resource:
      return Neo4jLabelEnum.RESOURCE;
    case SuperSet.Component:
      return Neo4jLabelEnum.COMPONENT;
    default:
      return Neo4jLabelEnum.SPARE; // Default fallback
  }
}

@Resolver('Type')
export class TypesResolver {
  constructor(private readonly typesService: TypesService) {}

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Query('types')
  @NoCache()
  async getAllTypes(
    @Args('where')
    where: TypeWhereProperties = {
      superSet: SuperSet.All,
      searchString: null,
    },
    @Args('options')
    options: TypeOptionProperties,
    @Context() context,
  ): Promise<Type[]> {
    const headers = context.req.headers;
    //where.superSet = SuperSet.Resource                      /////////////////////TEST RESOURCE                        
    const { superSet, searchString } = where;
    let types = [];
    if (searchString == null || !searchString.length) {
      types = await this.typesService.getAllTypes(superSet, headers, options);
    }
    else {
     
    types = await this.typesService.getAllTypesBySearchString(superSet, headers, options, searchString);
    } 

    // Store superSet in context for field resolvers to use (convert to Neo4jLabelEnum)
    if (superSet !== SuperSet.All) {
      context._querySuperSet = superSetToNeo4jLabel(superSet);
    }

    // Ensure superSet is available in properties for batch loader
    // If superSet is not in properties, use the where.superSet parameter
    types = types.map((type: Type) => {
      if (!type.properties?.superSet && superSet !== SuperSet.All) {
        return {
          ...type,
          properties: {
            ...type.properties,
            superSet: superSet,
          },
        };
      }
      return type;
    });

    return types;
  }

  @ResolveField('materials')
  @NoCache()
  async getTypesMaterial(@Parent() type: Type, @Context() context): Promise<Material[]> {
    // Get superSet from type properties, context, or fallback to SPARE
    let superSet: Neo4jLabelEnum;
    
    if (type.properties?.superSet) {
      // Convert string SuperSet to Neo4jLabelEnum
      const superSetStr = type.properties.superSet as string;
      superSet = superSetToNeo4jLabel(superSetStr as SuperSet);
    } else if (context._querySuperSet) {
      superSet = context._querySuperSet as Neo4jLabelEnum;
    } else {
      superSet = Neo4jLabelEnum.SPARE; // Default fallback
    }
    
    const loaderKey = `materialsLoader_${superSet}`;
    
    if (!context[loaderKey]) {
      context[loaderKey] = new TypesMaterialsLoader(this.typesService, superSet);
    }

    const loader = context[loaderKey] as TypesMaterialsLoader;
    const materials = await loader.load(type.id.toString());
    
    return materials || [];
  }

  @ResolveField('measurementUnit')
  @NoCache()
  async getTypeMeasurementUnit(@Parent() type: Type, @Context() context): Promise<any> {
    const headers = context.req.headers;
    const userLanguage = headers?.language || 'en';
    const loaderKey = `measurementUnitsLoader_${userLanguage}`;
    
    // Initialize or get DataLoader from context
    if (!context[loaderKey]) {
      context[loaderKey] = new TypesMeasurementUnitsLoader(this.typesService, userLanguage);
    }

    const loader = context[loaderKey] as TypesMeasurementUnitsLoader;
    const unitNode = await loader.load(type.id.toString());
    
    return unitNode || null;
  }
}

@Resolver('Material')
export class MaterialResolver {
  constructor(private readonly typesService: TypesService) {}
  @ResolveField('wareHouses')
  @NoCache()
  async getMaterialWarehouses(@Parent() material: Material, @Context() context): Promise<any> {
    const headers = context.req.headers;

    console.log(
      material.id,
      await this.typesService.getMaterialWarehouses({
        materialId: `${material.id}`,
        materialLabels: material.labels,
        headers,
      }),
    );

    return await this.typesService.getMaterialWarehouses({
      materialId: `${material.id}`,
      materialLabels: material.labels,
      headers,
    });
  }
}

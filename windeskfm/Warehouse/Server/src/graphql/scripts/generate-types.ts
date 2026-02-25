import * as path from 'path';
import * as fs from 'fs';
import { OGM, generate } from '@neo4j/graphql-ogm';
import { parse, print } from 'graphql';

import { GraphQLDefinitionsFactory } from '@nestjs/graphql';
import { join } from 'path';
import typedefs from '../type-defs/typedefs';

const generateTypes = async () => {
  try {
    console.log('\x1b[36m', 'going for it 🥳');
    const ogm = new OGM({
      typeDefs: typedefs,
    });

    await ogm.init();
  
    await generate({
      ogm: ogm,
      outFile: path.join(
        process.cwd(),
        `./src/ogm/types/type-definition.ogm.GENERIC.ts`,
      ),
    });
    const parsedSchema = parse(typedefs.replaceAll('!', ''));

   

    const modifiedSchemaString = print({
      ...parsedSchema,
      definitions: parsedSchema.definitions.map((def) => {
        if (def.kind === 'ObjectTypeDefinition') {
          return {
            ...def,
            fields: def.fields.map((field) => ({
              ...field,
              directives: [],
            })),
            directives: [],
          };
        } else if (def.kind === 'UnionTypeDefinition') {
          return {
            ...def,
            directives: [],
          };
        } else {
          return def;
        }
      }),
    });

    await fs.promises.writeFile(
      path.join(
        process.cwd(),
        `./src/graphql/schema/type-definition.GENERIC.types.gql`,
      ),
      modifiedSchemaString,
      {
        flag: 'w',
      },
    );
    console.log('\x1b[32m', `We're good to go, Happy graphing 🚀`);
  } catch (e) {
    console.log('\x1b[31m', `Error: ${e}`);
  }
};
generateTypes();

const definitionsFactory = new GraphQLDefinitionsFactory();
definitionsFactory.generate({
  typePaths: [join(process.cwd(), 'src/**/schema/*.gql')],
  path: join(process.cwd(), 'src/graphql/gql-types.ts'),
  outputAs: 'interface',
});

import { GraphQLScalarType, Kind } from 'graphql';

const IntOrString = new GraphQLScalarType({
  name: 'IntOrString',
  description: 'Custom scalar type that accepts int or string and returns string',
  serialize(value) {
    if (typeof value === 'number' || typeof value === 'string') {
      return String(value);
    }
    throw new Error('IntOrString must be an integer or a string');
  },
  parseValue(value) {
    if (typeof value === 'number' || typeof value === 'string') {
      return String(value);
    }
    throw new Error('IntOrString must be an integer or a string');
  },
  parseLiteral(ast) {
    if (ast.kind === Kind.INT || ast.kind === Kind.STRING) {
      return ast.value;
    }
    throw new Error('IntOrString must be an integer or a string');
  },
});

export { IntOrString };

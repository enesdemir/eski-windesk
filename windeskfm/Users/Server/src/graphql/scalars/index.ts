import { GraphQLScalarType, Kind } from 'graphql';
import * as moment from 'moment';

const TimeStampToDate = new GraphQLScalarType({
  name: 'TimeStampToDate',
  description: 'Custom scalar type that accepts tımestamp and returns date strıng',
  serialize(value) {
    if (typeof value === 'number') {
      return moment.unix(value / 1000).format('DD MMM YYYY hh:mm a');
    }
    throw new Error('value must be an integer ');
  },
  parseValue(value) {
    if (typeof value === 'number') {
      return moment.unix(value / 1000).format('DD MMM YYYY hh:mm a');
    }
    throw new Error('value must be an integer ');
  },
  parseLiteral(ast) {
    if (ast.kind === Kind.INT) {
      return ast.value;
    }
    throw new Error('IntOrString must be an integer or a string');
  },
});

export { TimeStampToDate };

const Void = new GraphQLScalarType({
  name: 'Void',

  description: 'Represents NULL values',

  serialize() {
    return null;
  },

  parseValue() {
    return null;
  },

  parseLiteral() {
    return null;
  },
});
export { Void };



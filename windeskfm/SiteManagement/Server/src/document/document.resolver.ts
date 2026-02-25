import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';

import { ConfigService } from '@nestjs/config';
import { DocumentService } from './services/document.service';

@Resolver()
export class DocumentResolver {
  constructor(private readonly documentService: DocumentService, private readonly configService: ConfigService) {}

  // @Mutation('createDocument')
  // async createDocument(@Args('input') input: any, @Context() context) {
  //   // try {
  //   //   const { headers } = context.req;
  //   //   const createdPackage = await this.documentService.createDocument(input, headers);
  //   //   const returnValues = {
  //   //     result: createdPackage,
  //   //     success: true,
  //   //     message: 'Document created successfully',
  //   //     statusCode: 200,
  //   //   };
  //   //   return returnValues;
  //   // } catch (err) {
  //   //   console.log('err', err);
  //   //   return {
  //   //     result: err,
  //   //     success: false,
  //   //     message: err.response.data.message,
  //   //     statusCode: err.response.status,
  //   //   };
  //   // }
  // }
}

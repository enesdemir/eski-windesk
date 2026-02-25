// import { Args, Context, Mutation, Query, Resolver } from "@nestjs/graphql";
// import { AuthenticatedUser, Roles } from "nest-keycloak-connect";
// import { SubRoles } from "src/common/const/roles.enum";
// import { BLOKGRUP, Data } from "src/graphql/gql-types";
// import { SapService } from "./sap.service";


// @Resolver('Sap')
// export class SapResolver {
//   constructor(private readonly sapService: SapService) { }
    
//     @Roles({ roles: [SubRoles.CreateWorkorder] }) 
//     @Mutation('create')
//     async create(
//     @AuthenticatedUser() user,
//     @Context() context,
//     @Args('mahalInput') data: Data
//   ) {
//     context.req.headers['user'] = { id: user.sub };
//     return await this.sapService.create(data, context.req.headers);
//   }

//     @Roles({ roles: [SubRoles.CreateWorkorder] }) 
//     @Query('getAllEmployees')
//     async getAllEmployees(
//     @AuthenticatedUser() user,
//     @Args('sapInput') sapInput: BLOKGRUP,
//     @Context() context,
//     ) {
//     context.req.headers['user'] = { id: user.sub };
//     return await this.sapService.getAllEmployees();
//     }


// } 
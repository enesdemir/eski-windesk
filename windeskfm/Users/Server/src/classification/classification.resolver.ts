import { Context, Resolver, Query } from "@nestjs/graphql";
import { ClassificationService } from "./classification.service";
import { AuthenticatedUser } from "nest-keycloak-connect";
import { Param } from "@nestjs/common";

@Resolver('Classification')
export class ClassificationResolver {
    constructor(private readonly classificationService: ClassificationService) { }
    
    @Query('getEmployeeCategory')
    async getEmployeeCategory (
        @AuthenticatedUser() user,
        @Param('code') code: string, 
        @Context() context
    ): Promise<any> {
        context.req.headers['user'] = { id: user.sub }
        return this.classificationService.getEmployeeCategory(code, context.req.headers);
    }
}
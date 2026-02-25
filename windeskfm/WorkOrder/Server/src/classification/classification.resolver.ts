import { Context, Resolver, Query } from "@nestjs/graphql";
import { ClassificationService } from "./classification.service";
import { AuthenticatedUser } from "nest-keycloak-connect";

@Resolver('Classification')
export class ClassificationResolver {
    constructor(private readonly classificationService: ClassificationService) { }
    
    @Query('getRequestTypeWithTaskCount')
    async getRequestTypeWithTaskCount(
        @AuthenticatedUser() user,
        @Context() context
    ): Promise<any> {
        context.req.headers['user'] = { id: user.sub }
        return this.classificationService.getRequestTypeWithTaskCount(context.req.headers);
    }
}
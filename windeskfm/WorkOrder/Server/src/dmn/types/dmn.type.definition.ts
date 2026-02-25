export const dmnModuleTypeSchema = `#graphql

type DMN2{
    id: Int
    name: String
    rules: String
    argWeight: String
    columnSchema: String
    WorkSpace: WorkSpace @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

`;

export default dmnModuleTypeSchema;

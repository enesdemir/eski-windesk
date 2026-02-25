import type { SelectionSetNode, DocumentNode } from "graphql";
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<
  T extends { [key: string]: unknown },
  K extends keyof T
> = { [_ in K]?: never };
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
    };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  /** The `String` scalar type represents textual data, represented as UTF-8 character sequences. The String type is most often used by GraphQL to represent free-form human-readable text. */
  String: { input: string; output: string };
  /** The `Boolean` scalar type represents `true` or `false`. */
  Boolean: { input: boolean; output: boolean };
  /** The `Int` scalar type represents non-fractional signed whole numeric values. Int can represent values between -(2^31) and 2^31 - 1. */
  Int: { input: number; output: number };
  /** The `Float` scalar type represents signed double-precision fractional values as specified by [IEEE 754](https://en.wikipedia.org/wiki/IEEE_floating_point). */
  Float: { input: number; output: number };
  /** A local datetime, represented as 'YYYY-MM-DDTHH:MM:SS' */
  LocalDateTime: { input: any; output: any };
};

export type Query = {
  __typename?: "Query";
  formMains: Array<FormMain>;
  formMainsConnection: FormMainsConnection;
  formMainsAggregate: FormMainAggregateSelection;
  formTypeMains: Array<FormTypeMain>;
  formTypeMainsConnection: FormTypeMainsConnection;
  formTypeMainsAggregate: FormTypeMainAggregateSelection;
  formTypes: Array<FormType>;
  formTypesConnection: FormTypesConnection;
  formTypesAggregate: FormTypeAggregateSelection;
  forms: Array<Form>;
  formsConnection: FormsConnection;
  formsAggregate: FormAggregateSelection;
  formRevisions: Array<FormRevision>;
  formRevisionsConnection: FormRevisionsConnection;
  formRevisionsAggregate: FormRevisionAggregateSelection;
  formResponseMains: Array<FormResponseMain>;
  formResponseMainsConnection: FormResponseMainsConnection;
  formResponseMainsAggregate: FormResponseMainAggregateSelection;
  formResponses: Array<FormResponse>;
  formResponsesConnection: FormResponsesConnection;
  formResponsesAggregate: FormResponseAggregateSelection;
};

export type QueryFormMainsArgs = {
  where?: InputMaybe<FormMainWhere>;
  options?: InputMaybe<FormMainOptions>;
};

export type QueryFormMainsConnectionArgs = {
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  where?: InputMaybe<FormMainWhere>;
  sort?: InputMaybe<Array<InputMaybe<FormMainSort>>>;
};

export type QueryFormMainsAggregateArgs = {
  where?: InputMaybe<FormMainWhere>;
};

export type QueryFormTypeMainsArgs = {
  where?: InputMaybe<FormTypeMainWhere>;
  options?: InputMaybe<FormTypeMainOptions>;
};

export type QueryFormTypeMainsConnectionArgs = {
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  where?: InputMaybe<FormTypeMainWhere>;
  sort?: InputMaybe<Array<InputMaybe<FormTypeMainSort>>>;
};

export type QueryFormTypeMainsAggregateArgs = {
  where?: InputMaybe<FormTypeMainWhere>;
};

export type QueryFormTypesArgs = {
  where?: InputMaybe<FormTypeWhere>;
  options?: InputMaybe<FormTypeOptions>;
};

export type QueryFormTypesConnectionArgs = {
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  where?: InputMaybe<FormTypeWhere>;
  sort?: InputMaybe<Array<InputMaybe<FormTypeSort>>>;
};

export type QueryFormTypesAggregateArgs = {
  where?: InputMaybe<FormTypeWhere>;
};

export type QueryFormsArgs = {
  where?: InputMaybe<FormWhere>;
  options?: InputMaybe<FormOptions>;
};

export type QueryFormsConnectionArgs = {
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  where?: InputMaybe<FormWhere>;
  sort?: InputMaybe<Array<InputMaybe<FormSort>>>;
};

export type QueryFormsAggregateArgs = {
  where?: InputMaybe<FormWhere>;
};

export type QueryFormRevisionsArgs = {
  where?: InputMaybe<FormRevisionWhere>;
  options?: InputMaybe<FormRevisionOptions>;
};

export type QueryFormRevisionsConnectionArgs = {
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  where?: InputMaybe<FormRevisionWhere>;
  sort?: InputMaybe<Array<InputMaybe<FormRevisionSort>>>;
};

export type QueryFormRevisionsAggregateArgs = {
  where?: InputMaybe<FormRevisionWhere>;
};

export type QueryFormResponseMainsArgs = {
  where?: InputMaybe<FormResponseMainWhere>;
  options?: InputMaybe<FormResponseMainOptions>;
};

export type QueryFormResponseMainsConnectionArgs = {
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  where?: InputMaybe<FormResponseMainWhere>;
  sort?: InputMaybe<Array<InputMaybe<FormResponseMainSort>>>;
};

export type QueryFormResponseMainsAggregateArgs = {
  where?: InputMaybe<FormResponseMainWhere>;
};

export type QueryFormResponsesArgs = {
  where?: InputMaybe<FormResponseWhere>;
  options?: InputMaybe<FormResponseOptions>;
};

export type QueryFormResponsesConnectionArgs = {
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  where?: InputMaybe<FormResponseWhere>;
  sort?: InputMaybe<Array<InputMaybe<FormResponseSort>>>;
};

export type QueryFormResponsesAggregateArgs = {
  where?: InputMaybe<FormResponseWhere>;
};

export type Mutation = {
  __typename?: "Mutation";
  createFormMains: CreateFormMainsMutationResponse;
  deleteFormMains: DeleteInfo;
  updateFormMains: UpdateFormMainsMutationResponse;
  createFormTypeMains: CreateFormTypeMainsMutationResponse;
  deleteFormTypeMains: DeleteInfo;
  updateFormTypeMains: UpdateFormTypeMainsMutationResponse;
  createFormTypes: CreateFormTypesMutationResponse;
  deleteFormTypes: DeleteInfo;
  updateFormTypes: UpdateFormTypesMutationResponse;
  createForms: CreateFormsMutationResponse;
  deleteForms: DeleteInfo;
  updateForms: UpdateFormsMutationResponse;
  createFormRevisions: CreateFormRevisionsMutationResponse;
  deleteFormRevisions: DeleteInfo;
  updateFormRevisions: UpdateFormRevisionsMutationResponse;
  createFormResponseMains: CreateFormResponseMainsMutationResponse;
  deleteFormResponseMains: DeleteInfo;
  updateFormResponseMains: UpdateFormResponseMainsMutationResponse;
  createFormResponses: CreateFormResponsesMutationResponse;
  deleteFormResponses: DeleteInfo;
  updateFormResponses: UpdateFormResponsesMutationResponse;
};

export type MutationCreateFormMainsArgs = {
  input: Array<FormMainCreateInput>;
};

export type MutationDeleteFormMainsArgs = {
  where?: InputMaybe<FormMainWhere>;
  delete?: InputMaybe<FormMainDeleteInput>;
};

export type MutationUpdateFormMainsArgs = {
  where?: InputMaybe<FormMainWhere>;
  update?: InputMaybe<FormMainUpdateInput>;
  connect?: InputMaybe<FormMainConnectInput>;
  disconnect?: InputMaybe<FormMainDisconnectInput>;
  create?: InputMaybe<FormMainRelationInput>;
  delete?: InputMaybe<FormMainDeleteInput>;
  connectOrCreate?: InputMaybe<FormMainConnectOrCreateInput>;
};

export type MutationCreateFormTypeMainsArgs = {
  input: Array<FormTypeMainCreateInput>;
};

export type MutationDeleteFormTypeMainsArgs = {
  where?: InputMaybe<FormTypeMainWhere>;
  delete?: InputMaybe<FormTypeMainDeleteInput>;
};

export type MutationUpdateFormTypeMainsArgs = {
  where?: InputMaybe<FormTypeMainWhere>;
  update?: InputMaybe<FormTypeMainUpdateInput>;
  connect?: InputMaybe<FormTypeMainConnectInput>;
  disconnect?: InputMaybe<FormTypeMainDisconnectInput>;
  create?: InputMaybe<FormTypeMainRelationInput>;
  delete?: InputMaybe<FormTypeMainDeleteInput>;
  connectOrCreate?: InputMaybe<FormTypeMainConnectOrCreateInput>;
};

export type MutationCreateFormTypesArgs = {
  input: Array<FormTypeCreateInput>;
};

export type MutationDeleteFormTypesArgs = {
  where?: InputMaybe<FormTypeWhere>;
  delete?: InputMaybe<FormTypeDeleteInput>;
};

export type MutationUpdateFormTypesArgs = {
  where?: InputMaybe<FormTypeWhere>;
  update?: InputMaybe<FormTypeUpdateInput>;
  connect?: InputMaybe<FormTypeConnectInput>;
  disconnect?: InputMaybe<FormTypeDisconnectInput>;
  create?: InputMaybe<FormTypeRelationInput>;
  delete?: InputMaybe<FormTypeDeleteInput>;
  connectOrCreate?: InputMaybe<FormTypeConnectOrCreateInput>;
};

export type MutationCreateFormsArgs = {
  input: Array<FormCreateInput>;
};

export type MutationDeleteFormsArgs = {
  where?: InputMaybe<FormWhere>;
  delete?: InputMaybe<FormDeleteInput>;
};

export type MutationUpdateFormsArgs = {
  where?: InputMaybe<FormWhere>;
  update?: InputMaybe<FormUpdateInput>;
  connect?: InputMaybe<FormConnectInput>;
  disconnect?: InputMaybe<FormDisconnectInput>;
  create?: InputMaybe<FormRelationInput>;
  delete?: InputMaybe<FormDeleteInput>;
  connectOrCreate?: InputMaybe<FormConnectOrCreateInput>;
};

export type MutationCreateFormRevisionsArgs = {
  input: Array<FormRevisionCreateInput>;
};

export type MutationDeleteFormRevisionsArgs = {
  where?: InputMaybe<FormRevisionWhere>;
  delete?: InputMaybe<FormRevisionDeleteInput>;
};

export type MutationUpdateFormRevisionsArgs = {
  where?: InputMaybe<FormRevisionWhere>;
  update?: InputMaybe<FormRevisionUpdateInput>;
  connect?: InputMaybe<FormRevisionConnectInput>;
  disconnect?: InputMaybe<FormRevisionDisconnectInput>;
  create?: InputMaybe<FormRevisionRelationInput>;
  delete?: InputMaybe<FormRevisionDeleteInput>;
  connectOrCreate?: InputMaybe<FormRevisionConnectOrCreateInput>;
};

export type MutationCreateFormResponseMainsArgs = {
  input: Array<FormResponseMainCreateInput>;
};

export type MutationDeleteFormResponseMainsArgs = {
  where?: InputMaybe<FormResponseMainWhere>;
  delete?: InputMaybe<FormResponseMainDeleteInput>;
};

export type MutationUpdateFormResponseMainsArgs = {
  where?: InputMaybe<FormResponseMainWhere>;
  update?: InputMaybe<FormResponseMainUpdateInput>;
  connect?: InputMaybe<FormResponseMainConnectInput>;
  disconnect?: InputMaybe<FormResponseMainDisconnectInput>;
  create?: InputMaybe<FormResponseMainRelationInput>;
  delete?: InputMaybe<FormResponseMainDeleteInput>;
  connectOrCreate?: InputMaybe<FormResponseMainConnectOrCreateInput>;
};

export type MutationCreateFormResponsesArgs = {
  input: Array<FormResponseCreateInput>;
};

export type MutationDeleteFormResponsesArgs = {
  where?: InputMaybe<FormResponseWhere>;
  delete?: InputMaybe<FormResponseDeleteInput>;
};

export type MutationUpdateFormResponsesArgs = {
  where?: InputMaybe<FormResponseWhere>;
  update?: InputMaybe<FormResponseUpdateInput>;
  connect?: InputMaybe<FormResponseConnectInput>;
  disconnect?: InputMaybe<FormResponseDisconnectInput>;
  create?: InputMaybe<FormResponseRelationInput>;
  delete?: InputMaybe<FormResponseDeleteInput>;
  connectOrCreate?: InputMaybe<FormResponseConnectOrCreateInput>;
};

/** An enum for sorting in either ascending or descending order. */
export enum SortDirection {
  /** Sort by field values in ascending order. */
  Asc = "ASC",
  /** Sort by field values in descending order. */
  Desc = "DESC",
}

export type ParentOfProperties = {
  isDeleted?: Maybe<Scalars["Boolean"]["output"]>;
  isCanceled?: Maybe<Scalars["Boolean"]["output"]>;
  id?: Maybe<Scalars["Int"]["output"]>;
};

export type CreateFormMainsMutationResponse = {
  __typename?: "CreateFormMainsMutationResponse";
  info: CreateInfo;
  formMains: Array<FormMain>;
};

export type CreateFormResponseMainsMutationResponse = {
  __typename?: "CreateFormResponseMainsMutationResponse";
  info: CreateInfo;
  formResponseMains: Array<FormResponseMain>;
};

export type CreateFormResponsesMutationResponse = {
  __typename?: "CreateFormResponsesMutationResponse";
  info: CreateInfo;
  formResponses: Array<FormResponse>;
};

export type CreateFormRevisionsMutationResponse = {
  __typename?: "CreateFormRevisionsMutationResponse";
  info: CreateInfo;
  formRevisions: Array<FormRevision>;
};

export type CreateFormsMutationResponse = {
  __typename?: "CreateFormsMutationResponse";
  info: CreateInfo;
  forms: Array<Form>;
};

export type CreateFormTypeMainsMutationResponse = {
  __typename?: "CreateFormTypeMainsMutationResponse";
  info: CreateInfo;
  formTypeMains: Array<FormTypeMain>;
};

export type CreateFormTypesMutationResponse = {
  __typename?: "CreateFormTypesMutationResponse";
  info: CreateInfo;
  formTypes: Array<FormType>;
};

/** Information about the number of nodes and relationships created during a create mutation */
export type CreateInfo = {
  __typename?: "CreateInfo";
  /** @deprecated This field has been deprecated because bookmarks are now handled by the driver. */
  bookmark?: Maybe<Scalars["String"]["output"]>;
  nodesCreated: Scalars["Int"]["output"];
  relationshipsCreated: Scalars["Int"]["output"];
};

/** Information about the number of nodes and relationships deleted during a delete mutation */
export type DeleteInfo = {
  __typename?: "DeleteInfo";
  /** @deprecated This field has been deprecated because bookmarks are now handled by the driver. */
  bookmark?: Maybe<Scalars["String"]["output"]>;
  nodesDeleted: Scalars["Int"]["output"];
  relationshipsDeleted: Scalars["Int"]["output"];
};

export type Form = {
  __typename?: "Form";
  id?: Maybe<Scalars["Int"]["output"]>;
  labels?: Maybe<Array<Scalars["String"]["output"]>>;
  name: Scalars["String"]["output"];
  description?: Maybe<Scalars["String"]["output"]>;
  canDelete: Scalars["Boolean"]["output"];
  canDisplay: Scalars["Boolean"]["output"];
  isDeleted: Scalars["Boolean"]["output"];
  isCanceled: Scalars["Boolean"]["output"];
  isActive: Scalars["Boolean"]["output"];
  key: Scalars["String"]["output"];
  createdAt?: Maybe<Scalars["LocalDateTime"]["output"]>;
  updatedAt?: Maybe<Scalars["LocalDateTime"]["output"]>;
  formTypeAggregate?: Maybe<FormFormTypeFormTypeAggregationSelection>;
  formType?: Maybe<FormType>;
  formRevisionsAggregate?: Maybe<FormFormRevisionFormRevisionsAggregationSelection>;
  formRevisions: Array<FormRevision>;
  formTypeConnection: FormFormTypeConnection;
  formRevisionsConnection: FormFormRevisionsConnection;
};

export type FormFormTypeAggregateArgs = {
  where?: InputMaybe<FormTypeWhere>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormFormTypeArgs = {
  where?: InputMaybe<FormTypeWhere>;
  options?: InputMaybe<FormTypeOptions>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormFormRevisionsAggregateArgs = {
  where?: InputMaybe<FormRevisionWhere>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormFormRevisionsArgs = {
  where?: InputMaybe<FormRevisionWhere>;
  options?: InputMaybe<FormRevisionOptions>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormFormTypeConnectionArgs = {
  where?: InputMaybe<FormFormTypeConnectionWhere>;
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
  sort?: InputMaybe<Array<FormFormTypeConnectionSort>>;
};

export type FormFormRevisionsConnectionArgs = {
  where?: InputMaybe<FormFormRevisionsConnectionWhere>;
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
  sort?: InputMaybe<Array<FormFormRevisionsConnectionSort>>;
};

export type FormAggregateSelection = {
  __typename?: "FormAggregateSelection";
  count: Scalars["Int"]["output"];
  id: IntAggregateSelectionNullable;
  name: StringAggregateSelectionNonNullable;
  description: StringAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormEdge = {
  __typename?: "FormEdge";
  cursor: Scalars["String"]["output"];
  node: Form;
};

export type FormFormRevisionFormRevisionsAggregationSelection = {
  __typename?: "FormFormRevisionFormRevisionsAggregationSelection";
  count: Scalars["Int"]["output"];
  node?: Maybe<FormFormRevisionFormRevisionsNodeAggregateSelection>;
  edge?: Maybe<FormFormRevisionFormRevisionsEdgeAggregateSelection>;
};

export type FormFormRevisionFormRevisionsEdgeAggregateSelection = {
  __typename?: "FormFormRevisionFormRevisionsEdgeAggregateSelection";
  id: IntAggregateSelectionNullable;
};

export type FormFormRevisionFormRevisionsNodeAggregateSelection = {
  __typename?: "FormFormRevisionFormRevisionsNodeAggregateSelection";
  id: IntAggregateSelectionNullable;
  name: StringAggregateSelectionNonNullable;
  description: StringAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  formJson: StringAggregateSelectionNonNullable;
  revisionNumber: IntAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormFormRevisionsConnection = {
  __typename?: "FormFormRevisionsConnection";
  edges: Array<FormFormRevisionsRelationship>;
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
};

export type FormFormRevisionsRelationship = ParentOfProperties & {
  __typename?: "FormFormRevisionsRelationship";
  cursor: Scalars["String"]["output"];
  node: FormRevision;
  isDeleted?: Maybe<Scalars["Boolean"]["output"]>;
  isCanceled?: Maybe<Scalars["Boolean"]["output"]>;
  id?: Maybe<Scalars["Int"]["output"]>;
};

export type FormFormTypeConnection = {
  __typename?: "FormFormTypeConnection";
  edges: Array<FormFormTypeRelationship>;
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
};

export type FormFormTypeFormTypeAggregationSelection = {
  __typename?: "FormFormTypeFormTypeAggregationSelection";
  count: Scalars["Int"]["output"];
  node?: Maybe<FormFormTypeFormTypeNodeAggregateSelection>;
  edge?: Maybe<FormFormTypeFormTypeEdgeAggregateSelection>;
};

export type FormFormTypeFormTypeEdgeAggregateSelection = {
  __typename?: "FormFormTypeFormTypeEdgeAggregateSelection";
  id: IntAggregateSelectionNullable;
};

export type FormFormTypeFormTypeNodeAggregateSelection = {
  __typename?: "FormFormTypeFormTypeNodeAggregateSelection";
  id: IntAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  name: StringAggregateSelectionNonNullable;
  elements: StringAggregateSelectionNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormFormTypeRelationship = ParentOfProperties & {
  __typename?: "FormFormTypeRelationship";
  cursor: Scalars["String"]["output"];
  node: FormType;
  isDeleted?: Maybe<Scalars["Boolean"]["output"]>;
  isCanceled?: Maybe<Scalars["Boolean"]["output"]>;
  id?: Maybe<Scalars["Int"]["output"]>;
};

export type FormMain = {
  __typename?: "FormMain";
  canDelete: Scalars["Boolean"]["output"];
  id?: Maybe<Scalars["Int"]["output"]>;
  isActive: Scalars["Boolean"]["output"];
  isCanceled: Scalars["Boolean"]["output"];
  isDeleted: Scalars["Boolean"]["output"];
  key: Scalars["String"]["output"];
  labels?: Maybe<Array<Scalars["String"]["output"]>>;
  name: Scalars["String"]["output"];
  realm: Scalars["String"]["output"];
  createdAt?: Maybe<Scalars["LocalDateTime"]["output"]>;
  updatedAt?: Maybe<Scalars["LocalDateTime"]["output"]>;
  formTypeMainAggregate?: Maybe<FormMainFormTypeMainFormTypeMainAggregationSelection>;
  formTypeMain: Array<FormTypeMain>;
  formTypeMainConnection: FormMainFormTypeMainConnection;
};

export type FormMainFormTypeMainAggregateArgs = {
  where?: InputMaybe<FormTypeMainWhere>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormMainFormTypeMainArgs = {
  where?: InputMaybe<FormTypeMainWhere>;
  options?: InputMaybe<FormTypeMainOptions>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormMainFormTypeMainConnectionArgs = {
  where?: InputMaybe<FormMainFormTypeMainConnectionWhere>;
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
  sort?: InputMaybe<Array<FormMainFormTypeMainConnectionSort>>;
};

export type FormMainAggregateSelection = {
  __typename?: "FormMainAggregateSelection";
  count: Scalars["Int"]["output"];
  id: IntAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  name: StringAggregateSelectionNonNullable;
  realm: StringAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormMainEdge = {
  __typename?: "FormMainEdge";
  cursor: Scalars["String"]["output"];
  node: FormMain;
};

export type FormMainFormTypeMainConnection = {
  __typename?: "FormMainFormTypeMainConnection";
  edges: Array<FormMainFormTypeMainRelationship>;
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
};

export type FormMainFormTypeMainFormTypeMainAggregationSelection = {
  __typename?: "FormMainFormTypeMainFormTypeMainAggregationSelection";
  count: Scalars["Int"]["output"];
  node?: Maybe<FormMainFormTypeMainFormTypeMainNodeAggregateSelection>;
  edge?: Maybe<FormMainFormTypeMainFormTypeMainEdgeAggregateSelection>;
};

export type FormMainFormTypeMainFormTypeMainEdgeAggregateSelection = {
  __typename?: "FormMainFormTypeMainFormTypeMainEdgeAggregateSelection";
  id: IntAggregateSelectionNullable;
};

export type FormMainFormTypeMainFormTypeMainNodeAggregateSelection = {
  __typename?: "FormMainFormTypeMainFormTypeMainNodeAggregateSelection";
  id: IntAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  name: StringAggregateSelectionNonNullable;
  realm: StringAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormMainFormTypeMainRelationship = ParentOfProperties & {
  __typename?: "FormMainFormTypeMainRelationship";
  cursor: Scalars["String"]["output"];
  node: FormTypeMain;
  isDeleted?: Maybe<Scalars["Boolean"]["output"]>;
  isCanceled?: Maybe<Scalars["Boolean"]["output"]>;
  id?: Maybe<Scalars["Int"]["output"]>;
};

export type FormMainsConnection = {
  __typename?: "FormMainsConnection";
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
  edges: Array<FormMainEdge>;
};

export type FormResponse = {
  __typename?: "FormResponse";
  id?: Maybe<Scalars["Int"]["output"]>;
  labels?: Maybe<Array<Scalars["String"]["output"]>>;
  canDelete: Scalars["Boolean"]["output"];
  canDisplay: Scalars["Boolean"]["output"];
  isDeleted: Scalars["Boolean"]["output"];
  isCanceled: Scalars["Boolean"]["output"];
  isActive: Scalars["Boolean"]["output"];
  key: Scalars["String"]["output"];
  responseJson: Scalars["String"]["output"];
  isDraft: Scalars["Boolean"]["output"];
  createdAt?: Maybe<Scalars["LocalDateTime"]["output"]>;
  updatedAt?: Maybe<Scalars["LocalDateTime"]["output"]>;
  formResponseMainAggregate?: Maybe<FormResponseFormResponseMainFormResponseMainAggregationSelection>;
  formResponseMain: FormResponseMain;
  formRevisionAggregate?: Maybe<FormResponseFormRevisionFormRevisionAggregationSelection>;
  formRevision: FormRevision;
  formResponseMainConnection: FormResponseFormResponseMainConnection;
  formRevisionConnection: FormResponseFormRevisionConnection;
};

export type FormResponseFormResponseMainAggregateArgs = {
  where?: InputMaybe<FormResponseMainWhere>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormResponseFormResponseMainArgs = {
  where?: InputMaybe<FormResponseMainWhere>;
  options?: InputMaybe<FormResponseMainOptions>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormResponseFormRevisionAggregateArgs = {
  where?: InputMaybe<FormRevisionWhere>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormResponseFormRevisionArgs = {
  where?: InputMaybe<FormRevisionWhere>;
  options?: InputMaybe<FormRevisionOptions>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormResponseFormResponseMainConnectionArgs = {
  where?: InputMaybe<FormResponseFormResponseMainConnectionWhere>;
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
  sort?: InputMaybe<Array<FormResponseFormResponseMainConnectionSort>>;
};

export type FormResponseFormRevisionConnectionArgs = {
  where?: InputMaybe<FormResponseFormRevisionConnectionWhere>;
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
  sort?: InputMaybe<Array<FormResponseFormRevisionConnectionSort>>;
};

export type FormResponseAggregateSelection = {
  __typename?: "FormResponseAggregateSelection";
  count: Scalars["Int"]["output"];
  id: IntAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  responseJson: StringAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormResponseEdge = {
  __typename?: "FormResponseEdge";
  cursor: Scalars["String"]["output"];
  node: FormResponse;
};

export type FormResponseFormResponseMainConnection = {
  __typename?: "FormResponseFormResponseMainConnection";
  edges: Array<FormResponseFormResponseMainRelationship>;
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
};

export type FormResponseFormResponseMainFormResponseMainAggregationSelection = {
  __typename?: "FormResponseFormResponseMainFormResponseMainAggregationSelection";
  count: Scalars["Int"]["output"];
  node?: Maybe<FormResponseFormResponseMainFormResponseMainNodeAggregateSelection>;
  edge?: Maybe<FormResponseFormResponseMainFormResponseMainEdgeAggregateSelection>;
};

export type FormResponseFormResponseMainFormResponseMainEdgeAggregateSelection =
  {
    __typename?: "FormResponseFormResponseMainFormResponseMainEdgeAggregateSelection";
    id: IntAggregateSelectionNullable;
  };

export type FormResponseFormResponseMainFormResponseMainNodeAggregateSelection =
  {
    __typename?: "FormResponseFormResponseMainFormResponseMainNodeAggregateSelection";
    id: IntAggregateSelectionNullable;
    key: StringAggregateSelectionNonNullable;
    name: StringAggregateSelectionNonNullable;
    realm: StringAggregateSelectionNonNullable;
    createdAt: LocalDateTimeAggregateSelectionNullable;
    updatedAt: LocalDateTimeAggregateSelectionNullable;
  };

export type FormResponseFormResponseMainRelationship = ParentOfProperties & {
  __typename?: "FormResponseFormResponseMainRelationship";
  cursor: Scalars["String"]["output"];
  node: FormResponseMain;
  isDeleted?: Maybe<Scalars["Boolean"]["output"]>;
  isCanceled?: Maybe<Scalars["Boolean"]["output"]>;
  id?: Maybe<Scalars["Int"]["output"]>;
};

export type FormResponseFormRevisionConnection = {
  __typename?: "FormResponseFormRevisionConnection";
  edges: Array<FormResponseFormRevisionRelationship>;
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
};

export type FormResponseFormRevisionFormRevisionAggregationSelection = {
  __typename?: "FormResponseFormRevisionFormRevisionAggregationSelection";
  count: Scalars["Int"]["output"];
  node?: Maybe<FormResponseFormRevisionFormRevisionNodeAggregateSelection>;
  edge?: Maybe<FormResponseFormRevisionFormRevisionEdgeAggregateSelection>;
};

export type FormResponseFormRevisionFormRevisionEdgeAggregateSelection = {
  __typename?: "FormResponseFormRevisionFormRevisionEdgeAggregateSelection";
  id: IntAggregateSelectionNullable;
};

export type FormResponseFormRevisionFormRevisionNodeAggregateSelection = {
  __typename?: "FormResponseFormRevisionFormRevisionNodeAggregateSelection";
  id: IntAggregateSelectionNullable;
  name: StringAggregateSelectionNonNullable;
  description: StringAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  formJson: StringAggregateSelectionNonNullable;
  revisionNumber: IntAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormResponseFormRevisionRelationship = ParentOfProperties & {
  __typename?: "FormResponseFormRevisionRelationship";
  cursor: Scalars["String"]["output"];
  node: FormRevision;
  isDeleted?: Maybe<Scalars["Boolean"]["output"]>;
  isCanceled?: Maybe<Scalars["Boolean"]["output"]>;
  id?: Maybe<Scalars["Int"]["output"]>;
};

export type FormResponseMain = {
  __typename?: "FormResponseMain";
  canDelete: Scalars["Boolean"]["output"];
  id?: Maybe<Scalars["Int"]["output"]>;
  isActive: Scalars["Boolean"]["output"];
  isCanceled: Scalars["Boolean"]["output"];
  isDeleted: Scalars["Boolean"]["output"];
  key: Scalars["String"]["output"];
  labels?: Maybe<Array<Scalars["String"]["output"]>>;
  name: Scalars["String"]["output"];
  realm: Scalars["String"]["output"];
  createdAt?: Maybe<Scalars["LocalDateTime"]["output"]>;
  updatedAt?: Maybe<Scalars["LocalDateTime"]["output"]>;
  formMainAggregate?: Maybe<FormResponseMainFormMainFormMainAggregationSelection>;
  formMain?: Maybe<FormMain>;
  formResponsesAggregate?: Maybe<FormResponseMainFormResponseFormResponsesAggregationSelection>;
  formResponses: Array<FormResponse>;
  formMainConnection: FormResponseMainFormMainConnection;
  formResponsesConnection: FormResponseMainFormResponsesConnection;
};

export type FormResponseMainFormMainAggregateArgs = {
  where?: InputMaybe<FormMainWhere>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormResponseMainFormMainArgs = {
  where?: InputMaybe<FormMainWhere>;
  options?: InputMaybe<FormMainOptions>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormResponseMainFormResponsesAggregateArgs = {
  where?: InputMaybe<FormResponseWhere>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormResponseMainFormResponsesArgs = {
  where?: InputMaybe<FormResponseWhere>;
  options?: InputMaybe<FormResponseOptions>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormResponseMainFormMainConnectionArgs = {
  where?: InputMaybe<FormResponseMainFormMainConnectionWhere>;
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
  sort?: InputMaybe<Array<FormResponseMainFormMainConnectionSort>>;
};

export type FormResponseMainFormResponsesConnectionArgs = {
  where?: InputMaybe<FormResponseMainFormResponsesConnectionWhere>;
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
  sort?: InputMaybe<Array<FormResponseMainFormResponsesConnectionSort>>;
};

export type FormResponseMainAggregateSelection = {
  __typename?: "FormResponseMainAggregateSelection";
  count: Scalars["Int"]["output"];
  id: IntAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  name: StringAggregateSelectionNonNullable;
  realm: StringAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormResponseMainEdge = {
  __typename?: "FormResponseMainEdge";
  cursor: Scalars["String"]["output"];
  node: FormResponseMain;
};

export type FormResponseMainFormMainConnection = {
  __typename?: "FormResponseMainFormMainConnection";
  edges: Array<FormResponseMainFormMainRelationship>;
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
};

export type FormResponseMainFormMainFormMainAggregationSelection = {
  __typename?: "FormResponseMainFormMainFormMainAggregationSelection";
  count: Scalars["Int"]["output"];
  node?: Maybe<FormResponseMainFormMainFormMainNodeAggregateSelection>;
  edge?: Maybe<FormResponseMainFormMainFormMainEdgeAggregateSelection>;
};

export type FormResponseMainFormMainFormMainEdgeAggregateSelection = {
  __typename?: "FormResponseMainFormMainFormMainEdgeAggregateSelection";
  id: IntAggregateSelectionNullable;
};

export type FormResponseMainFormMainFormMainNodeAggregateSelection = {
  __typename?: "FormResponseMainFormMainFormMainNodeAggregateSelection";
  id: IntAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  name: StringAggregateSelectionNonNullable;
  realm: StringAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormResponseMainFormMainRelationship = ParentOfProperties & {
  __typename?: "FormResponseMainFormMainRelationship";
  cursor: Scalars["String"]["output"];
  node: FormMain;
  isDeleted?: Maybe<Scalars["Boolean"]["output"]>;
  isCanceled?: Maybe<Scalars["Boolean"]["output"]>;
  id?: Maybe<Scalars["Int"]["output"]>;
};

export type FormResponseMainFormResponseFormResponsesAggregationSelection = {
  __typename?: "FormResponseMainFormResponseFormResponsesAggregationSelection";
  count: Scalars["Int"]["output"];
  node?: Maybe<FormResponseMainFormResponseFormResponsesNodeAggregateSelection>;
  edge?: Maybe<FormResponseMainFormResponseFormResponsesEdgeAggregateSelection>;
};

export type FormResponseMainFormResponseFormResponsesEdgeAggregateSelection = {
  __typename?: "FormResponseMainFormResponseFormResponsesEdgeAggregateSelection";
  id: IntAggregateSelectionNullable;
};

export type FormResponseMainFormResponseFormResponsesNodeAggregateSelection = {
  __typename?: "FormResponseMainFormResponseFormResponsesNodeAggregateSelection";
  id: IntAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  responseJson: StringAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormResponseMainFormResponsesConnection = {
  __typename?: "FormResponseMainFormResponsesConnection";
  edges: Array<FormResponseMainFormResponsesRelationship>;
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
};

export type FormResponseMainFormResponsesRelationship = ParentOfProperties & {
  __typename?: "FormResponseMainFormResponsesRelationship";
  cursor: Scalars["String"]["output"];
  node: FormResponse;
  isDeleted?: Maybe<Scalars["Boolean"]["output"]>;
  isCanceled?: Maybe<Scalars["Boolean"]["output"]>;
  id?: Maybe<Scalars["Int"]["output"]>;
};

export type FormResponseMainsConnection = {
  __typename?: "FormResponseMainsConnection";
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
  edges: Array<FormResponseMainEdge>;
};

export type FormResponsesConnection = {
  __typename?: "FormResponsesConnection";
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
  edges: Array<FormResponseEdge>;
};

export type FormRevision = {
  __typename?: "FormRevision";
  id?: Maybe<Scalars["Int"]["output"]>;
  labels?: Maybe<Array<Scalars["String"]["output"]>>;
  name: Scalars["String"]["output"];
  description?: Maybe<Scalars["String"]["output"]>;
  canDelete: Scalars["Boolean"]["output"];
  canDisplay: Scalars["Boolean"]["output"];
  isDeleted: Scalars["Boolean"]["output"];
  isCanceled: Scalars["Boolean"]["output"];
  isActive: Scalars["Boolean"]["output"];
  key: Scalars["String"]["output"];
  formJson: Scalars["String"]["output"];
  revisionNumber: Scalars["Int"]["output"];
  createdAt?: Maybe<Scalars["LocalDateTime"]["output"]>;
  updatedAt?: Maybe<Scalars["LocalDateTime"]["output"]>;
  formAggregate?: Maybe<FormRevisionFormFormAggregationSelection>;
  form?: Maybe<Form>;
  formResponsesAggregate?: Maybe<FormRevisionFormResponseFormResponsesAggregationSelection>;
  formResponses: Array<FormResponse>;
  formConnection: FormRevisionFormConnection;
  formResponsesConnection: FormRevisionFormResponsesConnection;
};

export type FormRevisionFormAggregateArgs = {
  where?: InputMaybe<FormWhere>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormRevisionFormArgs = {
  where?: InputMaybe<FormWhere>;
  options?: InputMaybe<FormOptions>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormRevisionFormResponsesAggregateArgs = {
  where?: InputMaybe<FormResponseWhere>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormRevisionFormResponsesArgs = {
  where?: InputMaybe<FormResponseWhere>;
  options?: InputMaybe<FormResponseOptions>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormRevisionFormConnectionArgs = {
  where?: InputMaybe<FormRevisionFormConnectionWhere>;
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
  sort?: InputMaybe<Array<FormRevisionFormConnectionSort>>;
};

export type FormRevisionFormResponsesConnectionArgs = {
  where?: InputMaybe<FormRevisionFormResponsesConnectionWhere>;
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
  sort?: InputMaybe<Array<FormRevisionFormResponsesConnectionSort>>;
};

export type FormRevisionAggregateSelection = {
  __typename?: "FormRevisionAggregateSelection";
  count: Scalars["Int"]["output"];
  id: IntAggregateSelectionNullable;
  name: StringAggregateSelectionNonNullable;
  description: StringAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  formJson: StringAggregateSelectionNonNullable;
  revisionNumber: IntAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormRevisionEdge = {
  __typename?: "FormRevisionEdge";
  cursor: Scalars["String"]["output"];
  node: FormRevision;
};

export type FormRevisionFormConnection = {
  __typename?: "FormRevisionFormConnection";
  edges: Array<FormRevisionFormRelationship>;
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
};

export type FormRevisionFormFormAggregationSelection = {
  __typename?: "FormRevisionFormFormAggregationSelection";
  count: Scalars["Int"]["output"];
  node?: Maybe<FormRevisionFormFormNodeAggregateSelection>;
  edge?: Maybe<FormRevisionFormFormEdgeAggregateSelection>;
};

export type FormRevisionFormFormEdgeAggregateSelection = {
  __typename?: "FormRevisionFormFormEdgeAggregateSelection";
  id: IntAggregateSelectionNullable;
};

export type FormRevisionFormFormNodeAggregateSelection = {
  __typename?: "FormRevisionFormFormNodeAggregateSelection";
  id: IntAggregateSelectionNullable;
  name: StringAggregateSelectionNonNullable;
  description: StringAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormRevisionFormRelationship = ParentOfProperties & {
  __typename?: "FormRevisionFormRelationship";
  cursor: Scalars["String"]["output"];
  node: Form;
  isDeleted?: Maybe<Scalars["Boolean"]["output"]>;
  isCanceled?: Maybe<Scalars["Boolean"]["output"]>;
  id?: Maybe<Scalars["Int"]["output"]>;
};

export type FormRevisionFormResponseFormResponsesAggregationSelection = {
  __typename?: "FormRevisionFormResponseFormResponsesAggregationSelection";
  count: Scalars["Int"]["output"];
  node?: Maybe<FormRevisionFormResponseFormResponsesNodeAggregateSelection>;
  edge?: Maybe<FormRevisionFormResponseFormResponsesEdgeAggregateSelection>;
};

export type FormRevisionFormResponseFormResponsesEdgeAggregateSelection = {
  __typename?: "FormRevisionFormResponseFormResponsesEdgeAggregateSelection";
  id: IntAggregateSelectionNullable;
};

export type FormRevisionFormResponseFormResponsesNodeAggregateSelection = {
  __typename?: "FormRevisionFormResponseFormResponsesNodeAggregateSelection";
  id: IntAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  responseJson: StringAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormRevisionFormResponsesConnection = {
  __typename?: "FormRevisionFormResponsesConnection";
  edges: Array<FormRevisionFormResponsesRelationship>;
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
};

export type FormRevisionFormResponsesRelationship = ParentOfProperties & {
  __typename?: "FormRevisionFormResponsesRelationship";
  cursor: Scalars["String"]["output"];
  node: FormResponse;
  isDeleted?: Maybe<Scalars["Boolean"]["output"]>;
  isCanceled?: Maybe<Scalars["Boolean"]["output"]>;
  id?: Maybe<Scalars["Int"]["output"]>;
};

export type FormRevisionsConnection = {
  __typename?: "FormRevisionsConnection";
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
  edges: Array<FormRevisionEdge>;
};

export type FormsConnection = {
  __typename?: "FormsConnection";
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
  edges: Array<FormEdge>;
};

export type FormType = {
  __typename?: "FormType";
  canDelete: Scalars["Boolean"]["output"];
  id?: Maybe<Scalars["Int"]["output"]>;
  isActive: Scalars["Boolean"]["output"];
  isDeleted: Scalars["Boolean"]["output"];
  key: Scalars["String"]["output"];
  labels?: Maybe<Array<Scalars["String"]["output"]>>;
  name: Scalars["String"]["output"];
  elements?: Maybe<Scalars["String"]["output"]>;
  createdAt?: Maybe<Scalars["LocalDateTime"]["output"]>;
  updatedAt?: Maybe<Scalars["LocalDateTime"]["output"]>;
  formTypeMainAggregate?: Maybe<FormTypeFormTypeMainFormTypeMainAggregationSelection>;
  formTypeMain?: Maybe<FormTypeMain>;
  formsAggregate?: Maybe<FormTypeFormFormsAggregationSelection>;
  forms: Array<Form>;
  formTypeMainConnection: FormTypeFormTypeMainConnection;
  formsConnection: FormTypeFormsConnection;
};

export type FormTypeFormTypeMainAggregateArgs = {
  where?: InputMaybe<FormTypeMainWhere>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormTypeFormTypeMainArgs = {
  where?: InputMaybe<FormTypeMainWhere>;
  options?: InputMaybe<FormTypeMainOptions>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormTypeFormsAggregateArgs = {
  where?: InputMaybe<FormWhere>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormTypeFormsArgs = {
  where?: InputMaybe<FormWhere>;
  options?: InputMaybe<FormOptions>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormTypeFormTypeMainConnectionArgs = {
  where?: InputMaybe<FormTypeFormTypeMainConnectionWhere>;
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
  sort?: InputMaybe<Array<FormTypeFormTypeMainConnectionSort>>;
};

export type FormTypeFormsConnectionArgs = {
  where?: InputMaybe<FormTypeFormsConnectionWhere>;
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
  sort?: InputMaybe<Array<FormTypeFormsConnectionSort>>;
};

export type FormTypeAggregateSelection = {
  __typename?: "FormTypeAggregateSelection";
  count: Scalars["Int"]["output"];
  id: IntAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  name: StringAggregateSelectionNonNullable;
  elements: StringAggregateSelectionNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormTypeEdge = {
  __typename?: "FormTypeEdge";
  cursor: Scalars["String"]["output"];
  node: FormType;
};

export type FormTypeFormFormsAggregationSelection = {
  __typename?: "FormTypeFormFormsAggregationSelection";
  count: Scalars["Int"]["output"];
  node?: Maybe<FormTypeFormFormsNodeAggregateSelection>;
  edge?: Maybe<FormTypeFormFormsEdgeAggregateSelection>;
};

export type FormTypeFormFormsEdgeAggregateSelection = {
  __typename?: "FormTypeFormFormsEdgeAggregateSelection";
  id: IntAggregateSelectionNullable;
};

export type FormTypeFormFormsNodeAggregateSelection = {
  __typename?: "FormTypeFormFormsNodeAggregateSelection";
  id: IntAggregateSelectionNullable;
  name: StringAggregateSelectionNonNullable;
  description: StringAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormTypeFormsConnection = {
  __typename?: "FormTypeFormsConnection";
  edges: Array<FormTypeFormsRelationship>;
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
};

export type FormTypeFormsRelationship = ParentOfProperties & {
  __typename?: "FormTypeFormsRelationship";
  cursor: Scalars["String"]["output"];
  node: Form;
  isDeleted?: Maybe<Scalars["Boolean"]["output"]>;
  isCanceled?: Maybe<Scalars["Boolean"]["output"]>;
  id?: Maybe<Scalars["Int"]["output"]>;
};

export type FormTypeFormTypeMainConnection = {
  __typename?: "FormTypeFormTypeMainConnection";
  edges: Array<FormTypeFormTypeMainRelationship>;
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
};

export type FormTypeFormTypeMainFormTypeMainAggregationSelection = {
  __typename?: "FormTypeFormTypeMainFormTypeMainAggregationSelection";
  count: Scalars["Int"]["output"];
  node?: Maybe<FormTypeFormTypeMainFormTypeMainNodeAggregateSelection>;
  edge?: Maybe<FormTypeFormTypeMainFormTypeMainEdgeAggregateSelection>;
};

export type FormTypeFormTypeMainFormTypeMainEdgeAggregateSelection = {
  __typename?: "FormTypeFormTypeMainFormTypeMainEdgeAggregateSelection";
  id: IntAggregateSelectionNullable;
};

export type FormTypeFormTypeMainFormTypeMainNodeAggregateSelection = {
  __typename?: "FormTypeFormTypeMainFormTypeMainNodeAggregateSelection";
  id: IntAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  name: StringAggregateSelectionNonNullable;
  realm: StringAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormTypeFormTypeMainRelationship = ParentOfProperties & {
  __typename?: "FormTypeFormTypeMainRelationship";
  cursor: Scalars["String"]["output"];
  node: FormTypeMain;
  isDeleted?: Maybe<Scalars["Boolean"]["output"]>;
  isCanceled?: Maybe<Scalars["Boolean"]["output"]>;
  id?: Maybe<Scalars["Int"]["output"]>;
};

export type FormTypeMain = {
  __typename?: "FormTypeMain";
  canDelete: Scalars["Boolean"]["output"];
  id?: Maybe<Scalars["Int"]["output"]>;
  isActive: Scalars["Boolean"]["output"];
  isCanceled: Scalars["Boolean"]["output"];
  isDeleted: Scalars["Boolean"]["output"];
  key: Scalars["String"]["output"];
  labels?: Maybe<Array<Scalars["String"]["output"]>>;
  name: Scalars["String"]["output"];
  realm: Scalars["String"]["output"];
  createdAt?: Maybe<Scalars["LocalDateTime"]["output"]>;
  updatedAt?: Maybe<Scalars["LocalDateTime"]["output"]>;
  formTypesAggregate?: Maybe<FormTypeMainFormTypeFormTypesAggregationSelection>;
  formTypes: Array<FormType>;
  formMainAggregate?: Maybe<FormTypeMainFormMainFormMainAggregationSelection>;
  formMain?: Maybe<FormMain>;
  formTypesConnection: FormTypeMainFormTypesConnection;
  formMainConnection: FormTypeMainFormMainConnection;
};

export type FormTypeMainFormTypesAggregateArgs = {
  where?: InputMaybe<FormTypeWhere>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormTypeMainFormTypesArgs = {
  where?: InputMaybe<FormTypeWhere>;
  options?: InputMaybe<FormTypeOptions>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormTypeMainFormMainAggregateArgs = {
  where?: InputMaybe<FormMainWhere>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormTypeMainFormMainArgs = {
  where?: InputMaybe<FormMainWhere>;
  options?: InputMaybe<FormMainOptions>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type FormTypeMainFormTypesConnectionArgs = {
  where?: InputMaybe<FormTypeMainFormTypesConnectionWhere>;
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
  sort?: InputMaybe<Array<FormTypeMainFormTypesConnectionSort>>;
};

export type FormTypeMainFormMainConnectionArgs = {
  where?: InputMaybe<FormTypeMainFormMainConnectionWhere>;
  first?: InputMaybe<Scalars["Int"]["input"]>;
  after?: InputMaybe<Scalars["String"]["input"]>;
  directed?: InputMaybe<Scalars["Boolean"]["input"]>;
  sort?: InputMaybe<Array<FormTypeMainFormMainConnectionSort>>;
};

export type FormTypeMainAggregateSelection = {
  __typename?: "FormTypeMainAggregateSelection";
  count: Scalars["Int"]["output"];
  id: IntAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  name: StringAggregateSelectionNonNullable;
  realm: StringAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormTypeMainEdge = {
  __typename?: "FormTypeMainEdge";
  cursor: Scalars["String"]["output"];
  node: FormTypeMain;
};

export type FormTypeMainFormMainConnection = {
  __typename?: "FormTypeMainFormMainConnection";
  edges: Array<FormTypeMainFormMainRelationship>;
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
};

export type FormTypeMainFormMainFormMainAggregationSelection = {
  __typename?: "FormTypeMainFormMainFormMainAggregationSelection";
  count: Scalars["Int"]["output"];
  node?: Maybe<FormTypeMainFormMainFormMainNodeAggregateSelection>;
  edge?: Maybe<FormTypeMainFormMainFormMainEdgeAggregateSelection>;
};

export type FormTypeMainFormMainFormMainEdgeAggregateSelection = {
  __typename?: "FormTypeMainFormMainFormMainEdgeAggregateSelection";
  id: IntAggregateSelectionNullable;
};

export type FormTypeMainFormMainFormMainNodeAggregateSelection = {
  __typename?: "FormTypeMainFormMainFormMainNodeAggregateSelection";
  id: IntAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  name: StringAggregateSelectionNonNullable;
  realm: StringAggregateSelectionNonNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormTypeMainFormMainRelationship = ParentOfProperties & {
  __typename?: "FormTypeMainFormMainRelationship";
  cursor: Scalars["String"]["output"];
  node: FormMain;
  isDeleted?: Maybe<Scalars["Boolean"]["output"]>;
  isCanceled?: Maybe<Scalars["Boolean"]["output"]>;
  id?: Maybe<Scalars["Int"]["output"]>;
};

export type FormTypeMainFormTypeFormTypesAggregationSelection = {
  __typename?: "FormTypeMainFormTypeFormTypesAggregationSelection";
  count: Scalars["Int"]["output"];
  node?: Maybe<FormTypeMainFormTypeFormTypesNodeAggregateSelection>;
  edge?: Maybe<FormTypeMainFormTypeFormTypesEdgeAggregateSelection>;
};

export type FormTypeMainFormTypeFormTypesEdgeAggregateSelection = {
  __typename?: "FormTypeMainFormTypeFormTypesEdgeAggregateSelection";
  id: IntAggregateSelectionNullable;
};

export type FormTypeMainFormTypeFormTypesNodeAggregateSelection = {
  __typename?: "FormTypeMainFormTypeFormTypesNodeAggregateSelection";
  id: IntAggregateSelectionNullable;
  key: StringAggregateSelectionNonNullable;
  name: StringAggregateSelectionNonNullable;
  elements: StringAggregateSelectionNullable;
  createdAt: LocalDateTimeAggregateSelectionNullable;
  updatedAt: LocalDateTimeAggregateSelectionNullable;
};

export type FormTypeMainFormTypesConnection = {
  __typename?: "FormTypeMainFormTypesConnection";
  edges: Array<FormTypeMainFormTypesRelationship>;
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
};

export type FormTypeMainFormTypesRelationship = ParentOfProperties & {
  __typename?: "FormTypeMainFormTypesRelationship";
  cursor: Scalars["String"]["output"];
  node: FormType;
  isDeleted?: Maybe<Scalars["Boolean"]["output"]>;
  isCanceled?: Maybe<Scalars["Boolean"]["output"]>;
  id?: Maybe<Scalars["Int"]["output"]>;
};

export type FormTypeMainsConnection = {
  __typename?: "FormTypeMainsConnection";
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
  edges: Array<FormTypeMainEdge>;
};

export type FormTypesConnection = {
  __typename?: "FormTypesConnection";
  totalCount: Scalars["Int"]["output"];
  pageInfo: PageInfo;
  edges: Array<FormTypeEdge>;
};

export type IntAggregateSelectionNonNullable = {
  __typename?: "IntAggregateSelectionNonNullable";
  max: Scalars["Int"]["output"];
  min: Scalars["Int"]["output"];
  average: Scalars["Float"]["output"];
  sum: Scalars["Int"]["output"];
};

export type IntAggregateSelectionNullable = {
  __typename?: "IntAggregateSelectionNullable";
  max?: Maybe<Scalars["Int"]["output"]>;
  min?: Maybe<Scalars["Int"]["output"]>;
  average?: Maybe<Scalars["Float"]["output"]>;
  sum?: Maybe<Scalars["Int"]["output"]>;
};

export type LocalDateTimeAggregateSelectionNullable = {
  __typename?: "LocalDateTimeAggregateSelectionNullable";
  min?: Maybe<Scalars["LocalDateTime"]["output"]>;
  max?: Maybe<Scalars["LocalDateTime"]["output"]>;
};

/** Pagination information (Relay) */
export type PageInfo = {
  __typename?: "PageInfo";
  hasNextPage: Scalars["Boolean"]["output"];
  hasPreviousPage: Scalars["Boolean"]["output"];
  startCursor?: Maybe<Scalars["String"]["output"]>;
  endCursor?: Maybe<Scalars["String"]["output"]>;
};

export type StringAggregateSelectionNonNullable = {
  __typename?: "StringAggregateSelectionNonNullable";
  shortest: Scalars["String"]["output"];
  longest: Scalars["String"]["output"];
};

export type StringAggregateSelectionNullable = {
  __typename?: "StringAggregateSelectionNullable";
  shortest?: Maybe<Scalars["String"]["output"]>;
  longest?: Maybe<Scalars["String"]["output"]>;
};

export type UpdateFormMainsMutationResponse = {
  __typename?: "UpdateFormMainsMutationResponse";
  info: UpdateInfo;
  formMains: Array<FormMain>;
};

export type UpdateFormResponseMainsMutationResponse = {
  __typename?: "UpdateFormResponseMainsMutationResponse";
  info: UpdateInfo;
  formResponseMains: Array<FormResponseMain>;
};

export type UpdateFormResponsesMutationResponse = {
  __typename?: "UpdateFormResponsesMutationResponse";
  info: UpdateInfo;
  formResponses: Array<FormResponse>;
};

export type UpdateFormRevisionsMutationResponse = {
  __typename?: "UpdateFormRevisionsMutationResponse";
  info: UpdateInfo;
  formRevisions: Array<FormRevision>;
};

export type UpdateFormsMutationResponse = {
  __typename?: "UpdateFormsMutationResponse";
  info: UpdateInfo;
  forms: Array<Form>;
};

export type UpdateFormTypeMainsMutationResponse = {
  __typename?: "UpdateFormTypeMainsMutationResponse";
  info: UpdateInfo;
  formTypeMains: Array<FormTypeMain>;
};

export type UpdateFormTypesMutationResponse = {
  __typename?: "UpdateFormTypesMutationResponse";
  info: UpdateInfo;
  formTypes: Array<FormType>;
};

/** Information about the number of nodes and relationships created and deleted during an update mutation */
export type UpdateInfo = {
  __typename?: "UpdateInfo";
  /** @deprecated This field has been deprecated because bookmarks are now handled by the driver. */
  bookmark?: Maybe<Scalars["String"]["output"]>;
  nodesCreated: Scalars["Int"]["output"];
  nodesDeleted: Scalars["Int"]["output"];
  relationshipsCreated: Scalars["Int"]["output"];
  relationshipsDeleted: Scalars["Int"]["output"];
};

export type FormConnectInput = {
  formType?: InputMaybe<FormFormTypeConnectFieldInput>;
  formRevisions?: InputMaybe<Array<FormFormRevisionsConnectFieldInput>>;
};

export type FormConnectOrCreateInput = {
  formType?: InputMaybe<FormFormTypeConnectOrCreateFieldInput>;
  formRevisions?: InputMaybe<Array<FormFormRevisionsConnectOrCreateFieldInput>>;
};

export type FormConnectOrCreateWhere = {
  node: FormUniqueWhere;
};

export type FormConnectWhere = {
  node: FormWhere;
};

export type FormCreateInput = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name: Scalars["String"]["input"];
  description?: InputMaybe<Scalars["String"]["input"]>;
  canDelete: Scalars["Boolean"]["input"];
  canDisplay: Scalars["Boolean"]["input"];
  isDeleted: Scalars["Boolean"]["input"];
  isCanceled: Scalars["Boolean"]["input"];
  isActive: Scalars["Boolean"]["input"];
  key: Scalars["String"]["input"];
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  formType?: InputMaybe<FormFormTypeFieldInput>;
  formRevisions?: InputMaybe<FormFormRevisionsFieldInput>;
};

export type FormDeleteInput = {
  formType?: InputMaybe<FormFormTypeDeleteFieldInput>;
  formRevisions?: InputMaybe<Array<FormFormRevisionsDeleteFieldInput>>;
};

export type FormDisconnectInput = {
  formType?: InputMaybe<FormFormTypeDisconnectFieldInput>;
  formRevisions?: InputMaybe<Array<FormFormRevisionsDisconnectFieldInput>>;
};

export type FormFormRevisionsAggregateInput = {
  count?: InputMaybe<Scalars["Int"]["input"]>;
  count_LT?: InputMaybe<Scalars["Int"]["input"]>;
  count_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  count_GT?: InputMaybe<Scalars["Int"]["input"]>;
  count_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  AND?: InputMaybe<Array<FormFormRevisionsAggregateInput>>;
  OR?: InputMaybe<Array<FormFormRevisionsAggregateInput>>;
  NOT?: InputMaybe<FormFormRevisionsAggregateInput>;
  node?: InputMaybe<FormFormRevisionsNodeAggregationWhereInput>;
  edge?: InputMaybe<FormFormRevisionsEdgeAggregationWhereInput>;
};

export type FormFormRevisionsConnectFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  where?: InputMaybe<FormRevisionConnectWhere>;
  /** Whether or not to overwrite any matching relationship with the new properties. */
  overwrite?: Scalars["Boolean"]["input"];
  connect?: InputMaybe<Array<FormRevisionConnectInput>>;
};

export type FormFormRevisionsConnectionSort = {
  node?: InputMaybe<FormRevisionSort>;
  edge?: InputMaybe<ParentOfPropertiesSort>;
};

export type FormFormRevisionsConnectionWhere = {
  OR?: InputMaybe<Array<FormFormRevisionsConnectionWhere>>;
  AND?: InputMaybe<Array<FormFormRevisionsConnectionWhere>>;
  NOT?: InputMaybe<FormFormRevisionsConnectionWhere>;
  node?: InputMaybe<FormRevisionWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  node_NOT?: InputMaybe<FormRevisionWhere>;
  edge?: InputMaybe<ParentOfPropertiesWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  edge_NOT?: InputMaybe<ParentOfPropertiesWhere>;
};

export type FormFormRevisionsConnectOrCreateFieldInput = {
  where: FormRevisionConnectOrCreateWhere;
  onCreate: FormFormRevisionsConnectOrCreateFieldInputOnCreate;
};

export type FormFormRevisionsConnectOrCreateFieldInputOnCreate = {
  node: FormRevisionOnCreateInput;
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
};

export type FormFormRevisionsCreateFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  node: FormRevisionCreateInput;
};

export type FormFormRevisionsDeleteFieldInput = {
  where?: InputMaybe<FormFormRevisionsConnectionWhere>;
  delete?: InputMaybe<FormRevisionDeleteInput>;
};

export type FormFormRevisionsDisconnectFieldInput = {
  where?: InputMaybe<FormFormRevisionsConnectionWhere>;
  disconnect?: InputMaybe<FormRevisionDisconnectInput>;
};

export type FormFormRevisionsEdgeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormFormRevisionsEdgeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormFormRevisionsEdgeAggregationWhereInput>>;
  NOT?: InputMaybe<FormFormRevisionsEdgeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
};

export type FormFormRevisionsFieldInput = {
  connectOrCreate?: InputMaybe<
    Array<FormFormRevisionsConnectOrCreateFieldInput>
  >;
  connect?: InputMaybe<Array<FormFormRevisionsConnectFieldInput>>;
  create?: InputMaybe<Array<FormFormRevisionsCreateFieldInput>>;
};

export type FormFormRevisionsNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormFormRevisionsNodeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormFormRevisionsNodeAggregationWhereInput>>;
  NOT?: InputMaybe<FormFormRevisionsNodeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  formJson_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  formJson_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  formJson_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  formJson_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  formJson_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  formJson_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  formJson_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  formJson_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  formJson_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  formJson_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  revisionNumber_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  revisionNumber_GT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  revisionNumber_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  revisionNumber_LT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  revisionNumber_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormFormRevisionsUpdateConnectionInput = {
  node?: InputMaybe<FormRevisionUpdateInput>;
  edge?: InputMaybe<ParentOfPropertiesUpdateInput>;
};

export type FormFormRevisionsUpdateFieldInput = {
  where?: InputMaybe<FormFormRevisionsConnectionWhere>;
  connectOrCreate?: InputMaybe<
    Array<FormFormRevisionsConnectOrCreateFieldInput>
  >;
  connect?: InputMaybe<Array<FormFormRevisionsConnectFieldInput>>;
  disconnect?: InputMaybe<Array<FormFormRevisionsDisconnectFieldInput>>;
  create?: InputMaybe<Array<FormFormRevisionsCreateFieldInput>>;
  update?: InputMaybe<FormFormRevisionsUpdateConnectionInput>;
  delete?: InputMaybe<Array<FormFormRevisionsDeleteFieldInput>>;
};

export type FormFormTypeAggregateInput = {
  count?: InputMaybe<Scalars["Int"]["input"]>;
  count_LT?: InputMaybe<Scalars["Int"]["input"]>;
  count_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  count_GT?: InputMaybe<Scalars["Int"]["input"]>;
  count_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  AND?: InputMaybe<Array<FormFormTypeAggregateInput>>;
  OR?: InputMaybe<Array<FormFormTypeAggregateInput>>;
  NOT?: InputMaybe<FormFormTypeAggregateInput>;
  node?: InputMaybe<FormFormTypeNodeAggregationWhereInput>;
  edge?: InputMaybe<FormFormTypeEdgeAggregationWhereInput>;
};

export type FormFormTypeConnectFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  where?: InputMaybe<FormTypeConnectWhere>;
  /** Whether or not to overwrite any matching relationship with the new properties. */
  overwrite?: Scalars["Boolean"]["input"];
  connect?: InputMaybe<FormTypeConnectInput>;
};

export type FormFormTypeConnectionSort = {
  node?: InputMaybe<FormTypeSort>;
  edge?: InputMaybe<ParentOfPropertiesSort>;
};

export type FormFormTypeConnectionWhere = {
  OR?: InputMaybe<Array<FormFormTypeConnectionWhere>>;
  AND?: InputMaybe<Array<FormFormTypeConnectionWhere>>;
  NOT?: InputMaybe<FormFormTypeConnectionWhere>;
  node?: InputMaybe<FormTypeWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  node_NOT?: InputMaybe<FormTypeWhere>;
  edge?: InputMaybe<ParentOfPropertiesWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  edge_NOT?: InputMaybe<ParentOfPropertiesWhere>;
};

export type FormFormTypeConnectOrCreateFieldInput = {
  where: FormTypeConnectOrCreateWhere;
  onCreate: FormFormTypeConnectOrCreateFieldInputOnCreate;
};

export type FormFormTypeConnectOrCreateFieldInputOnCreate = {
  node: FormTypeOnCreateInput;
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
};

export type FormFormTypeCreateFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  node: FormTypeCreateInput;
};

export type FormFormTypeDeleteFieldInput = {
  where?: InputMaybe<FormFormTypeConnectionWhere>;
  delete?: InputMaybe<FormTypeDeleteInput>;
};

export type FormFormTypeDisconnectFieldInput = {
  where?: InputMaybe<FormFormTypeConnectionWhere>;
  disconnect?: InputMaybe<FormTypeDisconnectInput>;
};

export type FormFormTypeEdgeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormFormTypeEdgeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormFormTypeEdgeAggregationWhereInput>>;
  NOT?: InputMaybe<FormFormTypeEdgeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
};

export type FormFormTypeFieldInput = {
  connectOrCreate?: InputMaybe<FormFormTypeConnectOrCreateFieldInput>;
  connect?: InputMaybe<FormFormTypeConnectFieldInput>;
  create?: InputMaybe<FormFormTypeCreateFieldInput>;
};

export type FormFormTypeNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormFormTypeNodeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormFormTypeNodeAggregationWhereInput>>;
  NOT?: InputMaybe<FormFormTypeNodeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  elements_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  elements_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  elements_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  elements_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  elements_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  elements_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  elements_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  elements_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  elements_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  elements_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  elements_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  elements_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  elements_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  elements_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  elements_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  elements_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  elements_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  elements_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  elements_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  elements_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormFormTypeUpdateConnectionInput = {
  node?: InputMaybe<FormTypeUpdateInput>;
  edge?: InputMaybe<ParentOfPropertiesUpdateInput>;
};

export type FormFormTypeUpdateFieldInput = {
  where?: InputMaybe<FormFormTypeConnectionWhere>;
  connectOrCreate?: InputMaybe<FormFormTypeConnectOrCreateFieldInput>;
  connect?: InputMaybe<FormFormTypeConnectFieldInput>;
  disconnect?: InputMaybe<FormFormTypeDisconnectFieldInput>;
  create?: InputMaybe<FormFormTypeCreateFieldInput>;
  update?: InputMaybe<FormFormTypeUpdateConnectionInput>;
  delete?: InputMaybe<FormFormTypeDeleteFieldInput>;
};

export type FormMainConnectInput = {
  formTypeMain?: InputMaybe<Array<FormMainFormTypeMainConnectFieldInput>>;
};

export type FormMainConnectOrCreateInput = {
  formTypeMain?: InputMaybe<
    Array<FormMainFormTypeMainConnectOrCreateFieldInput>
  >;
};

export type FormMainConnectOrCreateWhere = {
  node: FormMainUniqueWhere;
};

export type FormMainConnectWhere = {
  node: FormMainWhere;
};

export type FormMainCreateInput = {
  canDelete: Scalars["Boolean"]["input"];
  id?: InputMaybe<Scalars["Int"]["input"]>;
  isActive: Scalars["Boolean"]["input"];
  isCanceled: Scalars["Boolean"]["input"];
  isDeleted: Scalars["Boolean"]["input"];
  key: Scalars["String"]["input"];
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name: Scalars["String"]["input"];
  realm: Scalars["String"]["input"];
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  formTypeMain?: InputMaybe<FormMainFormTypeMainFieldInput>;
};

export type FormMainDeleteInput = {
  formTypeMain?: InputMaybe<Array<FormMainFormTypeMainDeleteFieldInput>>;
};

export type FormMainDisconnectInput = {
  formTypeMain?: InputMaybe<Array<FormMainFormTypeMainDisconnectFieldInput>>;
};

export type FormMainFormTypeMainAggregateInput = {
  count?: InputMaybe<Scalars["Int"]["input"]>;
  count_LT?: InputMaybe<Scalars["Int"]["input"]>;
  count_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  count_GT?: InputMaybe<Scalars["Int"]["input"]>;
  count_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  AND?: InputMaybe<Array<FormMainFormTypeMainAggregateInput>>;
  OR?: InputMaybe<Array<FormMainFormTypeMainAggregateInput>>;
  NOT?: InputMaybe<FormMainFormTypeMainAggregateInput>;
  node?: InputMaybe<FormMainFormTypeMainNodeAggregationWhereInput>;
  edge?: InputMaybe<FormMainFormTypeMainEdgeAggregationWhereInput>;
};

export type FormMainFormTypeMainConnectFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  where?: InputMaybe<FormTypeMainConnectWhere>;
  /** Whether or not to overwrite any matching relationship with the new properties. */
  overwrite?: Scalars["Boolean"]["input"];
  connect?: InputMaybe<Array<FormTypeMainConnectInput>>;
};

export type FormMainFormTypeMainConnectionSort = {
  node?: InputMaybe<FormTypeMainSort>;
  edge?: InputMaybe<ParentOfPropertiesSort>;
};

export type FormMainFormTypeMainConnectionWhere = {
  OR?: InputMaybe<Array<FormMainFormTypeMainConnectionWhere>>;
  AND?: InputMaybe<Array<FormMainFormTypeMainConnectionWhere>>;
  NOT?: InputMaybe<FormMainFormTypeMainConnectionWhere>;
  node?: InputMaybe<FormTypeMainWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  node_NOT?: InputMaybe<FormTypeMainWhere>;
  edge?: InputMaybe<ParentOfPropertiesWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  edge_NOT?: InputMaybe<ParentOfPropertiesWhere>;
};

export type FormMainFormTypeMainConnectOrCreateFieldInput = {
  where: FormTypeMainConnectOrCreateWhere;
  onCreate: FormMainFormTypeMainConnectOrCreateFieldInputOnCreate;
};

export type FormMainFormTypeMainConnectOrCreateFieldInputOnCreate = {
  node: FormTypeMainOnCreateInput;
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
};

export type FormMainFormTypeMainCreateFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  node: FormTypeMainCreateInput;
};

export type FormMainFormTypeMainDeleteFieldInput = {
  where?: InputMaybe<FormMainFormTypeMainConnectionWhere>;
  delete?: InputMaybe<FormTypeMainDeleteInput>;
};

export type FormMainFormTypeMainDisconnectFieldInput = {
  where?: InputMaybe<FormMainFormTypeMainConnectionWhere>;
  disconnect?: InputMaybe<FormTypeMainDisconnectInput>;
};

export type FormMainFormTypeMainEdgeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormMainFormTypeMainEdgeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormMainFormTypeMainEdgeAggregationWhereInput>>;
  NOT?: InputMaybe<FormMainFormTypeMainEdgeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
};

export type FormMainFormTypeMainFieldInput = {
  connectOrCreate?: InputMaybe<
    Array<FormMainFormTypeMainConnectOrCreateFieldInput>
  >;
  connect?: InputMaybe<Array<FormMainFormTypeMainConnectFieldInput>>;
  create?: InputMaybe<Array<FormMainFormTypeMainCreateFieldInput>>;
};

export type FormMainFormTypeMainNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormMainFormTypeMainNodeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormMainFormTypeMainNodeAggregationWhereInput>>;
  NOT?: InputMaybe<FormMainFormTypeMainNodeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormMainFormTypeMainUpdateConnectionInput = {
  node?: InputMaybe<FormTypeMainUpdateInput>;
  edge?: InputMaybe<ParentOfPropertiesUpdateInput>;
};

export type FormMainFormTypeMainUpdateFieldInput = {
  where?: InputMaybe<FormMainFormTypeMainConnectionWhere>;
  connectOrCreate?: InputMaybe<
    Array<FormMainFormTypeMainConnectOrCreateFieldInput>
  >;
  connect?: InputMaybe<Array<FormMainFormTypeMainConnectFieldInput>>;
  disconnect?: InputMaybe<Array<FormMainFormTypeMainDisconnectFieldInput>>;
  create?: InputMaybe<Array<FormMainFormTypeMainCreateFieldInput>>;
  update?: InputMaybe<FormMainFormTypeMainUpdateConnectionInput>;
  delete?: InputMaybe<Array<FormMainFormTypeMainDeleteFieldInput>>;
};

export type FormMainOnCreateInput = {
  canDelete: Scalars["Boolean"]["input"];
  id?: InputMaybe<Scalars["Int"]["input"]>;
  isActive: Scalars["Boolean"]["input"];
  isCanceled: Scalars["Boolean"]["input"];
  isDeleted: Scalars["Boolean"]["input"];
  key: Scalars["String"]["input"];
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name: Scalars["String"]["input"];
  realm: Scalars["String"]["input"];
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormMainOptions = {
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  offset?: InputMaybe<Scalars["Int"]["input"]>;
  /** Specify one or more FormMainSort objects to sort FormMains by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<FormMainSort>>;
};

export type FormMainRelationInput = {
  formTypeMain?: InputMaybe<Array<FormMainFormTypeMainCreateFieldInput>>;
};

/** Fields to sort FormMains by. The order in which sorts are applied is not guaranteed when specifying many fields in one FormMainSort object. */
export type FormMainSort = {
  canDelete?: InputMaybe<SortDirection>;
  id?: InputMaybe<SortDirection>;
  isActive?: InputMaybe<SortDirection>;
  isCanceled?: InputMaybe<SortDirection>;
  isDeleted?: InputMaybe<SortDirection>;
  key?: InputMaybe<SortDirection>;
  name?: InputMaybe<SortDirection>;
  realm?: InputMaybe<SortDirection>;
  createdAt?: InputMaybe<SortDirection>;
  updatedAt?: InputMaybe<SortDirection>;
};

export type FormMainUniqueWhere = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
};

export type FormMainUpdateInput = {
  canDelete?: InputMaybe<Scalars["Boolean"]["input"]>;
  id?: InputMaybe<Scalars["Int"]["input"]>;
  id_INCREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  id_DECREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  isActive?: InputMaybe<Scalars["Boolean"]["input"]>;
  isCanceled?: InputMaybe<Scalars["Boolean"]["input"]>;
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  key?: InputMaybe<Scalars["String"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  labels_POP?: InputMaybe<Scalars["Int"]["input"]>;
  labels_PUSH?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name?: InputMaybe<Scalars["String"]["input"]>;
  realm?: InputMaybe<Scalars["String"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  formTypeMain?: InputMaybe<Array<FormMainFormTypeMainUpdateFieldInput>>;
};

export type FormMainWhere = {
  canDelete?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  canDelete_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  id?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT?: InputMaybe<Scalars["Int"]["input"]>;
  id_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  isActive?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isActive_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isCanceled?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isCanceled_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isDeleted_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  key?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT?: InputMaybe<Scalars["String"]["input"]>;
  key_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  key_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  key_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  key_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  labels_NOT?: InputMaybe<Array<Scalars["String"]["input"]>>;
  labels_INCLUDES?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  labels_NOT_INCLUDES?: InputMaybe<Scalars["String"]["input"]>;
  name?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT?: InputMaybe<Scalars["String"]["input"]>;
  name_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  name_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  name_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  realm?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  realm_NOT?: InputMaybe<Scalars["String"]["input"]>;
  realm_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  realm_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  realm_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  realm_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  realm_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  realm_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  realm_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  realm_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  createdAt_NOT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  createdAt_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  updatedAt_NOT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  updatedAt_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  OR?: InputMaybe<Array<FormMainWhere>>;
  AND?: InputMaybe<Array<FormMainWhere>>;
  NOT?: InputMaybe<FormMainWhere>;
  /** @deprecated Use `formTypeMain_SOME` instead. */
  formTypeMain?: InputMaybe<FormTypeMainWhere>;
  /** @deprecated Use `formTypeMain_NONE` instead. */
  formTypeMain_NOT?: InputMaybe<FormTypeMainWhere>;
  /** Return FormMains where all of the related FormTypeMains match this filter */
  formTypeMain_ALL?: InputMaybe<FormTypeMainWhere>;
  /** Return FormMains where none of the related FormTypeMains match this filter */
  formTypeMain_NONE?: InputMaybe<FormTypeMainWhere>;
  /** Return FormMains where one of the related FormTypeMains match this filter */
  formTypeMain_SINGLE?: InputMaybe<FormTypeMainWhere>;
  /** Return FormMains where some of the related FormTypeMains match this filter */
  formTypeMain_SOME?: InputMaybe<FormTypeMainWhere>;
  formTypeMainAggregate?: InputMaybe<FormMainFormTypeMainAggregateInput>;
  /** @deprecated Use `formTypeMainConnection_SOME` instead. */
  formTypeMainConnection?: InputMaybe<FormMainFormTypeMainConnectionWhere>;
  /** @deprecated Use `formTypeMainConnection_NONE` instead. */
  formTypeMainConnection_NOT?: InputMaybe<FormMainFormTypeMainConnectionWhere>;
  /** Return FormMains where all of the related FormMainFormTypeMainConnections match this filter */
  formTypeMainConnection_ALL?: InputMaybe<FormMainFormTypeMainConnectionWhere>;
  /** Return FormMains where none of the related FormMainFormTypeMainConnections match this filter */
  formTypeMainConnection_NONE?: InputMaybe<FormMainFormTypeMainConnectionWhere>;
  /** Return FormMains where one of the related FormMainFormTypeMainConnections match this filter */
  formTypeMainConnection_SINGLE?: InputMaybe<FormMainFormTypeMainConnectionWhere>;
  /** Return FormMains where some of the related FormMainFormTypeMainConnections match this filter */
  formTypeMainConnection_SOME?: InputMaybe<FormMainFormTypeMainConnectionWhere>;
};

export type FormOnCreateInput = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name: Scalars["String"]["input"];
  description?: InputMaybe<Scalars["String"]["input"]>;
  canDelete: Scalars["Boolean"]["input"];
  canDisplay: Scalars["Boolean"]["input"];
  isDeleted: Scalars["Boolean"]["input"];
  isCanceled: Scalars["Boolean"]["input"];
  isActive: Scalars["Boolean"]["input"];
  key: Scalars["String"]["input"];
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormOptions = {
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  offset?: InputMaybe<Scalars["Int"]["input"]>;
  /** Specify one or more FormSort objects to sort Forms by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<FormSort>>;
};

export type FormRelationInput = {
  formType?: InputMaybe<FormFormTypeCreateFieldInput>;
  formRevisions?: InputMaybe<Array<FormFormRevisionsCreateFieldInput>>;
};

export type FormResponseConnectInput = {
  formResponseMain?: InputMaybe<FormResponseFormResponseMainConnectFieldInput>;
  formRevision?: InputMaybe<FormResponseFormRevisionConnectFieldInput>;
};

export type FormResponseConnectOrCreateInput = {
  formResponseMain?: InputMaybe<FormResponseFormResponseMainConnectOrCreateFieldInput>;
  formRevision?: InputMaybe<FormResponseFormRevisionConnectOrCreateFieldInput>;
};

export type FormResponseConnectOrCreateWhere = {
  node: FormResponseUniqueWhere;
};

export type FormResponseConnectWhere = {
  node: FormResponseWhere;
};

export type FormResponseCreateInput = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  canDelete: Scalars["Boolean"]["input"];
  canDisplay: Scalars["Boolean"]["input"];
  isDeleted: Scalars["Boolean"]["input"];
  isCanceled: Scalars["Boolean"]["input"];
  isActive: Scalars["Boolean"]["input"];
  key: Scalars["String"]["input"];
  responseJson: Scalars["String"]["input"];
  isDraft: Scalars["Boolean"]["input"];
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  formResponseMain?: InputMaybe<FormResponseFormResponseMainFieldInput>;
  formRevision?: InputMaybe<FormResponseFormRevisionFieldInput>;
};

export type FormResponseDeleteInput = {
  formResponseMain?: InputMaybe<FormResponseFormResponseMainDeleteFieldInput>;
  formRevision?: InputMaybe<FormResponseFormRevisionDeleteFieldInput>;
};

export type FormResponseDisconnectInput = {
  formResponseMain?: InputMaybe<FormResponseFormResponseMainDisconnectFieldInput>;
  formRevision?: InputMaybe<FormResponseFormRevisionDisconnectFieldInput>;
};

export type FormResponseFormResponseMainAggregateInput = {
  count?: InputMaybe<Scalars["Int"]["input"]>;
  count_LT?: InputMaybe<Scalars["Int"]["input"]>;
  count_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  count_GT?: InputMaybe<Scalars["Int"]["input"]>;
  count_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  AND?: InputMaybe<Array<FormResponseFormResponseMainAggregateInput>>;
  OR?: InputMaybe<Array<FormResponseFormResponseMainAggregateInput>>;
  NOT?: InputMaybe<FormResponseFormResponseMainAggregateInput>;
  node?: InputMaybe<FormResponseFormResponseMainNodeAggregationWhereInput>;
  edge?: InputMaybe<FormResponseFormResponseMainEdgeAggregationWhereInput>;
};

export type FormResponseFormResponseMainConnectFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  where?: InputMaybe<FormResponseMainConnectWhere>;
  /** Whether or not to overwrite any matching relationship with the new properties. */
  overwrite?: Scalars["Boolean"]["input"];
  connect?: InputMaybe<FormResponseMainConnectInput>;
};

export type FormResponseFormResponseMainConnectionSort = {
  node?: InputMaybe<FormResponseMainSort>;
  edge?: InputMaybe<ParentOfPropertiesSort>;
};

export type FormResponseFormResponseMainConnectionWhere = {
  OR?: InputMaybe<Array<FormResponseFormResponseMainConnectionWhere>>;
  AND?: InputMaybe<Array<FormResponseFormResponseMainConnectionWhere>>;
  NOT?: InputMaybe<FormResponseFormResponseMainConnectionWhere>;
  node?: InputMaybe<FormResponseMainWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  node_NOT?: InputMaybe<FormResponseMainWhere>;
  edge?: InputMaybe<ParentOfPropertiesWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  edge_NOT?: InputMaybe<ParentOfPropertiesWhere>;
};

export type FormResponseFormResponseMainConnectOrCreateFieldInput = {
  where: FormResponseMainConnectOrCreateWhere;
  onCreate: FormResponseFormResponseMainConnectOrCreateFieldInputOnCreate;
};

export type FormResponseFormResponseMainConnectOrCreateFieldInputOnCreate = {
  node: FormResponseMainOnCreateInput;
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
};

export type FormResponseFormResponseMainCreateFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  node: FormResponseMainCreateInput;
};

export type FormResponseFormResponseMainDeleteFieldInput = {
  where?: InputMaybe<FormResponseFormResponseMainConnectionWhere>;
  delete?: InputMaybe<FormResponseMainDeleteInput>;
};

export type FormResponseFormResponseMainDisconnectFieldInput = {
  where?: InputMaybe<FormResponseFormResponseMainConnectionWhere>;
  disconnect?: InputMaybe<FormResponseMainDisconnectInput>;
};

export type FormResponseFormResponseMainEdgeAggregationWhereInput = {
  AND?: InputMaybe<
    Array<FormResponseFormResponseMainEdgeAggregationWhereInput>
  >;
  OR?: InputMaybe<Array<FormResponseFormResponseMainEdgeAggregationWhereInput>>;
  NOT?: InputMaybe<FormResponseFormResponseMainEdgeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
};

export type FormResponseFormResponseMainFieldInput = {
  connectOrCreate?: InputMaybe<FormResponseFormResponseMainConnectOrCreateFieldInput>;
  connect?: InputMaybe<FormResponseFormResponseMainConnectFieldInput>;
  create?: InputMaybe<FormResponseFormResponseMainCreateFieldInput>;
};

export type FormResponseFormResponseMainNodeAggregationWhereInput = {
  AND?: InputMaybe<
    Array<FormResponseFormResponseMainNodeAggregationWhereInput>
  >;
  OR?: InputMaybe<Array<FormResponseFormResponseMainNodeAggregationWhereInput>>;
  NOT?: InputMaybe<FormResponseFormResponseMainNodeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormResponseFormResponseMainUpdateConnectionInput = {
  node?: InputMaybe<FormResponseMainUpdateInput>;
  edge?: InputMaybe<ParentOfPropertiesUpdateInput>;
};

export type FormResponseFormResponseMainUpdateFieldInput = {
  where?: InputMaybe<FormResponseFormResponseMainConnectionWhere>;
  connectOrCreate?: InputMaybe<FormResponseFormResponseMainConnectOrCreateFieldInput>;
  connect?: InputMaybe<FormResponseFormResponseMainConnectFieldInput>;
  disconnect?: InputMaybe<FormResponseFormResponseMainDisconnectFieldInput>;
  create?: InputMaybe<FormResponseFormResponseMainCreateFieldInput>;
  update?: InputMaybe<FormResponseFormResponseMainUpdateConnectionInput>;
  delete?: InputMaybe<FormResponseFormResponseMainDeleteFieldInput>;
};

export type FormResponseFormRevisionAggregateInput = {
  count?: InputMaybe<Scalars["Int"]["input"]>;
  count_LT?: InputMaybe<Scalars["Int"]["input"]>;
  count_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  count_GT?: InputMaybe<Scalars["Int"]["input"]>;
  count_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  AND?: InputMaybe<Array<FormResponseFormRevisionAggregateInput>>;
  OR?: InputMaybe<Array<FormResponseFormRevisionAggregateInput>>;
  NOT?: InputMaybe<FormResponseFormRevisionAggregateInput>;
  node?: InputMaybe<FormResponseFormRevisionNodeAggregationWhereInput>;
  edge?: InputMaybe<FormResponseFormRevisionEdgeAggregationWhereInput>;
};

export type FormResponseFormRevisionConnectFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  where?: InputMaybe<FormRevisionConnectWhere>;
  /** Whether or not to overwrite any matching relationship with the new properties. */
  overwrite?: Scalars["Boolean"]["input"];
  connect?: InputMaybe<FormRevisionConnectInput>;
};

export type FormResponseFormRevisionConnectionSort = {
  node?: InputMaybe<FormRevisionSort>;
  edge?: InputMaybe<ParentOfPropertiesSort>;
};

export type FormResponseFormRevisionConnectionWhere = {
  OR?: InputMaybe<Array<FormResponseFormRevisionConnectionWhere>>;
  AND?: InputMaybe<Array<FormResponseFormRevisionConnectionWhere>>;
  NOT?: InputMaybe<FormResponseFormRevisionConnectionWhere>;
  node?: InputMaybe<FormRevisionWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  node_NOT?: InputMaybe<FormRevisionWhere>;
  edge?: InputMaybe<ParentOfPropertiesWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  edge_NOT?: InputMaybe<ParentOfPropertiesWhere>;
};

export type FormResponseFormRevisionConnectOrCreateFieldInput = {
  where: FormRevisionConnectOrCreateWhere;
  onCreate: FormResponseFormRevisionConnectOrCreateFieldInputOnCreate;
};

export type FormResponseFormRevisionConnectOrCreateFieldInputOnCreate = {
  node: FormRevisionOnCreateInput;
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
};

export type FormResponseFormRevisionCreateFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  node: FormRevisionCreateInput;
};

export type FormResponseFormRevisionDeleteFieldInput = {
  where?: InputMaybe<FormResponseFormRevisionConnectionWhere>;
  delete?: InputMaybe<FormRevisionDeleteInput>;
};

export type FormResponseFormRevisionDisconnectFieldInput = {
  where?: InputMaybe<FormResponseFormRevisionConnectionWhere>;
  disconnect?: InputMaybe<FormRevisionDisconnectInput>;
};

export type FormResponseFormRevisionEdgeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormResponseFormRevisionEdgeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormResponseFormRevisionEdgeAggregationWhereInput>>;
  NOT?: InputMaybe<FormResponseFormRevisionEdgeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
};

export type FormResponseFormRevisionFieldInput = {
  connectOrCreate?: InputMaybe<FormResponseFormRevisionConnectOrCreateFieldInput>;
  connect?: InputMaybe<FormResponseFormRevisionConnectFieldInput>;
  create?: InputMaybe<FormResponseFormRevisionCreateFieldInput>;
};

export type FormResponseFormRevisionNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormResponseFormRevisionNodeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormResponseFormRevisionNodeAggregationWhereInput>>;
  NOT?: InputMaybe<FormResponseFormRevisionNodeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  formJson_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  formJson_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  formJson_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  formJson_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  formJson_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  formJson_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  formJson_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  formJson_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  formJson_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  formJson_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  formJson_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  formJson_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  revisionNumber_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  revisionNumber_GT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  revisionNumber_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  revisionNumber_LT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  revisionNumber_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormResponseFormRevisionUpdateConnectionInput = {
  node?: InputMaybe<FormRevisionUpdateInput>;
  edge?: InputMaybe<ParentOfPropertiesUpdateInput>;
};

export type FormResponseFormRevisionUpdateFieldInput = {
  where?: InputMaybe<FormResponseFormRevisionConnectionWhere>;
  connectOrCreate?: InputMaybe<FormResponseFormRevisionConnectOrCreateFieldInput>;
  connect?: InputMaybe<FormResponseFormRevisionConnectFieldInput>;
  disconnect?: InputMaybe<FormResponseFormRevisionDisconnectFieldInput>;
  create?: InputMaybe<FormResponseFormRevisionCreateFieldInput>;
  update?: InputMaybe<FormResponseFormRevisionUpdateConnectionInput>;
  delete?: InputMaybe<FormResponseFormRevisionDeleteFieldInput>;
};

export type FormResponseMainConnectInput = {
  formMain?: InputMaybe<FormResponseMainFormMainConnectFieldInput>;
  formResponses?: InputMaybe<
    Array<FormResponseMainFormResponsesConnectFieldInput>
  >;
};

export type FormResponseMainConnectOrCreateInput = {
  formMain?: InputMaybe<FormResponseMainFormMainConnectOrCreateFieldInput>;
  formResponses?: InputMaybe<
    Array<FormResponseMainFormResponsesConnectOrCreateFieldInput>
  >;
};

export type FormResponseMainConnectOrCreateWhere = {
  node: FormResponseMainUniqueWhere;
};

export type FormResponseMainConnectWhere = {
  node: FormResponseMainWhere;
};

export type FormResponseMainCreateInput = {
  canDelete: Scalars["Boolean"]["input"];
  id?: InputMaybe<Scalars["Int"]["input"]>;
  isActive: Scalars["Boolean"]["input"];
  isCanceled: Scalars["Boolean"]["input"];
  isDeleted: Scalars["Boolean"]["input"];
  key: Scalars["String"]["input"];
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name: Scalars["String"]["input"];
  realm: Scalars["String"]["input"];
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  formMain?: InputMaybe<FormResponseMainFormMainFieldInput>;
  formResponses?: InputMaybe<FormResponseMainFormResponsesFieldInput>;
};

export type FormResponseMainDeleteInput = {
  formMain?: InputMaybe<FormResponseMainFormMainDeleteFieldInput>;
  formResponses?: InputMaybe<
    Array<FormResponseMainFormResponsesDeleteFieldInput>
  >;
};

export type FormResponseMainDisconnectInput = {
  formMain?: InputMaybe<FormResponseMainFormMainDisconnectFieldInput>;
  formResponses?: InputMaybe<
    Array<FormResponseMainFormResponsesDisconnectFieldInput>
  >;
};

export type FormResponseMainFormMainAggregateInput = {
  count?: InputMaybe<Scalars["Int"]["input"]>;
  count_LT?: InputMaybe<Scalars["Int"]["input"]>;
  count_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  count_GT?: InputMaybe<Scalars["Int"]["input"]>;
  count_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  AND?: InputMaybe<Array<FormResponseMainFormMainAggregateInput>>;
  OR?: InputMaybe<Array<FormResponseMainFormMainAggregateInput>>;
  NOT?: InputMaybe<FormResponseMainFormMainAggregateInput>;
  node?: InputMaybe<FormResponseMainFormMainNodeAggregationWhereInput>;
  edge?: InputMaybe<FormResponseMainFormMainEdgeAggregationWhereInput>;
};

export type FormResponseMainFormMainConnectFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  where?: InputMaybe<FormMainConnectWhere>;
  /** Whether or not to overwrite any matching relationship with the new properties. */
  overwrite?: Scalars["Boolean"]["input"];
  connect?: InputMaybe<FormMainConnectInput>;
};

export type FormResponseMainFormMainConnectionSort = {
  node?: InputMaybe<FormMainSort>;
  edge?: InputMaybe<ParentOfPropertiesSort>;
};

export type FormResponseMainFormMainConnectionWhere = {
  OR?: InputMaybe<Array<FormResponseMainFormMainConnectionWhere>>;
  AND?: InputMaybe<Array<FormResponseMainFormMainConnectionWhere>>;
  NOT?: InputMaybe<FormResponseMainFormMainConnectionWhere>;
  node?: InputMaybe<FormMainWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  node_NOT?: InputMaybe<FormMainWhere>;
  edge?: InputMaybe<ParentOfPropertiesWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  edge_NOT?: InputMaybe<ParentOfPropertiesWhere>;
};

export type FormResponseMainFormMainConnectOrCreateFieldInput = {
  where: FormMainConnectOrCreateWhere;
  onCreate: FormResponseMainFormMainConnectOrCreateFieldInputOnCreate;
};

export type FormResponseMainFormMainConnectOrCreateFieldInputOnCreate = {
  node: FormMainOnCreateInput;
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
};

export type FormResponseMainFormMainCreateFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  node: FormMainCreateInput;
};

export type FormResponseMainFormMainDeleteFieldInput = {
  where?: InputMaybe<FormResponseMainFormMainConnectionWhere>;
  delete?: InputMaybe<FormMainDeleteInput>;
};

export type FormResponseMainFormMainDisconnectFieldInput = {
  where?: InputMaybe<FormResponseMainFormMainConnectionWhere>;
  disconnect?: InputMaybe<FormMainDisconnectInput>;
};

export type FormResponseMainFormMainEdgeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormResponseMainFormMainEdgeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormResponseMainFormMainEdgeAggregationWhereInput>>;
  NOT?: InputMaybe<FormResponseMainFormMainEdgeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
};

export type FormResponseMainFormMainFieldInput = {
  connectOrCreate?: InputMaybe<FormResponseMainFormMainConnectOrCreateFieldInput>;
  connect?: InputMaybe<FormResponseMainFormMainConnectFieldInput>;
  create?: InputMaybe<FormResponseMainFormMainCreateFieldInput>;
};

export type FormResponseMainFormMainNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormResponseMainFormMainNodeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormResponseMainFormMainNodeAggregationWhereInput>>;
  NOT?: InputMaybe<FormResponseMainFormMainNodeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormResponseMainFormMainUpdateConnectionInput = {
  node?: InputMaybe<FormMainUpdateInput>;
  edge?: InputMaybe<ParentOfPropertiesUpdateInput>;
};

export type FormResponseMainFormMainUpdateFieldInput = {
  where?: InputMaybe<FormResponseMainFormMainConnectionWhere>;
  connectOrCreate?: InputMaybe<FormResponseMainFormMainConnectOrCreateFieldInput>;
  connect?: InputMaybe<FormResponseMainFormMainConnectFieldInput>;
  disconnect?: InputMaybe<FormResponseMainFormMainDisconnectFieldInput>;
  create?: InputMaybe<FormResponseMainFormMainCreateFieldInput>;
  update?: InputMaybe<FormResponseMainFormMainUpdateConnectionInput>;
  delete?: InputMaybe<FormResponseMainFormMainDeleteFieldInput>;
};

export type FormResponseMainFormResponsesAggregateInput = {
  count?: InputMaybe<Scalars["Int"]["input"]>;
  count_LT?: InputMaybe<Scalars["Int"]["input"]>;
  count_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  count_GT?: InputMaybe<Scalars["Int"]["input"]>;
  count_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  AND?: InputMaybe<Array<FormResponseMainFormResponsesAggregateInput>>;
  OR?: InputMaybe<Array<FormResponseMainFormResponsesAggregateInput>>;
  NOT?: InputMaybe<FormResponseMainFormResponsesAggregateInput>;
  node?: InputMaybe<FormResponseMainFormResponsesNodeAggregationWhereInput>;
  edge?: InputMaybe<FormResponseMainFormResponsesEdgeAggregationWhereInput>;
};

export type FormResponseMainFormResponsesConnectFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  where?: InputMaybe<FormResponseConnectWhere>;
  /** Whether or not to overwrite any matching relationship with the new properties. */
  overwrite?: Scalars["Boolean"]["input"];
  connect?: InputMaybe<Array<FormResponseConnectInput>>;
};

export type FormResponseMainFormResponsesConnectionSort = {
  node?: InputMaybe<FormResponseSort>;
  edge?: InputMaybe<ParentOfPropertiesSort>;
};

export type FormResponseMainFormResponsesConnectionWhere = {
  OR?: InputMaybe<Array<FormResponseMainFormResponsesConnectionWhere>>;
  AND?: InputMaybe<Array<FormResponseMainFormResponsesConnectionWhere>>;
  NOT?: InputMaybe<FormResponseMainFormResponsesConnectionWhere>;
  node?: InputMaybe<FormResponseWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  node_NOT?: InputMaybe<FormResponseWhere>;
  edge?: InputMaybe<ParentOfPropertiesWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  edge_NOT?: InputMaybe<ParentOfPropertiesWhere>;
};

export type FormResponseMainFormResponsesConnectOrCreateFieldInput = {
  where: FormResponseConnectOrCreateWhere;
  onCreate: FormResponseMainFormResponsesConnectOrCreateFieldInputOnCreate;
};

export type FormResponseMainFormResponsesConnectOrCreateFieldInputOnCreate = {
  node: FormResponseOnCreateInput;
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
};

export type FormResponseMainFormResponsesCreateFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  node: FormResponseCreateInput;
};

export type FormResponseMainFormResponsesDeleteFieldInput = {
  where?: InputMaybe<FormResponseMainFormResponsesConnectionWhere>;
  delete?: InputMaybe<FormResponseDeleteInput>;
};

export type FormResponseMainFormResponsesDisconnectFieldInput = {
  where?: InputMaybe<FormResponseMainFormResponsesConnectionWhere>;
  disconnect?: InputMaybe<FormResponseDisconnectInput>;
};

export type FormResponseMainFormResponsesEdgeAggregationWhereInput = {
  AND?: InputMaybe<
    Array<FormResponseMainFormResponsesEdgeAggregationWhereInput>
  >;
  OR?: InputMaybe<
    Array<FormResponseMainFormResponsesEdgeAggregationWhereInput>
  >;
  NOT?: InputMaybe<FormResponseMainFormResponsesEdgeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
};

export type FormResponseMainFormResponsesFieldInput = {
  connectOrCreate?: InputMaybe<
    Array<FormResponseMainFormResponsesConnectOrCreateFieldInput>
  >;
  connect?: InputMaybe<Array<FormResponseMainFormResponsesConnectFieldInput>>;
  create?: InputMaybe<Array<FormResponseMainFormResponsesCreateFieldInput>>;
};

export type FormResponseMainFormResponsesNodeAggregationWhereInput = {
  AND?: InputMaybe<
    Array<FormResponseMainFormResponsesNodeAggregationWhereInput>
  >;
  OR?: InputMaybe<
    Array<FormResponseMainFormResponsesNodeAggregationWhereInput>
  >;
  NOT?: InputMaybe<FormResponseMainFormResponsesNodeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  responseJson_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  responseJson_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  responseJson_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  responseJson_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  responseJson_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  responseJson_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  responseJson_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  responseJson_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  responseJson_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  responseJson_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormResponseMainFormResponsesUpdateConnectionInput = {
  node?: InputMaybe<FormResponseUpdateInput>;
  edge?: InputMaybe<ParentOfPropertiesUpdateInput>;
};

export type FormResponseMainFormResponsesUpdateFieldInput = {
  where?: InputMaybe<FormResponseMainFormResponsesConnectionWhere>;
  connectOrCreate?: InputMaybe<
    Array<FormResponseMainFormResponsesConnectOrCreateFieldInput>
  >;
  connect?: InputMaybe<Array<FormResponseMainFormResponsesConnectFieldInput>>;
  disconnect?: InputMaybe<
    Array<FormResponseMainFormResponsesDisconnectFieldInput>
  >;
  create?: InputMaybe<Array<FormResponseMainFormResponsesCreateFieldInput>>;
  update?: InputMaybe<FormResponseMainFormResponsesUpdateConnectionInput>;
  delete?: InputMaybe<Array<FormResponseMainFormResponsesDeleteFieldInput>>;
};

export type FormResponseMainOnCreateInput = {
  canDelete: Scalars["Boolean"]["input"];
  id?: InputMaybe<Scalars["Int"]["input"]>;
  isActive: Scalars["Boolean"]["input"];
  isCanceled: Scalars["Boolean"]["input"];
  isDeleted: Scalars["Boolean"]["input"];
  key: Scalars["String"]["input"];
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name: Scalars["String"]["input"];
  realm: Scalars["String"]["input"];
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormResponseMainOptions = {
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  offset?: InputMaybe<Scalars["Int"]["input"]>;
  /** Specify one or more FormResponseMainSort objects to sort FormResponseMains by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<FormResponseMainSort>>;
};

export type FormResponseMainRelationInput = {
  formMain?: InputMaybe<FormResponseMainFormMainCreateFieldInput>;
  formResponses?: InputMaybe<
    Array<FormResponseMainFormResponsesCreateFieldInput>
  >;
};

/** Fields to sort FormResponseMains by. The order in which sorts are applied is not guaranteed when specifying many fields in one FormResponseMainSort object. */
export type FormResponseMainSort = {
  canDelete?: InputMaybe<SortDirection>;
  id?: InputMaybe<SortDirection>;
  isActive?: InputMaybe<SortDirection>;
  isCanceled?: InputMaybe<SortDirection>;
  isDeleted?: InputMaybe<SortDirection>;
  key?: InputMaybe<SortDirection>;
  name?: InputMaybe<SortDirection>;
  realm?: InputMaybe<SortDirection>;
  createdAt?: InputMaybe<SortDirection>;
  updatedAt?: InputMaybe<SortDirection>;
};

export type FormResponseMainUniqueWhere = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
};

export type FormResponseMainUpdateInput = {
  canDelete?: InputMaybe<Scalars["Boolean"]["input"]>;
  id?: InputMaybe<Scalars["Int"]["input"]>;
  id_INCREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  id_DECREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  isActive?: InputMaybe<Scalars["Boolean"]["input"]>;
  isCanceled?: InputMaybe<Scalars["Boolean"]["input"]>;
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  key?: InputMaybe<Scalars["String"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  labels_POP?: InputMaybe<Scalars["Int"]["input"]>;
  labels_PUSH?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name?: InputMaybe<Scalars["String"]["input"]>;
  realm?: InputMaybe<Scalars["String"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  formMain?: InputMaybe<FormResponseMainFormMainUpdateFieldInput>;
  formResponses?: InputMaybe<
    Array<FormResponseMainFormResponsesUpdateFieldInput>
  >;
};

export type FormResponseMainWhere = {
  canDelete?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  canDelete_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  id?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT?: InputMaybe<Scalars["Int"]["input"]>;
  id_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  isActive?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isActive_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isCanceled?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isCanceled_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isDeleted_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  key?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT?: InputMaybe<Scalars["String"]["input"]>;
  key_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  key_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  key_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  key_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  labels_NOT?: InputMaybe<Array<Scalars["String"]["input"]>>;
  labels_INCLUDES?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  labels_NOT_INCLUDES?: InputMaybe<Scalars["String"]["input"]>;
  name?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT?: InputMaybe<Scalars["String"]["input"]>;
  name_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  name_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  name_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  realm?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  realm_NOT?: InputMaybe<Scalars["String"]["input"]>;
  realm_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  realm_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  realm_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  realm_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  realm_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  realm_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  realm_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  realm_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  createdAt_NOT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  createdAt_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  updatedAt_NOT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  updatedAt_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  OR?: InputMaybe<Array<FormResponseMainWhere>>;
  AND?: InputMaybe<Array<FormResponseMainWhere>>;
  NOT?: InputMaybe<FormResponseMainWhere>;
  formMain?: InputMaybe<FormMainWhere>;
  formMain_NOT?: InputMaybe<FormMainWhere>;
  formMainAggregate?: InputMaybe<FormResponseMainFormMainAggregateInput>;
  /** @deprecated Use `formResponses_SOME` instead. */
  formResponses?: InputMaybe<FormResponseWhere>;
  /** @deprecated Use `formResponses_NONE` instead. */
  formResponses_NOT?: InputMaybe<FormResponseWhere>;
  /** Return FormResponseMains where all of the related FormResponses match this filter */
  formResponses_ALL?: InputMaybe<FormResponseWhere>;
  /** Return FormResponseMains where none of the related FormResponses match this filter */
  formResponses_NONE?: InputMaybe<FormResponseWhere>;
  /** Return FormResponseMains where one of the related FormResponses match this filter */
  formResponses_SINGLE?: InputMaybe<FormResponseWhere>;
  /** Return FormResponseMains where some of the related FormResponses match this filter */
  formResponses_SOME?: InputMaybe<FormResponseWhere>;
  formResponsesAggregate?: InputMaybe<FormResponseMainFormResponsesAggregateInput>;
  formMainConnection?: InputMaybe<FormResponseMainFormMainConnectionWhere>;
  formMainConnection_NOT?: InputMaybe<FormResponseMainFormMainConnectionWhere>;
  /** @deprecated Use `formResponsesConnection_SOME` instead. */
  formResponsesConnection?: InputMaybe<FormResponseMainFormResponsesConnectionWhere>;
  /** @deprecated Use `formResponsesConnection_NONE` instead. */
  formResponsesConnection_NOT?: InputMaybe<FormResponseMainFormResponsesConnectionWhere>;
  /** Return FormResponseMains where all of the related FormResponseMainFormResponsesConnections match this filter */
  formResponsesConnection_ALL?: InputMaybe<FormResponseMainFormResponsesConnectionWhere>;
  /** Return FormResponseMains where none of the related FormResponseMainFormResponsesConnections match this filter */
  formResponsesConnection_NONE?: InputMaybe<FormResponseMainFormResponsesConnectionWhere>;
  /** Return FormResponseMains where one of the related FormResponseMainFormResponsesConnections match this filter */
  formResponsesConnection_SINGLE?: InputMaybe<FormResponseMainFormResponsesConnectionWhere>;
  /** Return FormResponseMains where some of the related FormResponseMainFormResponsesConnections match this filter */
  formResponsesConnection_SOME?: InputMaybe<FormResponseMainFormResponsesConnectionWhere>;
};

export type FormResponseOnCreateInput = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  canDelete: Scalars["Boolean"]["input"];
  canDisplay: Scalars["Boolean"]["input"];
  isDeleted: Scalars["Boolean"]["input"];
  isCanceled: Scalars["Boolean"]["input"];
  isActive: Scalars["Boolean"]["input"];
  key: Scalars["String"]["input"];
  responseJson: Scalars["String"]["input"];
  isDraft: Scalars["Boolean"]["input"];
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormResponseOptions = {
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  offset?: InputMaybe<Scalars["Int"]["input"]>;
  /** Specify one or more FormResponseSort objects to sort FormResponses by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<FormResponseSort>>;
};

export type FormResponseRelationInput = {
  formResponseMain?: InputMaybe<FormResponseFormResponseMainCreateFieldInput>;
  formRevision?: InputMaybe<FormResponseFormRevisionCreateFieldInput>;
};

/** Fields to sort FormResponses by. The order in which sorts are applied is not guaranteed when specifying many fields in one FormResponseSort object. */
export type FormResponseSort = {
  id?: InputMaybe<SortDirection>;
  canDelete?: InputMaybe<SortDirection>;
  canDisplay?: InputMaybe<SortDirection>;
  isDeleted?: InputMaybe<SortDirection>;
  isCanceled?: InputMaybe<SortDirection>;
  isActive?: InputMaybe<SortDirection>;
  key?: InputMaybe<SortDirection>;
  responseJson?: InputMaybe<SortDirection>;
  isDraft?: InputMaybe<SortDirection>;
  createdAt?: InputMaybe<SortDirection>;
  updatedAt?: InputMaybe<SortDirection>;
};

export type FormResponseUniqueWhere = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
};

export type FormResponseUpdateInput = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
  id_INCREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  id_DECREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  labels_POP?: InputMaybe<Scalars["Int"]["input"]>;
  labels_PUSH?: InputMaybe<Array<Scalars["String"]["input"]>>;
  canDelete?: InputMaybe<Scalars["Boolean"]["input"]>;
  canDisplay?: InputMaybe<Scalars["Boolean"]["input"]>;
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  isCanceled?: InputMaybe<Scalars["Boolean"]["input"]>;
  isActive?: InputMaybe<Scalars["Boolean"]["input"]>;
  key?: InputMaybe<Scalars["String"]["input"]>;
  responseJson?: InputMaybe<Scalars["String"]["input"]>;
  isDraft?: InputMaybe<Scalars["Boolean"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  formResponseMain?: InputMaybe<FormResponseFormResponseMainUpdateFieldInput>;
  formRevision?: InputMaybe<FormResponseFormRevisionUpdateFieldInput>;
};

export type FormResponseWhere = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT?: InputMaybe<Scalars["Int"]["input"]>;
  id_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  labels_NOT?: InputMaybe<Array<Scalars["String"]["input"]>>;
  labels_INCLUDES?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  labels_NOT_INCLUDES?: InputMaybe<Scalars["String"]["input"]>;
  canDelete?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  canDelete_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  canDisplay?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  canDisplay_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isDeleted_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isCanceled?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isCanceled_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isActive?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isActive_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  key?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT?: InputMaybe<Scalars["String"]["input"]>;
  key_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  key_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  key_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  key_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  responseJson?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  responseJson_NOT?: InputMaybe<Scalars["String"]["input"]>;
  responseJson_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  responseJson_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  responseJson_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  responseJson_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  responseJson_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  responseJson_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  responseJson_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  responseJson_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  isDraft?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isDraft_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  createdAt_NOT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  createdAt_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  updatedAt_NOT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  updatedAt_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  OR?: InputMaybe<Array<FormResponseWhere>>;
  AND?: InputMaybe<Array<FormResponseWhere>>;
  NOT?: InputMaybe<FormResponseWhere>;
  formResponseMain?: InputMaybe<FormResponseMainWhere>;
  formResponseMain_NOT?: InputMaybe<FormResponseMainWhere>;
  formResponseMainAggregate?: InputMaybe<FormResponseFormResponseMainAggregateInput>;
  formRevision?: InputMaybe<FormRevisionWhere>;
  formRevision_NOT?: InputMaybe<FormRevisionWhere>;
  formRevisionAggregate?: InputMaybe<FormResponseFormRevisionAggregateInput>;
  formResponseMainConnection?: InputMaybe<FormResponseFormResponseMainConnectionWhere>;
  formResponseMainConnection_NOT?: InputMaybe<FormResponseFormResponseMainConnectionWhere>;
  formRevisionConnection?: InputMaybe<FormResponseFormRevisionConnectionWhere>;
  formRevisionConnection_NOT?: InputMaybe<FormResponseFormRevisionConnectionWhere>;
};

export type FormRevisionConnectInput = {
  form?: InputMaybe<FormRevisionFormConnectFieldInput>;
  formResponses?: InputMaybe<Array<FormRevisionFormResponsesConnectFieldInput>>;
};

export type FormRevisionConnectOrCreateInput = {
  form?: InputMaybe<FormRevisionFormConnectOrCreateFieldInput>;
  formResponses?: InputMaybe<
    Array<FormRevisionFormResponsesConnectOrCreateFieldInput>
  >;
};

export type FormRevisionConnectOrCreateWhere = {
  node: FormRevisionUniqueWhere;
};

export type FormRevisionConnectWhere = {
  node: FormRevisionWhere;
};

export type FormRevisionCreateInput = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name: Scalars["String"]["input"];
  description?: InputMaybe<Scalars["String"]["input"]>;
  canDelete: Scalars["Boolean"]["input"];
  canDisplay: Scalars["Boolean"]["input"];
  isDeleted: Scalars["Boolean"]["input"];
  isCanceled: Scalars["Boolean"]["input"];
  isActive: Scalars["Boolean"]["input"];
  key: Scalars["String"]["input"];
  formJson: Scalars["String"]["input"];
  revisionNumber: Scalars["Int"]["input"];
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  form?: InputMaybe<FormRevisionFormFieldInput>;
  formResponses?: InputMaybe<FormRevisionFormResponsesFieldInput>;
};

export type FormRevisionDeleteInput = {
  form?: InputMaybe<FormRevisionFormDeleteFieldInput>;
  formResponses?: InputMaybe<Array<FormRevisionFormResponsesDeleteFieldInput>>;
};

export type FormRevisionDisconnectInput = {
  form?: InputMaybe<FormRevisionFormDisconnectFieldInput>;
  formResponses?: InputMaybe<
    Array<FormRevisionFormResponsesDisconnectFieldInput>
  >;
};

export type FormRevisionFormAggregateInput = {
  count?: InputMaybe<Scalars["Int"]["input"]>;
  count_LT?: InputMaybe<Scalars["Int"]["input"]>;
  count_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  count_GT?: InputMaybe<Scalars["Int"]["input"]>;
  count_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  AND?: InputMaybe<Array<FormRevisionFormAggregateInput>>;
  OR?: InputMaybe<Array<FormRevisionFormAggregateInput>>;
  NOT?: InputMaybe<FormRevisionFormAggregateInput>;
  node?: InputMaybe<FormRevisionFormNodeAggregationWhereInput>;
  edge?: InputMaybe<FormRevisionFormEdgeAggregationWhereInput>;
};

export type FormRevisionFormConnectFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  where?: InputMaybe<FormConnectWhere>;
  /** Whether or not to overwrite any matching relationship with the new properties. */
  overwrite?: Scalars["Boolean"]["input"];
  connect?: InputMaybe<FormConnectInput>;
};

export type FormRevisionFormConnectionSort = {
  node?: InputMaybe<FormSort>;
  edge?: InputMaybe<ParentOfPropertiesSort>;
};

export type FormRevisionFormConnectionWhere = {
  OR?: InputMaybe<Array<FormRevisionFormConnectionWhere>>;
  AND?: InputMaybe<Array<FormRevisionFormConnectionWhere>>;
  NOT?: InputMaybe<FormRevisionFormConnectionWhere>;
  node?: InputMaybe<FormWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  node_NOT?: InputMaybe<FormWhere>;
  edge?: InputMaybe<ParentOfPropertiesWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  edge_NOT?: InputMaybe<ParentOfPropertiesWhere>;
};

export type FormRevisionFormConnectOrCreateFieldInput = {
  where: FormConnectOrCreateWhere;
  onCreate: FormRevisionFormConnectOrCreateFieldInputOnCreate;
};

export type FormRevisionFormConnectOrCreateFieldInputOnCreate = {
  node: FormOnCreateInput;
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
};

export type FormRevisionFormCreateFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  node: FormCreateInput;
};

export type FormRevisionFormDeleteFieldInput = {
  where?: InputMaybe<FormRevisionFormConnectionWhere>;
  delete?: InputMaybe<FormDeleteInput>;
};

export type FormRevisionFormDisconnectFieldInput = {
  where?: InputMaybe<FormRevisionFormConnectionWhere>;
  disconnect?: InputMaybe<FormDisconnectInput>;
};

export type FormRevisionFormEdgeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormRevisionFormEdgeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormRevisionFormEdgeAggregationWhereInput>>;
  NOT?: InputMaybe<FormRevisionFormEdgeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
};

export type FormRevisionFormFieldInput = {
  connectOrCreate?: InputMaybe<FormRevisionFormConnectOrCreateFieldInput>;
  connect?: InputMaybe<FormRevisionFormConnectFieldInput>;
  create?: InputMaybe<FormRevisionFormCreateFieldInput>;
};

export type FormRevisionFormNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormRevisionFormNodeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormRevisionFormNodeAggregationWhereInput>>;
  NOT?: InputMaybe<FormRevisionFormNodeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormRevisionFormResponsesAggregateInput = {
  count?: InputMaybe<Scalars["Int"]["input"]>;
  count_LT?: InputMaybe<Scalars["Int"]["input"]>;
  count_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  count_GT?: InputMaybe<Scalars["Int"]["input"]>;
  count_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  AND?: InputMaybe<Array<FormRevisionFormResponsesAggregateInput>>;
  OR?: InputMaybe<Array<FormRevisionFormResponsesAggregateInput>>;
  NOT?: InputMaybe<FormRevisionFormResponsesAggregateInput>;
  node?: InputMaybe<FormRevisionFormResponsesNodeAggregationWhereInput>;
  edge?: InputMaybe<FormRevisionFormResponsesEdgeAggregationWhereInput>;
};

export type FormRevisionFormResponsesConnectFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  where?: InputMaybe<FormResponseConnectWhere>;
  /** Whether or not to overwrite any matching relationship with the new properties. */
  overwrite?: Scalars["Boolean"]["input"];
  connect?: InputMaybe<Array<FormResponseConnectInput>>;
};

export type FormRevisionFormResponsesConnectionSort = {
  node?: InputMaybe<FormResponseSort>;
  edge?: InputMaybe<ParentOfPropertiesSort>;
};

export type FormRevisionFormResponsesConnectionWhere = {
  OR?: InputMaybe<Array<FormRevisionFormResponsesConnectionWhere>>;
  AND?: InputMaybe<Array<FormRevisionFormResponsesConnectionWhere>>;
  NOT?: InputMaybe<FormRevisionFormResponsesConnectionWhere>;
  node?: InputMaybe<FormResponseWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  node_NOT?: InputMaybe<FormResponseWhere>;
  edge?: InputMaybe<ParentOfPropertiesWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  edge_NOT?: InputMaybe<ParentOfPropertiesWhere>;
};

export type FormRevisionFormResponsesConnectOrCreateFieldInput = {
  where: FormResponseConnectOrCreateWhere;
  onCreate: FormRevisionFormResponsesConnectOrCreateFieldInputOnCreate;
};

export type FormRevisionFormResponsesConnectOrCreateFieldInputOnCreate = {
  node: FormResponseOnCreateInput;
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
};

export type FormRevisionFormResponsesCreateFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  node: FormResponseCreateInput;
};

export type FormRevisionFormResponsesDeleteFieldInput = {
  where?: InputMaybe<FormRevisionFormResponsesConnectionWhere>;
  delete?: InputMaybe<FormResponseDeleteInput>;
};

export type FormRevisionFormResponsesDisconnectFieldInput = {
  where?: InputMaybe<FormRevisionFormResponsesConnectionWhere>;
  disconnect?: InputMaybe<FormResponseDisconnectInput>;
};

export type FormRevisionFormResponsesEdgeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormRevisionFormResponsesEdgeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormRevisionFormResponsesEdgeAggregationWhereInput>>;
  NOT?: InputMaybe<FormRevisionFormResponsesEdgeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
};

export type FormRevisionFormResponsesFieldInput = {
  connectOrCreate?: InputMaybe<
    Array<FormRevisionFormResponsesConnectOrCreateFieldInput>
  >;
  connect?: InputMaybe<Array<FormRevisionFormResponsesConnectFieldInput>>;
  create?: InputMaybe<Array<FormRevisionFormResponsesCreateFieldInput>>;
};

export type FormRevisionFormResponsesNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormRevisionFormResponsesNodeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormRevisionFormResponsesNodeAggregationWhereInput>>;
  NOT?: InputMaybe<FormRevisionFormResponsesNodeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  responseJson_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  responseJson_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  responseJson_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  responseJson_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  responseJson_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  responseJson_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  responseJson_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  responseJson_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  responseJson_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  responseJson_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  responseJson_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  responseJson_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormRevisionFormResponsesUpdateConnectionInput = {
  node?: InputMaybe<FormResponseUpdateInput>;
  edge?: InputMaybe<ParentOfPropertiesUpdateInput>;
};

export type FormRevisionFormResponsesUpdateFieldInput = {
  where?: InputMaybe<FormRevisionFormResponsesConnectionWhere>;
  connectOrCreate?: InputMaybe<
    Array<FormRevisionFormResponsesConnectOrCreateFieldInput>
  >;
  connect?: InputMaybe<Array<FormRevisionFormResponsesConnectFieldInput>>;
  disconnect?: InputMaybe<Array<FormRevisionFormResponsesDisconnectFieldInput>>;
  create?: InputMaybe<Array<FormRevisionFormResponsesCreateFieldInput>>;
  update?: InputMaybe<FormRevisionFormResponsesUpdateConnectionInput>;
  delete?: InputMaybe<Array<FormRevisionFormResponsesDeleteFieldInput>>;
};

export type FormRevisionFormUpdateConnectionInput = {
  node?: InputMaybe<FormUpdateInput>;
  edge?: InputMaybe<ParentOfPropertiesUpdateInput>;
};

export type FormRevisionFormUpdateFieldInput = {
  where?: InputMaybe<FormRevisionFormConnectionWhere>;
  connectOrCreate?: InputMaybe<FormRevisionFormConnectOrCreateFieldInput>;
  connect?: InputMaybe<FormRevisionFormConnectFieldInput>;
  disconnect?: InputMaybe<FormRevisionFormDisconnectFieldInput>;
  create?: InputMaybe<FormRevisionFormCreateFieldInput>;
  update?: InputMaybe<FormRevisionFormUpdateConnectionInput>;
  delete?: InputMaybe<FormRevisionFormDeleteFieldInput>;
};

export type FormRevisionOnCreateInput = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name: Scalars["String"]["input"];
  description?: InputMaybe<Scalars["String"]["input"]>;
  canDelete: Scalars["Boolean"]["input"];
  canDisplay: Scalars["Boolean"]["input"];
  isDeleted: Scalars["Boolean"]["input"];
  isCanceled: Scalars["Boolean"]["input"];
  isActive: Scalars["Boolean"]["input"];
  key: Scalars["String"]["input"];
  formJson: Scalars["String"]["input"];
  revisionNumber: Scalars["Int"]["input"];
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormRevisionOptions = {
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  offset?: InputMaybe<Scalars["Int"]["input"]>;
  /** Specify one or more FormRevisionSort objects to sort FormRevisions by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<FormRevisionSort>>;
};

export type FormRevisionRelationInput = {
  form?: InputMaybe<FormRevisionFormCreateFieldInput>;
  formResponses?: InputMaybe<Array<FormRevisionFormResponsesCreateFieldInput>>;
};

/** Fields to sort FormRevisions by. The order in which sorts are applied is not guaranteed when specifying many fields in one FormRevisionSort object. */
export type FormRevisionSort = {
  id?: InputMaybe<SortDirection>;
  name?: InputMaybe<SortDirection>;
  description?: InputMaybe<SortDirection>;
  canDelete?: InputMaybe<SortDirection>;
  canDisplay?: InputMaybe<SortDirection>;
  isDeleted?: InputMaybe<SortDirection>;
  isCanceled?: InputMaybe<SortDirection>;
  isActive?: InputMaybe<SortDirection>;
  key?: InputMaybe<SortDirection>;
  formJson?: InputMaybe<SortDirection>;
  revisionNumber?: InputMaybe<SortDirection>;
  createdAt?: InputMaybe<SortDirection>;
  updatedAt?: InputMaybe<SortDirection>;
};

export type FormRevisionUniqueWhere = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
};

export type FormRevisionUpdateInput = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
  id_INCREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  id_DECREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  labels_POP?: InputMaybe<Scalars["Int"]["input"]>;
  labels_PUSH?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name?: InputMaybe<Scalars["String"]["input"]>;
  description?: InputMaybe<Scalars["String"]["input"]>;
  canDelete?: InputMaybe<Scalars["Boolean"]["input"]>;
  canDisplay?: InputMaybe<Scalars["Boolean"]["input"]>;
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  isCanceled?: InputMaybe<Scalars["Boolean"]["input"]>;
  isActive?: InputMaybe<Scalars["Boolean"]["input"]>;
  key?: InputMaybe<Scalars["String"]["input"]>;
  formJson?: InputMaybe<Scalars["String"]["input"]>;
  revisionNumber?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_INCREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_DECREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  form?: InputMaybe<FormRevisionFormUpdateFieldInput>;
  formResponses?: InputMaybe<Array<FormRevisionFormResponsesUpdateFieldInput>>;
};

export type FormRevisionWhere = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT?: InputMaybe<Scalars["Int"]["input"]>;
  id_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  labels_NOT?: InputMaybe<Array<Scalars["String"]["input"]>>;
  labels_INCLUDES?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  labels_NOT_INCLUDES?: InputMaybe<Scalars["String"]["input"]>;
  name?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT?: InputMaybe<Scalars["String"]["input"]>;
  name_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  name_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  name_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  description?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  description_NOT?: InputMaybe<Scalars["String"]["input"]>;
  description_IN?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  description_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["String"]["input"]>>
  >;
  description_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  description_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  description_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  description_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  description_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  description_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  canDelete?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  canDelete_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  canDisplay?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  canDisplay_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isDeleted_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isCanceled?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isCanceled_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isActive?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isActive_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  key?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT?: InputMaybe<Scalars["String"]["input"]>;
  key_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  key_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  key_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  key_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  formJson?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  formJson_NOT?: InputMaybe<Scalars["String"]["input"]>;
  formJson_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  formJson_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  formJson_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  formJson_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  formJson_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  formJson_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  formJson_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  formJson_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  revisionNumber?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  revisionNumber_NOT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_IN?: InputMaybe<Array<Scalars["Int"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  revisionNumber_NOT_IN?: InputMaybe<Array<Scalars["Int"]["input"]>>;
  revisionNumber_LT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_GT?: InputMaybe<Scalars["Int"]["input"]>;
  revisionNumber_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  createdAt_NOT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  createdAt_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  updatedAt_NOT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  updatedAt_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  OR?: InputMaybe<Array<FormRevisionWhere>>;
  AND?: InputMaybe<Array<FormRevisionWhere>>;
  NOT?: InputMaybe<FormRevisionWhere>;
  form?: InputMaybe<FormWhere>;
  form_NOT?: InputMaybe<FormWhere>;
  formAggregate?: InputMaybe<FormRevisionFormAggregateInput>;
  /** @deprecated Use `formResponses_SOME` instead. */
  formResponses?: InputMaybe<FormResponseWhere>;
  /** @deprecated Use `formResponses_NONE` instead. */
  formResponses_NOT?: InputMaybe<FormResponseWhere>;
  /** Return FormRevisions where all of the related FormResponses match this filter */
  formResponses_ALL?: InputMaybe<FormResponseWhere>;
  /** Return FormRevisions where none of the related FormResponses match this filter */
  formResponses_NONE?: InputMaybe<FormResponseWhere>;
  /** Return FormRevisions where one of the related FormResponses match this filter */
  formResponses_SINGLE?: InputMaybe<FormResponseWhere>;
  /** Return FormRevisions where some of the related FormResponses match this filter */
  formResponses_SOME?: InputMaybe<FormResponseWhere>;
  formResponsesAggregate?: InputMaybe<FormRevisionFormResponsesAggregateInput>;
  formConnection?: InputMaybe<FormRevisionFormConnectionWhere>;
  formConnection_NOT?: InputMaybe<FormRevisionFormConnectionWhere>;
  /** @deprecated Use `formResponsesConnection_SOME` instead. */
  formResponsesConnection?: InputMaybe<FormRevisionFormResponsesConnectionWhere>;
  /** @deprecated Use `formResponsesConnection_NONE` instead. */
  formResponsesConnection_NOT?: InputMaybe<FormRevisionFormResponsesConnectionWhere>;
  /** Return FormRevisions where all of the related FormRevisionFormResponsesConnections match this filter */
  formResponsesConnection_ALL?: InputMaybe<FormRevisionFormResponsesConnectionWhere>;
  /** Return FormRevisions where none of the related FormRevisionFormResponsesConnections match this filter */
  formResponsesConnection_NONE?: InputMaybe<FormRevisionFormResponsesConnectionWhere>;
  /** Return FormRevisions where one of the related FormRevisionFormResponsesConnections match this filter */
  formResponsesConnection_SINGLE?: InputMaybe<FormRevisionFormResponsesConnectionWhere>;
  /** Return FormRevisions where some of the related FormRevisionFormResponsesConnections match this filter */
  formResponsesConnection_SOME?: InputMaybe<FormRevisionFormResponsesConnectionWhere>;
};

/** Fields to sort Forms by. The order in which sorts are applied is not guaranteed when specifying many fields in one FormSort object. */
export type FormSort = {
  id?: InputMaybe<SortDirection>;
  name?: InputMaybe<SortDirection>;
  description?: InputMaybe<SortDirection>;
  canDelete?: InputMaybe<SortDirection>;
  canDisplay?: InputMaybe<SortDirection>;
  isDeleted?: InputMaybe<SortDirection>;
  isCanceled?: InputMaybe<SortDirection>;
  isActive?: InputMaybe<SortDirection>;
  key?: InputMaybe<SortDirection>;
  createdAt?: InputMaybe<SortDirection>;
  updatedAt?: InputMaybe<SortDirection>;
};

export type FormTypeConnectInput = {
  formTypeMain?: InputMaybe<FormTypeFormTypeMainConnectFieldInput>;
  forms?: InputMaybe<Array<FormTypeFormsConnectFieldInput>>;
};

export type FormTypeConnectOrCreateInput = {
  formTypeMain?: InputMaybe<FormTypeFormTypeMainConnectOrCreateFieldInput>;
  forms?: InputMaybe<Array<FormTypeFormsConnectOrCreateFieldInput>>;
};

export type FormTypeConnectOrCreateWhere = {
  node: FormTypeUniqueWhere;
};

export type FormTypeConnectWhere = {
  node: FormTypeWhere;
};

export type FormTypeCreateInput = {
  canDelete: Scalars["Boolean"]["input"];
  id?: InputMaybe<Scalars["Int"]["input"]>;
  isActive: Scalars["Boolean"]["input"];
  isDeleted: Scalars["Boolean"]["input"];
  key: Scalars["String"]["input"];
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name: Scalars["String"]["input"];
  elements?: InputMaybe<Scalars["String"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  formTypeMain?: InputMaybe<FormTypeFormTypeMainFieldInput>;
  forms?: InputMaybe<FormTypeFormsFieldInput>;
};

export type FormTypeDeleteInput = {
  formTypeMain?: InputMaybe<FormTypeFormTypeMainDeleteFieldInput>;
  forms?: InputMaybe<Array<FormTypeFormsDeleteFieldInput>>;
};

export type FormTypeDisconnectInput = {
  formTypeMain?: InputMaybe<FormTypeFormTypeMainDisconnectFieldInput>;
  forms?: InputMaybe<Array<FormTypeFormsDisconnectFieldInput>>;
};

export type FormTypeFormsAggregateInput = {
  count?: InputMaybe<Scalars["Int"]["input"]>;
  count_LT?: InputMaybe<Scalars["Int"]["input"]>;
  count_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  count_GT?: InputMaybe<Scalars["Int"]["input"]>;
  count_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  AND?: InputMaybe<Array<FormTypeFormsAggregateInput>>;
  OR?: InputMaybe<Array<FormTypeFormsAggregateInput>>;
  NOT?: InputMaybe<FormTypeFormsAggregateInput>;
  node?: InputMaybe<FormTypeFormsNodeAggregationWhereInput>;
  edge?: InputMaybe<FormTypeFormsEdgeAggregationWhereInput>;
};

export type FormTypeFormsConnectFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  where?: InputMaybe<FormConnectWhere>;
  /** Whether or not to overwrite any matching relationship with the new properties. */
  overwrite?: Scalars["Boolean"]["input"];
  connect?: InputMaybe<Array<FormConnectInput>>;
};

export type FormTypeFormsConnectionSort = {
  node?: InputMaybe<FormSort>;
  edge?: InputMaybe<ParentOfPropertiesSort>;
};

export type FormTypeFormsConnectionWhere = {
  OR?: InputMaybe<Array<FormTypeFormsConnectionWhere>>;
  AND?: InputMaybe<Array<FormTypeFormsConnectionWhere>>;
  NOT?: InputMaybe<FormTypeFormsConnectionWhere>;
  node?: InputMaybe<FormWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  node_NOT?: InputMaybe<FormWhere>;
  edge?: InputMaybe<ParentOfPropertiesWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  edge_NOT?: InputMaybe<ParentOfPropertiesWhere>;
};

export type FormTypeFormsConnectOrCreateFieldInput = {
  where: FormConnectOrCreateWhere;
  onCreate: FormTypeFormsConnectOrCreateFieldInputOnCreate;
};

export type FormTypeFormsConnectOrCreateFieldInputOnCreate = {
  node: FormOnCreateInput;
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
};

export type FormTypeFormsCreateFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  node: FormCreateInput;
};

export type FormTypeFormsDeleteFieldInput = {
  where?: InputMaybe<FormTypeFormsConnectionWhere>;
  delete?: InputMaybe<FormDeleteInput>;
};

export type FormTypeFormsDisconnectFieldInput = {
  where?: InputMaybe<FormTypeFormsConnectionWhere>;
  disconnect?: InputMaybe<FormDisconnectInput>;
};

export type FormTypeFormsEdgeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormTypeFormsEdgeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormTypeFormsEdgeAggregationWhereInput>>;
  NOT?: InputMaybe<FormTypeFormsEdgeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
};

export type FormTypeFormsFieldInput = {
  connectOrCreate?: InputMaybe<Array<FormTypeFormsConnectOrCreateFieldInput>>;
  connect?: InputMaybe<Array<FormTypeFormsConnectFieldInput>>;
  create?: InputMaybe<Array<FormTypeFormsCreateFieldInput>>;
};

export type FormTypeFormsNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormTypeFormsNodeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormTypeFormsNodeAggregationWhereInput>>;
  NOT?: InputMaybe<FormTypeFormsNodeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  description_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  description_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  description_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  description_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormTypeFormsUpdateConnectionInput = {
  node?: InputMaybe<FormUpdateInput>;
  edge?: InputMaybe<ParentOfPropertiesUpdateInput>;
};

export type FormTypeFormsUpdateFieldInput = {
  where?: InputMaybe<FormTypeFormsConnectionWhere>;
  connectOrCreate?: InputMaybe<Array<FormTypeFormsConnectOrCreateFieldInput>>;
  connect?: InputMaybe<Array<FormTypeFormsConnectFieldInput>>;
  disconnect?: InputMaybe<Array<FormTypeFormsDisconnectFieldInput>>;
  create?: InputMaybe<Array<FormTypeFormsCreateFieldInput>>;
  update?: InputMaybe<FormTypeFormsUpdateConnectionInput>;
  delete?: InputMaybe<Array<FormTypeFormsDeleteFieldInput>>;
};

export type FormTypeFormTypeMainAggregateInput = {
  count?: InputMaybe<Scalars["Int"]["input"]>;
  count_LT?: InputMaybe<Scalars["Int"]["input"]>;
  count_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  count_GT?: InputMaybe<Scalars["Int"]["input"]>;
  count_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  AND?: InputMaybe<Array<FormTypeFormTypeMainAggregateInput>>;
  OR?: InputMaybe<Array<FormTypeFormTypeMainAggregateInput>>;
  NOT?: InputMaybe<FormTypeFormTypeMainAggregateInput>;
  node?: InputMaybe<FormTypeFormTypeMainNodeAggregationWhereInput>;
  edge?: InputMaybe<FormTypeFormTypeMainEdgeAggregationWhereInput>;
};

export type FormTypeFormTypeMainConnectFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  where?: InputMaybe<FormTypeMainConnectWhere>;
  /** Whether or not to overwrite any matching relationship with the new properties. */
  overwrite?: Scalars["Boolean"]["input"];
  connect?: InputMaybe<FormTypeMainConnectInput>;
};

export type FormTypeFormTypeMainConnectionSort = {
  node?: InputMaybe<FormTypeMainSort>;
  edge?: InputMaybe<ParentOfPropertiesSort>;
};

export type FormTypeFormTypeMainConnectionWhere = {
  OR?: InputMaybe<Array<FormTypeFormTypeMainConnectionWhere>>;
  AND?: InputMaybe<Array<FormTypeFormTypeMainConnectionWhere>>;
  NOT?: InputMaybe<FormTypeFormTypeMainConnectionWhere>;
  node?: InputMaybe<FormTypeMainWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  node_NOT?: InputMaybe<FormTypeMainWhere>;
  edge?: InputMaybe<ParentOfPropertiesWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  edge_NOT?: InputMaybe<ParentOfPropertiesWhere>;
};

export type FormTypeFormTypeMainConnectOrCreateFieldInput = {
  where: FormTypeMainConnectOrCreateWhere;
  onCreate: FormTypeFormTypeMainConnectOrCreateFieldInputOnCreate;
};

export type FormTypeFormTypeMainConnectOrCreateFieldInputOnCreate = {
  node: FormTypeMainOnCreateInput;
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
};

export type FormTypeFormTypeMainCreateFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  node: FormTypeMainCreateInput;
};

export type FormTypeFormTypeMainDeleteFieldInput = {
  where?: InputMaybe<FormTypeFormTypeMainConnectionWhere>;
  delete?: InputMaybe<FormTypeMainDeleteInput>;
};

export type FormTypeFormTypeMainDisconnectFieldInput = {
  where?: InputMaybe<FormTypeFormTypeMainConnectionWhere>;
  disconnect?: InputMaybe<FormTypeMainDisconnectInput>;
};

export type FormTypeFormTypeMainEdgeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormTypeFormTypeMainEdgeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormTypeFormTypeMainEdgeAggregationWhereInput>>;
  NOT?: InputMaybe<FormTypeFormTypeMainEdgeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
};

export type FormTypeFormTypeMainFieldInput = {
  connectOrCreate?: InputMaybe<FormTypeFormTypeMainConnectOrCreateFieldInput>;
  connect?: InputMaybe<FormTypeFormTypeMainConnectFieldInput>;
  create?: InputMaybe<FormTypeFormTypeMainCreateFieldInput>;
};

export type FormTypeFormTypeMainNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormTypeFormTypeMainNodeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormTypeFormTypeMainNodeAggregationWhereInput>>;
  NOT?: InputMaybe<FormTypeFormTypeMainNodeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormTypeFormTypeMainUpdateConnectionInput = {
  node?: InputMaybe<FormTypeMainUpdateInput>;
  edge?: InputMaybe<ParentOfPropertiesUpdateInput>;
};

export type FormTypeFormTypeMainUpdateFieldInput = {
  where?: InputMaybe<FormTypeFormTypeMainConnectionWhere>;
  connectOrCreate?: InputMaybe<FormTypeFormTypeMainConnectOrCreateFieldInput>;
  connect?: InputMaybe<FormTypeFormTypeMainConnectFieldInput>;
  disconnect?: InputMaybe<FormTypeFormTypeMainDisconnectFieldInput>;
  create?: InputMaybe<FormTypeFormTypeMainCreateFieldInput>;
  update?: InputMaybe<FormTypeFormTypeMainUpdateConnectionInput>;
  delete?: InputMaybe<FormTypeFormTypeMainDeleteFieldInput>;
};

export type FormTypeMainConnectInput = {
  formTypes?: InputMaybe<Array<FormTypeMainFormTypesConnectFieldInput>>;
  formMain?: InputMaybe<FormTypeMainFormMainConnectFieldInput>;
};

export type FormTypeMainConnectOrCreateInput = {
  formTypes?: InputMaybe<Array<FormTypeMainFormTypesConnectOrCreateFieldInput>>;
  formMain?: InputMaybe<FormTypeMainFormMainConnectOrCreateFieldInput>;
};

export type FormTypeMainConnectOrCreateWhere = {
  node: FormTypeMainUniqueWhere;
};

export type FormTypeMainConnectWhere = {
  node: FormTypeMainWhere;
};

export type FormTypeMainCreateInput = {
  canDelete: Scalars["Boolean"]["input"];
  id?: InputMaybe<Scalars["Int"]["input"]>;
  isActive: Scalars["Boolean"]["input"];
  isCanceled: Scalars["Boolean"]["input"];
  isDeleted: Scalars["Boolean"]["input"];
  key: Scalars["String"]["input"];
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name: Scalars["String"]["input"];
  realm: Scalars["String"]["input"];
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  formTypes?: InputMaybe<FormTypeMainFormTypesFieldInput>;
  formMain?: InputMaybe<FormTypeMainFormMainFieldInput>;
};

export type FormTypeMainDeleteInput = {
  formTypes?: InputMaybe<Array<FormTypeMainFormTypesDeleteFieldInput>>;
  formMain?: InputMaybe<FormTypeMainFormMainDeleteFieldInput>;
};

export type FormTypeMainDisconnectInput = {
  formTypes?: InputMaybe<Array<FormTypeMainFormTypesDisconnectFieldInput>>;
  formMain?: InputMaybe<FormTypeMainFormMainDisconnectFieldInput>;
};

export type FormTypeMainFormMainAggregateInput = {
  count?: InputMaybe<Scalars["Int"]["input"]>;
  count_LT?: InputMaybe<Scalars["Int"]["input"]>;
  count_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  count_GT?: InputMaybe<Scalars["Int"]["input"]>;
  count_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  AND?: InputMaybe<Array<FormTypeMainFormMainAggregateInput>>;
  OR?: InputMaybe<Array<FormTypeMainFormMainAggregateInput>>;
  NOT?: InputMaybe<FormTypeMainFormMainAggregateInput>;
  node?: InputMaybe<FormTypeMainFormMainNodeAggregationWhereInput>;
  edge?: InputMaybe<FormTypeMainFormMainEdgeAggregationWhereInput>;
};

export type FormTypeMainFormMainConnectFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  where?: InputMaybe<FormMainConnectWhere>;
  /** Whether or not to overwrite any matching relationship with the new properties. */
  overwrite?: Scalars["Boolean"]["input"];
  connect?: InputMaybe<FormMainConnectInput>;
};

export type FormTypeMainFormMainConnectionSort = {
  node?: InputMaybe<FormMainSort>;
  edge?: InputMaybe<ParentOfPropertiesSort>;
};

export type FormTypeMainFormMainConnectionWhere = {
  OR?: InputMaybe<Array<FormTypeMainFormMainConnectionWhere>>;
  AND?: InputMaybe<Array<FormTypeMainFormMainConnectionWhere>>;
  NOT?: InputMaybe<FormTypeMainFormMainConnectionWhere>;
  node?: InputMaybe<FormMainWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  node_NOT?: InputMaybe<FormMainWhere>;
  edge?: InputMaybe<ParentOfPropertiesWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  edge_NOT?: InputMaybe<ParentOfPropertiesWhere>;
};

export type FormTypeMainFormMainConnectOrCreateFieldInput = {
  where: FormMainConnectOrCreateWhere;
  onCreate: FormTypeMainFormMainConnectOrCreateFieldInputOnCreate;
};

export type FormTypeMainFormMainConnectOrCreateFieldInputOnCreate = {
  node: FormMainOnCreateInput;
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
};

export type FormTypeMainFormMainCreateFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  node: FormMainCreateInput;
};

export type FormTypeMainFormMainDeleteFieldInput = {
  where?: InputMaybe<FormTypeMainFormMainConnectionWhere>;
  delete?: InputMaybe<FormMainDeleteInput>;
};

export type FormTypeMainFormMainDisconnectFieldInput = {
  where?: InputMaybe<FormTypeMainFormMainConnectionWhere>;
  disconnect?: InputMaybe<FormMainDisconnectInput>;
};

export type FormTypeMainFormMainEdgeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormTypeMainFormMainEdgeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormTypeMainFormMainEdgeAggregationWhereInput>>;
  NOT?: InputMaybe<FormTypeMainFormMainEdgeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
};

export type FormTypeMainFormMainFieldInput = {
  connectOrCreate?: InputMaybe<FormTypeMainFormMainConnectOrCreateFieldInput>;
  connect?: InputMaybe<FormTypeMainFormMainConnectFieldInput>;
  create?: InputMaybe<FormTypeMainFormMainCreateFieldInput>;
};

export type FormTypeMainFormMainNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormTypeMainFormMainNodeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormTypeMainFormMainNodeAggregationWhereInput>>;
  NOT?: InputMaybe<FormTypeMainFormMainNodeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  realm_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  realm_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  realm_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  realm_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormTypeMainFormMainUpdateConnectionInput = {
  node?: InputMaybe<FormMainUpdateInput>;
  edge?: InputMaybe<ParentOfPropertiesUpdateInput>;
};

export type FormTypeMainFormMainUpdateFieldInput = {
  where?: InputMaybe<FormTypeMainFormMainConnectionWhere>;
  connectOrCreate?: InputMaybe<FormTypeMainFormMainConnectOrCreateFieldInput>;
  connect?: InputMaybe<FormTypeMainFormMainConnectFieldInput>;
  disconnect?: InputMaybe<FormTypeMainFormMainDisconnectFieldInput>;
  create?: InputMaybe<FormTypeMainFormMainCreateFieldInput>;
  update?: InputMaybe<FormTypeMainFormMainUpdateConnectionInput>;
  delete?: InputMaybe<FormTypeMainFormMainDeleteFieldInput>;
};

export type FormTypeMainFormTypesAggregateInput = {
  count?: InputMaybe<Scalars["Int"]["input"]>;
  count_LT?: InputMaybe<Scalars["Int"]["input"]>;
  count_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  count_GT?: InputMaybe<Scalars["Int"]["input"]>;
  count_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  AND?: InputMaybe<Array<FormTypeMainFormTypesAggregateInput>>;
  OR?: InputMaybe<Array<FormTypeMainFormTypesAggregateInput>>;
  NOT?: InputMaybe<FormTypeMainFormTypesAggregateInput>;
  node?: InputMaybe<FormTypeMainFormTypesNodeAggregationWhereInput>;
  edge?: InputMaybe<FormTypeMainFormTypesEdgeAggregationWhereInput>;
};

export type FormTypeMainFormTypesConnectFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  where?: InputMaybe<FormTypeConnectWhere>;
  /** Whether or not to overwrite any matching relationship with the new properties. */
  overwrite?: Scalars["Boolean"]["input"];
  connect?: InputMaybe<Array<FormTypeConnectInput>>;
};

export type FormTypeMainFormTypesConnectionSort = {
  node?: InputMaybe<FormTypeSort>;
  edge?: InputMaybe<ParentOfPropertiesSort>;
};

export type FormTypeMainFormTypesConnectionWhere = {
  OR?: InputMaybe<Array<FormTypeMainFormTypesConnectionWhere>>;
  AND?: InputMaybe<Array<FormTypeMainFormTypesConnectionWhere>>;
  NOT?: InputMaybe<FormTypeMainFormTypesConnectionWhere>;
  node?: InputMaybe<FormTypeWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  node_NOT?: InputMaybe<FormTypeWhere>;
  edge?: InputMaybe<ParentOfPropertiesWhere>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  edge_NOT?: InputMaybe<ParentOfPropertiesWhere>;
};

export type FormTypeMainFormTypesConnectOrCreateFieldInput = {
  where: FormTypeConnectOrCreateWhere;
  onCreate: FormTypeMainFormTypesConnectOrCreateFieldInputOnCreate;
};

export type FormTypeMainFormTypesConnectOrCreateFieldInputOnCreate = {
  node: FormTypeOnCreateInput;
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
};

export type FormTypeMainFormTypesCreateFieldInput = {
  edge?: InputMaybe<ParentOfPropertiesCreateInput>;
  node: FormTypeCreateInput;
};

export type FormTypeMainFormTypesDeleteFieldInput = {
  where?: InputMaybe<FormTypeMainFormTypesConnectionWhere>;
  delete?: InputMaybe<FormTypeDeleteInput>;
};

export type FormTypeMainFormTypesDisconnectFieldInput = {
  where?: InputMaybe<FormTypeMainFormTypesConnectionWhere>;
  disconnect?: InputMaybe<FormTypeDisconnectInput>;
};

export type FormTypeMainFormTypesEdgeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormTypeMainFormTypesEdgeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormTypeMainFormTypesEdgeAggregationWhereInput>>;
  NOT?: InputMaybe<FormTypeMainFormTypesEdgeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
};

export type FormTypeMainFormTypesFieldInput = {
  connectOrCreate?: InputMaybe<
    Array<FormTypeMainFormTypesConnectOrCreateFieldInput>
  >;
  connect?: InputMaybe<Array<FormTypeMainFormTypesConnectFieldInput>>;
  create?: InputMaybe<Array<FormTypeMainFormTypesCreateFieldInput>>;
};

export type FormTypeMainFormTypesNodeAggregationWhereInput = {
  AND?: InputMaybe<Array<FormTypeMainFormTypesNodeAggregationWhereInput>>;
  OR?: InputMaybe<Array<FormTypeMainFormTypesNodeAggregationWhereInput>>;
  NOT?: InputMaybe<FormTypeMainFormTypesNodeAggregationWhereInput>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MIN_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_MAX_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_SUM_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  key_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  key_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  key_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  key_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  name_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  name_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  name_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  name_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  elements_EQUAL?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_AVERAGE_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_LONGEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_SHORTEST_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  elements_AVERAGE_LENGTH_EQUAL?: InputMaybe<Scalars["Float"]["input"]>;
  elements_LONGEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  elements_SHORTEST_LENGTH_EQUAL?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  elements_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_AVERAGE_GT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_LONGEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_SHORTEST_GT?: InputMaybe<Scalars["Int"]["input"]>;
  elements_AVERAGE_LENGTH_GT?: InputMaybe<Scalars["Float"]["input"]>;
  elements_LONGEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  elements_SHORTEST_LENGTH_GT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  elements_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_AVERAGE_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_LONGEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_SHORTEST_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  elements_AVERAGE_LENGTH_GTE?: InputMaybe<Scalars["Float"]["input"]>;
  elements_LONGEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  elements_SHORTEST_LENGTH_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  elements_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_AVERAGE_LT?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_LONGEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_SHORTEST_LT?: InputMaybe<Scalars["Int"]["input"]>;
  elements_AVERAGE_LENGTH_LT?: InputMaybe<Scalars["Float"]["input"]>;
  elements_LONGEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  elements_SHORTEST_LENGTH_LT?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  elements_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_AVERAGE_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_LONGEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Please use the explicit _LENGTH version for string aggregation. */
  elements_SHORTEST_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  elements_AVERAGE_LENGTH_LTE?: InputMaybe<Scalars["Float"]["input"]>;
  elements_LONGEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  elements_SHORTEST_LENGTH_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_EQUAL?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Aggregation filters that are not relying on an aggregating function will be deprecated. */
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MIN_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_MAX_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormTypeMainFormTypesUpdateConnectionInput = {
  node?: InputMaybe<FormTypeUpdateInput>;
  edge?: InputMaybe<ParentOfPropertiesUpdateInput>;
};

export type FormTypeMainFormTypesUpdateFieldInput = {
  where?: InputMaybe<FormTypeMainFormTypesConnectionWhere>;
  connectOrCreate?: InputMaybe<
    Array<FormTypeMainFormTypesConnectOrCreateFieldInput>
  >;
  connect?: InputMaybe<Array<FormTypeMainFormTypesConnectFieldInput>>;
  disconnect?: InputMaybe<Array<FormTypeMainFormTypesDisconnectFieldInput>>;
  create?: InputMaybe<Array<FormTypeMainFormTypesCreateFieldInput>>;
  update?: InputMaybe<FormTypeMainFormTypesUpdateConnectionInput>;
  delete?: InputMaybe<Array<FormTypeMainFormTypesDeleteFieldInput>>;
};

export type FormTypeMainOnCreateInput = {
  canDelete: Scalars["Boolean"]["input"];
  id?: InputMaybe<Scalars["Int"]["input"]>;
  isActive: Scalars["Boolean"]["input"];
  isCanceled: Scalars["Boolean"]["input"];
  isDeleted: Scalars["Boolean"]["input"];
  key: Scalars["String"]["input"];
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name: Scalars["String"]["input"];
  realm: Scalars["String"]["input"];
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormTypeMainOptions = {
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  offset?: InputMaybe<Scalars["Int"]["input"]>;
  /** Specify one or more FormTypeMainSort objects to sort FormTypeMains by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<FormTypeMainSort>>;
};

export type FormTypeMainRelationInput = {
  formTypes?: InputMaybe<Array<FormTypeMainFormTypesCreateFieldInput>>;
  formMain?: InputMaybe<FormTypeMainFormMainCreateFieldInput>;
};

/** Fields to sort FormTypeMains by. The order in which sorts are applied is not guaranteed when specifying many fields in one FormTypeMainSort object. */
export type FormTypeMainSort = {
  canDelete?: InputMaybe<SortDirection>;
  id?: InputMaybe<SortDirection>;
  isActive?: InputMaybe<SortDirection>;
  isCanceled?: InputMaybe<SortDirection>;
  isDeleted?: InputMaybe<SortDirection>;
  key?: InputMaybe<SortDirection>;
  name?: InputMaybe<SortDirection>;
  realm?: InputMaybe<SortDirection>;
  createdAt?: InputMaybe<SortDirection>;
  updatedAt?: InputMaybe<SortDirection>;
};

export type FormTypeMainUniqueWhere = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
};

export type FormTypeMainUpdateInput = {
  canDelete?: InputMaybe<Scalars["Boolean"]["input"]>;
  id?: InputMaybe<Scalars["Int"]["input"]>;
  id_INCREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  id_DECREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  isActive?: InputMaybe<Scalars["Boolean"]["input"]>;
  isCanceled?: InputMaybe<Scalars["Boolean"]["input"]>;
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  key?: InputMaybe<Scalars["String"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  labels_POP?: InputMaybe<Scalars["Int"]["input"]>;
  labels_PUSH?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name?: InputMaybe<Scalars["String"]["input"]>;
  realm?: InputMaybe<Scalars["String"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  formTypes?: InputMaybe<Array<FormTypeMainFormTypesUpdateFieldInput>>;
  formMain?: InputMaybe<FormTypeMainFormMainUpdateFieldInput>;
};

export type FormTypeMainWhere = {
  canDelete?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  canDelete_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  id?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT?: InputMaybe<Scalars["Int"]["input"]>;
  id_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  isActive?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isActive_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isCanceled?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isCanceled_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isDeleted_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  key?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT?: InputMaybe<Scalars["String"]["input"]>;
  key_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  key_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  key_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  key_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  labels_NOT?: InputMaybe<Array<Scalars["String"]["input"]>>;
  labels_INCLUDES?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  labels_NOT_INCLUDES?: InputMaybe<Scalars["String"]["input"]>;
  name?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT?: InputMaybe<Scalars["String"]["input"]>;
  name_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  name_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  name_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  realm?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  realm_NOT?: InputMaybe<Scalars["String"]["input"]>;
  realm_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  realm_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  realm_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  realm_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  realm_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  realm_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  realm_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  realm_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  createdAt_NOT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  createdAt_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  updatedAt_NOT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  updatedAt_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  OR?: InputMaybe<Array<FormTypeMainWhere>>;
  AND?: InputMaybe<Array<FormTypeMainWhere>>;
  NOT?: InputMaybe<FormTypeMainWhere>;
  /** @deprecated Use `formTypes_SOME` instead. */
  formTypes?: InputMaybe<FormTypeWhere>;
  /** @deprecated Use `formTypes_NONE` instead. */
  formTypes_NOT?: InputMaybe<FormTypeWhere>;
  /** Return FormTypeMains where all of the related FormTypes match this filter */
  formTypes_ALL?: InputMaybe<FormTypeWhere>;
  /** Return FormTypeMains where none of the related FormTypes match this filter */
  formTypes_NONE?: InputMaybe<FormTypeWhere>;
  /** Return FormTypeMains where one of the related FormTypes match this filter */
  formTypes_SINGLE?: InputMaybe<FormTypeWhere>;
  /** Return FormTypeMains where some of the related FormTypes match this filter */
  formTypes_SOME?: InputMaybe<FormTypeWhere>;
  formTypesAggregate?: InputMaybe<FormTypeMainFormTypesAggregateInput>;
  formMain?: InputMaybe<FormMainWhere>;
  formMain_NOT?: InputMaybe<FormMainWhere>;
  formMainAggregate?: InputMaybe<FormTypeMainFormMainAggregateInput>;
  /** @deprecated Use `formTypesConnection_SOME` instead. */
  formTypesConnection?: InputMaybe<FormTypeMainFormTypesConnectionWhere>;
  /** @deprecated Use `formTypesConnection_NONE` instead. */
  formTypesConnection_NOT?: InputMaybe<FormTypeMainFormTypesConnectionWhere>;
  /** Return FormTypeMains where all of the related FormTypeMainFormTypesConnections match this filter */
  formTypesConnection_ALL?: InputMaybe<FormTypeMainFormTypesConnectionWhere>;
  /** Return FormTypeMains where none of the related FormTypeMainFormTypesConnections match this filter */
  formTypesConnection_NONE?: InputMaybe<FormTypeMainFormTypesConnectionWhere>;
  /** Return FormTypeMains where one of the related FormTypeMainFormTypesConnections match this filter */
  formTypesConnection_SINGLE?: InputMaybe<FormTypeMainFormTypesConnectionWhere>;
  /** Return FormTypeMains where some of the related FormTypeMainFormTypesConnections match this filter */
  formTypesConnection_SOME?: InputMaybe<FormTypeMainFormTypesConnectionWhere>;
  formMainConnection?: InputMaybe<FormTypeMainFormMainConnectionWhere>;
  formMainConnection_NOT?: InputMaybe<FormTypeMainFormMainConnectionWhere>;
};

export type FormTypeOnCreateInput = {
  canDelete: Scalars["Boolean"]["input"];
  id?: InputMaybe<Scalars["Int"]["input"]>;
  isActive: Scalars["Boolean"]["input"];
  isDeleted: Scalars["Boolean"]["input"];
  key: Scalars["String"]["input"];
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name: Scalars["String"]["input"];
  elements?: InputMaybe<Scalars["String"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
};

export type FormTypeOptions = {
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  offset?: InputMaybe<Scalars["Int"]["input"]>;
  /** Specify one or more FormTypeSort objects to sort FormTypes by. The sorts will be applied in the order in which they are arranged in the array. */
  sort?: InputMaybe<Array<FormTypeSort>>;
};

export type FormTypeRelationInput = {
  formTypeMain?: InputMaybe<FormTypeFormTypeMainCreateFieldInput>;
  forms?: InputMaybe<Array<FormTypeFormsCreateFieldInput>>;
};

/** Fields to sort FormTypes by. The order in which sorts are applied is not guaranteed when specifying many fields in one FormTypeSort object. */
export type FormTypeSort = {
  canDelete?: InputMaybe<SortDirection>;
  id?: InputMaybe<SortDirection>;
  isActive?: InputMaybe<SortDirection>;
  isDeleted?: InputMaybe<SortDirection>;
  key?: InputMaybe<SortDirection>;
  name?: InputMaybe<SortDirection>;
  elements?: InputMaybe<SortDirection>;
  createdAt?: InputMaybe<SortDirection>;
  updatedAt?: InputMaybe<SortDirection>;
};

export type FormTypeUniqueWhere = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
};

export type FormTypeUpdateInput = {
  canDelete?: InputMaybe<Scalars["Boolean"]["input"]>;
  id?: InputMaybe<Scalars["Int"]["input"]>;
  id_INCREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  id_DECREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  isActive?: InputMaybe<Scalars["Boolean"]["input"]>;
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  key?: InputMaybe<Scalars["String"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  labels_POP?: InputMaybe<Scalars["Int"]["input"]>;
  labels_PUSH?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name?: InputMaybe<Scalars["String"]["input"]>;
  elements?: InputMaybe<Scalars["String"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  formTypeMain?: InputMaybe<FormTypeFormTypeMainUpdateFieldInput>;
  forms?: InputMaybe<Array<FormTypeFormsUpdateFieldInput>>;
};

export type FormTypeWhere = {
  canDelete?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  canDelete_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  id?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT?: InputMaybe<Scalars["Int"]["input"]>;
  id_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  isActive?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isActive_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isDeleted_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  key?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT?: InputMaybe<Scalars["String"]["input"]>;
  key_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  key_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  key_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  key_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  labels_NOT?: InputMaybe<Array<Scalars["String"]["input"]>>;
  labels_INCLUDES?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  labels_NOT_INCLUDES?: InputMaybe<Scalars["String"]["input"]>;
  name?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT?: InputMaybe<Scalars["String"]["input"]>;
  name_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  name_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  name_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  elements?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  elements_NOT?: InputMaybe<Scalars["String"]["input"]>;
  elements_IN?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  elements_NOT_IN?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  elements_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  elements_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  elements_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  elements_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  elements_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  elements_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  createdAt_NOT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  createdAt_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  updatedAt_NOT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  updatedAt_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  OR?: InputMaybe<Array<FormTypeWhere>>;
  AND?: InputMaybe<Array<FormTypeWhere>>;
  NOT?: InputMaybe<FormTypeWhere>;
  formTypeMain?: InputMaybe<FormTypeMainWhere>;
  formTypeMain_NOT?: InputMaybe<FormTypeMainWhere>;
  formTypeMainAggregate?: InputMaybe<FormTypeFormTypeMainAggregateInput>;
  /** @deprecated Use `forms_SOME` instead. */
  forms?: InputMaybe<FormWhere>;
  /** @deprecated Use `forms_NONE` instead. */
  forms_NOT?: InputMaybe<FormWhere>;
  /** Return FormTypes where all of the related Forms match this filter */
  forms_ALL?: InputMaybe<FormWhere>;
  /** Return FormTypes where none of the related Forms match this filter */
  forms_NONE?: InputMaybe<FormWhere>;
  /** Return FormTypes where one of the related Forms match this filter */
  forms_SINGLE?: InputMaybe<FormWhere>;
  /** Return FormTypes where some of the related Forms match this filter */
  forms_SOME?: InputMaybe<FormWhere>;
  formsAggregate?: InputMaybe<FormTypeFormsAggregateInput>;
  formTypeMainConnection?: InputMaybe<FormTypeFormTypeMainConnectionWhere>;
  formTypeMainConnection_NOT?: InputMaybe<FormTypeFormTypeMainConnectionWhere>;
  /** @deprecated Use `formsConnection_SOME` instead. */
  formsConnection?: InputMaybe<FormTypeFormsConnectionWhere>;
  /** @deprecated Use `formsConnection_NONE` instead. */
  formsConnection_NOT?: InputMaybe<FormTypeFormsConnectionWhere>;
  /** Return FormTypes where all of the related FormTypeFormsConnections match this filter */
  formsConnection_ALL?: InputMaybe<FormTypeFormsConnectionWhere>;
  /** Return FormTypes where none of the related FormTypeFormsConnections match this filter */
  formsConnection_NONE?: InputMaybe<FormTypeFormsConnectionWhere>;
  /** Return FormTypes where one of the related FormTypeFormsConnections match this filter */
  formsConnection_SINGLE?: InputMaybe<FormTypeFormsConnectionWhere>;
  /** Return FormTypes where some of the related FormTypeFormsConnections match this filter */
  formsConnection_SOME?: InputMaybe<FormTypeFormsConnectionWhere>;
};

export type FormUniqueWhere = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
};

export type FormUpdateInput = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
  id_INCREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  id_DECREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  labels_POP?: InputMaybe<Scalars["Int"]["input"]>;
  labels_PUSH?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name?: InputMaybe<Scalars["String"]["input"]>;
  description?: InputMaybe<Scalars["String"]["input"]>;
  canDelete?: InputMaybe<Scalars["Boolean"]["input"]>;
  canDisplay?: InputMaybe<Scalars["Boolean"]["input"]>;
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  isCanceled?: InputMaybe<Scalars["Boolean"]["input"]>;
  isActive?: InputMaybe<Scalars["Boolean"]["input"]>;
  key?: InputMaybe<Scalars["String"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  formType?: InputMaybe<FormFormTypeUpdateFieldInput>;
  formRevisions?: InputMaybe<Array<FormFormRevisionsUpdateFieldInput>>;
};

export type FormWhere = {
  id?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT?: InputMaybe<Scalars["Int"]["input"]>;
  id_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  labels?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  labels_NOT?: InputMaybe<Array<Scalars["String"]["input"]>>;
  labels_INCLUDES?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  labels_NOT_INCLUDES?: InputMaybe<Scalars["String"]["input"]>;
  name?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT?: InputMaybe<Scalars["String"]["input"]>;
  name_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  name_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  name_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  name_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  name_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  description?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  description_NOT?: InputMaybe<Scalars["String"]["input"]>;
  description_IN?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  description_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["String"]["input"]>>
  >;
  description_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  description_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  description_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  description_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  description_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  description_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  canDelete?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  canDelete_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  canDisplay?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  canDisplay_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isDeleted_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isCanceled?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isCanceled_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isActive?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isActive_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  key?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT?: InputMaybe<Scalars["String"]["input"]>;
  key_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_IN?: InputMaybe<Array<Scalars["String"]["input"]>>;
  key_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  key_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  key_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_CONTAINS?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_STARTS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  key_NOT_ENDS_WITH?: InputMaybe<Scalars["String"]["input"]>;
  createdAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  createdAt_NOT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  createdAt_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  createdAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  createdAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  updatedAt_NOT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  updatedAt_NOT_IN?: InputMaybe<
    Array<InputMaybe<Scalars["LocalDateTime"]["input"]>>
  >;
  updatedAt_LT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_LTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_GT?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  updatedAt_GTE?: InputMaybe<Scalars["LocalDateTime"]["input"]>;
  OR?: InputMaybe<Array<FormWhere>>;
  AND?: InputMaybe<Array<FormWhere>>;
  NOT?: InputMaybe<FormWhere>;
  formType?: InputMaybe<FormTypeWhere>;
  formType_NOT?: InputMaybe<FormTypeWhere>;
  formTypeAggregate?: InputMaybe<FormFormTypeAggregateInput>;
  /** @deprecated Use `formRevisions_SOME` instead. */
  formRevisions?: InputMaybe<FormRevisionWhere>;
  /** @deprecated Use `formRevisions_NONE` instead. */
  formRevisions_NOT?: InputMaybe<FormRevisionWhere>;
  /** Return Forms where all of the related FormRevisions match this filter */
  formRevisions_ALL?: InputMaybe<FormRevisionWhere>;
  /** Return Forms where none of the related FormRevisions match this filter */
  formRevisions_NONE?: InputMaybe<FormRevisionWhere>;
  /** Return Forms where one of the related FormRevisions match this filter */
  formRevisions_SINGLE?: InputMaybe<FormRevisionWhere>;
  /** Return Forms where some of the related FormRevisions match this filter */
  formRevisions_SOME?: InputMaybe<FormRevisionWhere>;
  formRevisionsAggregate?: InputMaybe<FormFormRevisionsAggregateInput>;
  formTypeConnection?: InputMaybe<FormFormTypeConnectionWhere>;
  formTypeConnection_NOT?: InputMaybe<FormFormTypeConnectionWhere>;
  /** @deprecated Use `formRevisionsConnection_SOME` instead. */
  formRevisionsConnection?: InputMaybe<FormFormRevisionsConnectionWhere>;
  /** @deprecated Use `formRevisionsConnection_NONE` instead. */
  formRevisionsConnection_NOT?: InputMaybe<FormFormRevisionsConnectionWhere>;
  /** Return Forms where all of the related FormFormRevisionsConnections match this filter */
  formRevisionsConnection_ALL?: InputMaybe<FormFormRevisionsConnectionWhere>;
  /** Return Forms where none of the related FormFormRevisionsConnections match this filter */
  formRevisionsConnection_NONE?: InputMaybe<FormFormRevisionsConnectionWhere>;
  /** Return Forms where one of the related FormFormRevisionsConnections match this filter */
  formRevisionsConnection_SINGLE?: InputMaybe<FormFormRevisionsConnectionWhere>;
  /** Return Forms where some of the related FormFormRevisionsConnections match this filter */
  formRevisionsConnection_SOME?: InputMaybe<FormFormRevisionsConnectionWhere>;
};

export type ParentOfPropertiesCreateInput = {
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  isCanceled?: InputMaybe<Scalars["Boolean"]["input"]>;
  id?: InputMaybe<Scalars["Int"]["input"]>;
};

export type ParentOfPropertiesSort = {
  isDeleted?: InputMaybe<SortDirection>;
  isCanceled?: InputMaybe<SortDirection>;
  id?: InputMaybe<SortDirection>;
};

export type ParentOfPropertiesUpdateInput = {
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  isCanceled?: InputMaybe<Scalars["Boolean"]["input"]>;
  id?: InputMaybe<Scalars["Int"]["input"]>;
  id_INCREMENT?: InputMaybe<Scalars["Int"]["input"]>;
  id_DECREMENT?: InputMaybe<Scalars["Int"]["input"]>;
};

export type ParentOfPropertiesWhere = {
  isDeleted?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isDeleted_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  isCanceled?: InputMaybe<Scalars["Boolean"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  isCanceled_NOT?: InputMaybe<Scalars["Boolean"]["input"]>;
  id?: InputMaybe<Scalars["Int"]["input"]>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT?: InputMaybe<Scalars["Int"]["input"]>;
  id_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  /** @deprecated Negation filters will be deprecated, use the NOT operator to achieve the same behavior */
  id_NOT_IN?: InputMaybe<Array<InputMaybe<Scalars["Int"]["input"]>>>;
  id_LT?: InputMaybe<Scalars["Int"]["input"]>;
  id_LTE?: InputMaybe<Scalars["Int"]["input"]>;
  id_GT?: InputMaybe<Scalars["Int"]["input"]>;
  id_GTE?: InputMaybe<Scalars["Int"]["input"]>;
  OR?: InputMaybe<Array<ParentOfPropertiesWhere>>;
  AND?: InputMaybe<Array<ParentOfPropertiesWhere>>;
  NOT?: InputMaybe<ParentOfPropertiesWhere>;
};

export interface IntAggregateInputNullable {
  max?: boolean;
  min?: boolean;
  average?: boolean;
  sum?: boolean;
}
export interface StringAggregateInputNonNullable {
  shortest?: boolean;
  longest?: boolean;
}
export interface LocalDateTimeAggregateInputNullable {
  min?: boolean;
  max?: boolean;
}
export interface FormMainAggregateSelectionInput {
  count?: boolean;
  id?: IntAggregateInputNullable;
  key?: StringAggregateInputNonNullable;
  name?: StringAggregateInputNonNullable;
  realm?: StringAggregateInputNonNullable;
  createdAt?: LocalDateTimeAggregateInputNullable;
  updatedAt?: LocalDateTimeAggregateInputNullable;
}

export declare class FormMainModel {
  public find(args?: {
    where?: FormMainWhere;

    options?: FormMainOptions;
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<FormMain[]>;
  public create(args: {
    input: FormMainCreateInput[];
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<CreateFormMainsMutationResponse>;
  public update(args: {
    where?: FormMainWhere;
    update?: FormMainUpdateInput;
    connect?: FormMainConnectInput;
    disconnect?: FormMainDisconnectInput;
    create?: FormMainCreateInput;
    connectOrCreate?: FormMainConnectOrCreateInput;
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<UpdateFormMainsMutationResponse>;
  public delete(args: {
    where?: FormMainWhere;
    delete?: FormMainDeleteInput;
    context?: any;
    rootValue?: any;
  }): Promise<{ nodesDeleted: number; relationshipsDeleted: number }>;
  public aggregate(args: {
    where?: FormMainWhere;

    aggregate: FormMainAggregateSelectionInput;
    context?: any;
    rootValue?: any;
  }): Promise<FormMainAggregateSelection>;
}

export interface IntAggregateInputNullable {
  max?: boolean;
  min?: boolean;
  average?: boolean;
  sum?: boolean;
}
export interface StringAggregateInputNonNullable {
  shortest?: boolean;
  longest?: boolean;
}
export interface LocalDateTimeAggregateInputNullable {
  min?: boolean;
  max?: boolean;
}
export interface FormTypeMainAggregateSelectionInput {
  count?: boolean;
  id?: IntAggregateInputNullable;
  key?: StringAggregateInputNonNullable;
  name?: StringAggregateInputNonNullable;
  realm?: StringAggregateInputNonNullable;
  createdAt?: LocalDateTimeAggregateInputNullable;
  updatedAt?: LocalDateTimeAggregateInputNullable;
}

export declare class FormTypeMainModel {
  public find(args?: {
    where?: FormTypeMainWhere;

    options?: FormTypeMainOptions;
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<FormTypeMain[]>;
  public create(args: {
    input: FormTypeMainCreateInput[];
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<CreateFormTypeMainsMutationResponse>;
  public update(args: {
    where?: FormTypeMainWhere;
    update?: FormTypeMainUpdateInput;
    connect?: FormTypeMainConnectInput;
    disconnect?: FormTypeMainDisconnectInput;
    create?: FormTypeMainCreateInput;
    connectOrCreate?: FormTypeMainConnectOrCreateInput;
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<UpdateFormTypeMainsMutationResponse>;
  public delete(args: {
    where?: FormTypeMainWhere;
    delete?: FormTypeMainDeleteInput;
    context?: any;
    rootValue?: any;
  }): Promise<{ nodesDeleted: number; relationshipsDeleted: number }>;
  public aggregate(args: {
    where?: FormTypeMainWhere;

    aggregate: FormTypeMainAggregateSelectionInput;
    context?: any;
    rootValue?: any;
  }): Promise<FormTypeMainAggregateSelection>;
}

export interface IntAggregateInputNullable {
  max?: boolean;
  min?: boolean;
  average?: boolean;
  sum?: boolean;
}
export interface StringAggregateInputNonNullable {
  shortest?: boolean;
  longest?: boolean;
}
export interface LocalDateTimeAggregateInputNullable {
  min?: boolean;
  max?: boolean;
}
export interface StringAggregateInputNullable {
  shortest?: boolean;
  longest?: boolean;
}
export interface FormTypeAggregateSelectionInput {
  count?: boolean;
  id?: IntAggregateInputNullable;
  key?: StringAggregateInputNonNullable;
  name?: StringAggregateInputNonNullable;
  elements?: StringAggregateInputNullable;
  createdAt?: LocalDateTimeAggregateInputNullable;
  updatedAt?: LocalDateTimeAggregateInputNullable;
}

export declare class FormTypeModel {
  public find(args?: {
    where?: FormTypeWhere;

    options?: FormTypeOptions;
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<FormType[]>;
  public create(args: {
    input: FormTypeCreateInput[];
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<CreateFormTypesMutationResponse>;
  public update(args: {
    where?: FormTypeWhere;
    update?: FormTypeUpdateInput;
    connect?: FormTypeConnectInput;
    disconnect?: FormTypeDisconnectInput;
    create?: FormTypeCreateInput;
    connectOrCreate?: FormTypeConnectOrCreateInput;
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<UpdateFormTypesMutationResponse>;
  public delete(args: {
    where?: FormTypeWhere;
    delete?: FormTypeDeleteInput;
    context?: any;
    rootValue?: any;
  }): Promise<{ nodesDeleted: number; relationshipsDeleted: number }>;
  public aggregate(args: {
    where?: FormTypeWhere;

    aggregate: FormTypeAggregateSelectionInput;
    context?: any;
    rootValue?: any;
  }): Promise<FormTypeAggregateSelection>;
}

export interface IntAggregateInputNullable {
  max?: boolean;
  min?: boolean;
  average?: boolean;
  sum?: boolean;
}
export interface StringAggregateInputNonNullable {
  shortest?: boolean;
  longest?: boolean;
}
export interface LocalDateTimeAggregateInputNullable {
  min?: boolean;
  max?: boolean;
}
export interface StringAggregateInputNullable {
  shortest?: boolean;
  longest?: boolean;
}
export interface FormAggregateSelectionInput {
  count?: boolean;
  id?: IntAggregateInputNullable;
  name?: StringAggregateInputNonNullable;
  description?: StringAggregateInputNullable;
  key?: StringAggregateInputNonNullable;
  createdAt?: LocalDateTimeAggregateInputNullable;
  updatedAt?: LocalDateTimeAggregateInputNullable;
}

export declare class FormModel {
  public find(args?: {
    where?: FormWhere;

    options?: FormOptions;
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<Form[]>;
  public create(args: {
    input: FormCreateInput[];
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<CreateFormsMutationResponse>;
  public update(args: {
    where?: FormWhere;
    update?: FormUpdateInput;
    connect?: FormConnectInput;
    disconnect?: FormDisconnectInput;
    create?: FormCreateInput;
    connectOrCreate?: FormConnectOrCreateInput;
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<UpdateFormsMutationResponse>;
  public delete(args: {
    where?: FormWhere;
    delete?: FormDeleteInput;
    context?: any;
    rootValue?: any;
  }): Promise<{ nodesDeleted: number; relationshipsDeleted: number }>;
  public aggregate(args: {
    where?: FormWhere;

    aggregate: FormAggregateSelectionInput;
    context?: any;
    rootValue?: any;
  }): Promise<FormAggregateSelection>;
}

export interface IntAggregateInputNullable {
  max?: boolean;
  min?: boolean;
  average?: boolean;
  sum?: boolean;
}
export interface StringAggregateInputNonNullable {
  shortest?: boolean;
  longest?: boolean;
}
export interface LocalDateTimeAggregateInputNullable {
  min?: boolean;
  max?: boolean;
}
export interface StringAggregateInputNullable {
  shortest?: boolean;
  longest?: boolean;
}
export interface IntAggregateInputNonNullable {
  max?: boolean;
  min?: boolean;
  average?: boolean;
  sum?: boolean;
}
export interface FormRevisionAggregateSelectionInput {
  count?: boolean;
  id?: IntAggregateInputNullable;
  name?: StringAggregateInputNonNullable;
  description?: StringAggregateInputNullable;
  key?: StringAggregateInputNonNullable;
  formJson?: StringAggregateInputNonNullable;
  revisionNumber?: IntAggregateInputNonNullable;
  createdAt?: LocalDateTimeAggregateInputNullable;
  updatedAt?: LocalDateTimeAggregateInputNullable;
}

export declare class FormRevisionModel {
  public find(args?: {
    where?: FormRevisionWhere;

    options?: FormRevisionOptions;
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<FormRevision[]>;
  public create(args: {
    input: FormRevisionCreateInput[];
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<CreateFormRevisionsMutationResponse>;
  public update(args: {
    where?: FormRevisionWhere;
    update?: FormRevisionUpdateInput;
    connect?: FormRevisionConnectInput;
    disconnect?: FormRevisionDisconnectInput;
    create?: FormRevisionCreateInput;
    connectOrCreate?: FormRevisionConnectOrCreateInput;
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<UpdateFormRevisionsMutationResponse>;
  public delete(args: {
    where?: FormRevisionWhere;
    delete?: FormRevisionDeleteInput;
    context?: any;
    rootValue?: any;
  }): Promise<{ nodesDeleted: number; relationshipsDeleted: number }>;
  public aggregate(args: {
    where?: FormRevisionWhere;

    aggregate: FormRevisionAggregateSelectionInput;
    context?: any;
    rootValue?: any;
  }): Promise<FormRevisionAggregateSelection>;
}

export interface IntAggregateInputNullable {
  max?: boolean;
  min?: boolean;
  average?: boolean;
  sum?: boolean;
}
export interface StringAggregateInputNonNullable {
  shortest?: boolean;
  longest?: boolean;
}
export interface LocalDateTimeAggregateInputNullable {
  min?: boolean;
  max?: boolean;
}
export interface StringAggregateInputNullable {
  shortest?: boolean;
  longest?: boolean;
}
export interface IntAggregateInputNonNullable {
  max?: boolean;
  min?: boolean;
  average?: boolean;
  sum?: boolean;
}
export interface FormResponseMainAggregateSelectionInput {
  count?: boolean;
  id?: IntAggregateInputNullable;
  key?: StringAggregateInputNonNullable;
  name?: StringAggregateInputNonNullable;
  realm?: StringAggregateInputNonNullable;
  createdAt?: LocalDateTimeAggregateInputNullable;
  updatedAt?: LocalDateTimeAggregateInputNullable;
}

export declare class FormResponseMainModel {
  public find(args?: {
    where?: FormResponseMainWhere;

    options?: FormResponseMainOptions;
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<FormResponseMain[]>;
  public create(args: {
    input: FormResponseMainCreateInput[];
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<CreateFormResponseMainsMutationResponse>;
  public update(args: {
    where?: FormResponseMainWhere;
    update?: FormResponseMainUpdateInput;
    connect?: FormResponseMainConnectInput;
    disconnect?: FormResponseMainDisconnectInput;
    create?: FormResponseMainCreateInput;
    connectOrCreate?: FormResponseMainConnectOrCreateInput;
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<UpdateFormResponseMainsMutationResponse>;
  public delete(args: {
    where?: FormResponseMainWhere;
    delete?: FormResponseMainDeleteInput;
    context?: any;
    rootValue?: any;
  }): Promise<{ nodesDeleted: number; relationshipsDeleted: number }>;
  public aggregate(args: {
    where?: FormResponseMainWhere;

    aggregate: FormResponseMainAggregateSelectionInput;
    context?: any;
    rootValue?: any;
  }): Promise<FormResponseMainAggregateSelection>;
}

export interface IntAggregateInputNullable {
  max?: boolean;
  min?: boolean;
  average?: boolean;
  sum?: boolean;
}
export interface StringAggregateInputNonNullable {
  shortest?: boolean;
  longest?: boolean;
}
export interface LocalDateTimeAggregateInputNullable {
  min?: boolean;
  max?: boolean;
}
export interface StringAggregateInputNullable {
  shortest?: boolean;
  longest?: boolean;
}
export interface IntAggregateInputNonNullable {
  max?: boolean;
  min?: boolean;
  average?: boolean;
  sum?: boolean;
}
export interface FormResponseAggregateSelectionInput {
  count?: boolean;
  id?: IntAggregateInputNullable;
  key?: StringAggregateInputNonNullable;
  responseJson?: StringAggregateInputNonNullable;
  createdAt?: LocalDateTimeAggregateInputNullable;
  updatedAt?: LocalDateTimeAggregateInputNullable;
}

export declare class FormResponseModel {
  public find(args?: {
    where?: FormResponseWhere;

    options?: FormResponseOptions;
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<FormResponse[]>;
  public create(args: {
    input: FormResponseCreateInput[];
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<CreateFormResponsesMutationResponse>;
  public update(args: {
    where?: FormResponseWhere;
    update?: FormResponseUpdateInput;
    connect?: FormResponseConnectInput;
    disconnect?: FormResponseDisconnectInput;
    create?: FormResponseCreateInput;
    connectOrCreate?: FormResponseConnectOrCreateInput;
    selectionSet?: string | DocumentNode | SelectionSetNode;
    args?: any;
    context?: any;
    rootValue?: any;
  }): Promise<UpdateFormResponsesMutationResponse>;
  public delete(args: {
    where?: FormResponseWhere;
    delete?: FormResponseDeleteInput;
    context?: any;
    rootValue?: any;
  }): Promise<{ nodesDeleted: number; relationshipsDeleted: number }>;
  public aggregate(args: {
    where?: FormResponseWhere;

    aggregate: FormResponseAggregateSelectionInput;
    context?: any;
    rootValue?: any;
  }): Promise<FormResponseAggregateSelection>;
}

export interface ModelMap {
  FormMain: FormMainModel;
  FormTypeMain: FormTypeMainModel;
  FormType: FormTypeModel;
  Form: FormModel;
  FormRevision: FormRevisionModel;
  FormResponseMain: FormResponseMainModel;
  FormResponse: FormResponseModel;
}

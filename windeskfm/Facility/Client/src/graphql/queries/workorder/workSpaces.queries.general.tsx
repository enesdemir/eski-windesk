import gql from "graphql-tag";

export const GET_WORKSPACES = gql`
  query AllWorkSpaces($where: WorkSpaceMainWhere, $parentOfWorkSpacesWhere2: WorkSpaceWhere)
  @api(name: generalWorkspace) {
    workSpaceMains(where: $where) {
      id
      name
      parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
        id
        name
        labels
      }
    }
  }
  query WorkSpaceById($where: WorkSpaceWhere) @api(name: generalWorkspace) {
    workSpaces(where: $where) {
      name
      id
      isDeleted
      labels
      key
    }
  }

  query WorkSpacesByUserId(
    $workSpacesWhere2: WorkSpaceWhere
    $options: WorkSpaceOptions
    $where: WorkSpaceWhere
    $workSpacesConnectionWhere2: WorkSpaceWhere
    $workflowsConnectionWhere2: WorkSpaceWorkflowsConnectionWhere
    $parentOfWorkFlowsConnectionWhere2: WorkSpaceWorkFlowMainParentOfWorkFlowsConnectionWhere
  ) @api(name: generalWorkspace) {
    workSpaces(where: $workSpacesWhere2, options: $options) {
      name
      id
      key
      isDeleted
      category
      tag
      timezone
      workflowsConnection(where: $workflowsConnectionWhere2) {
        edges {
          node {
            id
            name
            parentOfWorkFlowsConnection(where: $parentOfWorkFlowsConnectionWhere2) {
              edges {
                node {
                  id
                  name
                }
              }
            }
          }
        }
      }
    }
    workSpacesAggregate(where: $where) {
      count
    }
    workSpacesConnection(where: $workSpacesConnectionWhere2) {
      totalCount
    }
  }

  query WorkSpacesDocuments(
    $where: WorkSpaceWhere
    $documentsWhere2: DocumentWhere
    $options: DocumentOptions
    $documentsAggregateWhere2: DocumentWhere
  ) @api(name: generalWorkspace) {
    workSpaces(where: $where) {
      documents(where: $documentsWhere2, options: $options) {
        name
        url
        createdAt
        canDisplay
        canDelete
        id
        description
        isActive
        isCanceled
        key
        isDeleted
        owner
        tag
        updatedAt
      }
      name
      id
      documentsAggregate(where: $documentsAggregateWhere2) {
        count
      }
    }
  }
`;

export const GET_FOLDER_DOCUMENTS = gql`
  query FolderDocuments(
    $where: FolderWhere
    $documentsConnectionWhere2: FolderDocumentsConnectionWhere
    $documentsWhere2: DocumentWhere
    $options: DocumentOptions
  ) @api(name: generalWorkspace) {
    folders(where: $where) {
      id
      name
      documents(where: $documentsWhere2, options: $options) {
        name
        url
        createdAt
        canDisplay
        canDelete
        id
        description
        isActive
        isCanceled
        key
        isDeleted
        owner
        tag
        updatedAt
      }
      documentsConnection(where: $documentsConnectionWhere2) {
        totalCount
      }
    }
  }
`;

export const GET_PROJECT_DOCUMENTS = gql`
  query ProjectDocuments(
    $where: ProjectWhere
    $documentsWhere2: DocumentWhere
    $options: DocumentOptions
    $documentsConnectionWhere2: ProjectDocumentsConnectionWhere
  ) @api(name: generalWorkspace) {
    projects(where: $where) {
      id
      name
      documents(where: $documentsWhere2, options: $options) {
        name
        url
        createdAt
        canDisplay
        canDelete
        id
        description
        isActive
        isCanceled
        key
        isDeleted
        owner
        tag
        updatedAt
      }
      documentsConnection(where: $documentsConnectionWhere2) {
        totalCount
      }
    }
  }
`;
export const GET_BUILDINGS_BY_WORKSPACE = gql`
  query WorkSpacesNew(
    $where: WorkSpaceWhere
    $options: WorkSpaceOptions
    $facilityStructureWhere2: FacilityStructureWhere
  ) @api(name: generalWorkspace) {
    workSpaces(where: $where, options: $options) {
      id
      key
      name
      workSpaceEnvironments {
        id
        FacilityStructure(where: $facilityStructureWhere2) {
          name
          key
          type
        }
      }
    }
  }
`;

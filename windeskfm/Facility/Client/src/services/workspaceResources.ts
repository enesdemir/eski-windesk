import env from "@env";
import axios from "axios";
import qs from "qs";

// import { string } from "yup";

const url = env.VITE_API_WORKSPACE + "resources";

interface PaginationParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string[] | undefined | null;
}
interface SearchParams {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderByColumn?: string | undefined | null;
  searchColumn?: string;
  searchString?: string;
}

interface GetWorkspaceTypesInterface {
  resourceOwnerId: string; // Folder/ Project/ WorkSpace Id (depends on where we call the service)
  assetType: "Type";
  resourcesOwner: string; // Folder/ Project/ WorkSpace (depends on where we call the service)
}

interface AddWorkspaceTypesInterface {
  resourceOwnerId: string;
  assetType: "Type";
  resourcesOwner: string;
  resourcesObjectArr: {
    id: string;
  }[];
}

interface GetWorkspaceStructuresInterface {
  resourceOwnerId: string;
  structureType: "FacilityStructure";
  // resourcesOwner: "WorkSpace";
  resourcesOwner: string;
}

interface AddWorkspaceSystemsInterface {
  resourceOwnerId: string;
  assetType: "System";
  resourcesOwner: string;
  resourcesObjectArr: {
    id: string;
  }[];
}

// interface SearchWorkspaceSystemsInterface {
//     resourceOwnerId: string;
//     assetType: "System";
//     resourcesOwner: "WorkSpace";
// }

interface RemoveWorkspaceSystemsInterface {
  resourceOwnerId: string;
  assetType: "System";
  resourcesOwner: string;
  resourcesObjectArr: {
    resourceId: string;
    realNodeId: string;
  }[];
}

interface RemoveWorkspaceTypesInterface {
  resourceOwnerId: string;
  assetType: "Type";
  resourcesOwner: string;
  resourcesObjectArr: {
    resourceId: string;
    realNodeId: string;
  }[];
}

interface RemoveWorkspaceStructuresInterface {
  resourceOwnerId: string;
  structureType: "FacilityStructure";
  resourcesOwner: "WorkSpace";
  resourcesObjectArr: {
    resourceId: string;
    resourceLabel: string;
    realNodeId: string;
  }[];
}

interface AddWorkspaceStructureInterface {
  resourceOwnerId: string;
  structureType: "FacilityStructure";
  // resourcesOwner: "WorkSpace";
  resourcesOwner?: string;
  resourcesObjectArr: {
    id: string;
    label: string;
  }[];
}

interface GetWorkspaceSystemsInterface {
  resourceOwnerId: string;
  assetType: "System";
  resourcesOwner: string;
}

const getWorkspaceTypes = async (resourcesOwner: string, query: PaginationParams, workspaceId: string) => {
  let types: GetWorkspaceTypesInterface = {
    resourceOwnerId: workspaceId,
    assetType: "Type",
    resourcesOwner: resourcesOwner,
  };
  return axios.post(url + "/getAsset", types, {
    params: {
      page: query.page,
      limit: query.limit,
      orderBy: query.orderBy,
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const addWorkspaceType = async (resourcesOwner: string, workspaceId: string, typesIdArr: [{ id: string }]) => {
  let type: AddWorkspaceTypesInterface = {
    assetType: "Type",
    resourceOwnerId: workspaceId,
    resourcesOwner: resourcesOwner,
    resourcesObjectArr: typesIdArr,
  };
  return axios.post(url + "/asset", type);
};

const addWorkspaceSystem = async (resourcesOwner: string, workspaceId: string, systemsIdArr: [{ id: string }]) => {
  let systems: AddWorkspaceSystemsInterface = {
    assetType: "System",
    resourceOwnerId: workspaceId,
    resourcesOwner: resourcesOwner,
    resourcesObjectArr: systemsIdArr,
  };
  return axios.post(url + "/asset", systems);
};

// const addWorkspaceStructure = async (workspaceId: string, structureId:string, structureLabel:string) => {
//     let structure: AddWorkspaceStructureInterface = {
//         structureType: "FacilityStructure",
//         resourceOwnerId: workspaceId,
//         resourcesOwner: "WorkSpace",
//         resourcesObjectArr: [
//             {
//                 id: structureId,
//                 label: structureLabel
//             }
//         ]
//     }
//     return axios.post(url + "/structure", structure);
// }

const addWorkspaceStructure = async (
  workspaceId: string,
  structures: [{ id: string; label: string }],
  resourcesOwner?: string,
) => {
  let structure: AddWorkspaceStructureInterface = {
    structureType: "FacilityStructure",
    resourceOwnerId: workspaceId,
    resourcesOwner: resourcesOwner || "WorkSpace",
    resourcesObjectArr: structures,
  };
  return axios.post(url + "/structure", structure);
};

const getWorkspaceSystems = async (resourcesOwner: string, query: PaginationParams, workspaceId: string) => {
  let types: GetWorkspaceSystemsInterface = {
    resourceOwnerId: workspaceId,
    assetType: "System",
    resourcesOwner: resourcesOwner || "WorkSpace",
  };
  return axios.post(url + "/getAsset", types, {
    params: {
      page: query.page,
      limit: query.limit,
      orderBy: query.orderBy,
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const getWorkspaceStructures = async (query: PaginationParams, resourceOwnerId: string, resourcesOwner?: string) => {
  let structures: GetWorkspaceStructuresInterface = {
    resourceOwnerId: resourceOwnerId,
    structureType: "FacilityStructure",
    // resourcesOwner: "WorkSpace"
    resourcesOwner: resourcesOwner || "WorkSpace",
  };
  return axios.post(url + "/getStructure", structures, {
    params: {
      page: query.page,
      limit: query.limit,
      orderBy: query.orderBy,
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const removeWorkspaceSystems = async (
  resourcesOwner: string,
  workspaceId: string,
  systemsIdArr: [{ resourceId: string; realNodeId: string }],
) => {
  let system: RemoveWorkspaceSystemsInterface = {
    assetType: "System",
    resourceOwnerId: workspaceId,
    resourcesOwner: resourcesOwner,
    resourcesObjectArr: systemsIdArr,
  };
  return axios.post(url + "/deleteAssetResource", system);
};

const removeWorkspaceTypes = async (
  resourcesOwner: string,
  workspaceId: string,
  systemsIdArr: [{ resourceId: string; realNodeId: string }],
) => {
  let system: RemoveWorkspaceTypesInterface = {
    assetType: "Type",
    resourceOwnerId: workspaceId,
    resourcesOwner: resourcesOwner,
    resourcesObjectArr: systemsIdArr,
  };
  console.log("system", system);
  return axios.post(url + "/deleteAssetResource", system);
};

const removeWorkspaceStructures = async (
  workspaceId: string,
  structuresIdArr: [{ resourceId: string; resourceLabel: string; realNodeId: string }],
) => {
  let structure: RemoveWorkspaceStructuresInterface = {
    structureType: "FacilityStructure",
    resourceOwnerId: workspaceId,
    resourcesOwner: "WorkSpace",
    resourcesObjectArr: structuresIdArr,
  };
  return axios.post(url + "/deleteStructureResource", structure);
};
const findSystems = async (query: SearchParams, workspaceId: string) => {
  let systemObj = {
    assetType: "System",
    resourceOwnerId: workspaceId,
    resourcesOwner: "WorkSpace",
  };
  return axios.post(url + "/searchAssetResource", systemObj, {
    params: {
      page: query.page,
      limit: query.limit,
      orderBy: query.orderBy,
      searchString: query.searchString,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const findTypes = async (query: SearchParams, workspaceId: string) => {
  let typeObj = {
    assetType: "Type",
    resourceOwnerId: workspaceId,
    resourcesOwner: "WorkSpace",
  };
  return axios.post(url + "/searchAssetResource", typeObj, {
    params: {
      page: query.page,
      limit: query.limit,
      orderBy: query.orderBy,
      searchString: query.searchString,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const findStructures = async (query: SearchParams, workspaceId: string) => {
  let structureObj = {
    structureType: "FacilityStructure",
    resourceOwnerId: workspaceId,
    resourcesOwner: "WorkSpace",
  };

  try {
    const response = await axios.post(url + "/searchStructureResource", structureObj, {
      params: {
        page: query.page,
        limit: query.limit,
        orderBy: query.orderBy,
        searchString: query.searchString,
      },
      paramsSerializer: (params) => {
        return qs.stringify(params);
      },
    });

    // Check if the response contains the expected data structure
    if (response.data && response.data.nodeResources) {
      return response.data.nodeResources;
    } else {
      // If the response format is unexpected, handle it appropriately
      throw new Error("Invalid response format");
    }
  } catch (err) {
    // Handle any errors from the request or response
    throw err;
  }
};

const getSystemSearchCounts = async (query: SearchParams) => {
  return axios.get(url + "/search/totalCount", {
    params: {
      searchString: query.searchString,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const getParentsStructures = async (query: SearchParams, resourceOwnerId: string, resourcesOwner: String) => {
  let structureObj = {
    structureType: "FacilityStructure",
    resourceOwnerId: resourceOwnerId,
    resourcesOwner: resourcesOwner || "WorkSpace",
  };

  return axios.post(url + "/getParentResourceStructure", structureObj, {
    params: {
      page: query.page,
      limit: query.limit,
      orderBy: query.orderBy,
      orderByColumn: query.orderByColumn,
    },
    paramsSerializer: (params) => {
      return qs.stringify(params);
    },
  });
};

const service = {
  getWorkspaceTypes,
  getWorkspaceSystems,
  addWorkspaceType,
  addWorkspaceSystem,
  getWorkspaceStructures,
  addWorkspaceStructure,
  removeWorkspaceSystems,
  removeWorkspaceStructures,
  removeWorkspaceTypes,
  findSystems,
  getSystemSearchCounts,
  findTypes,
  findStructures,
  getParentsStructures,
};

export default service;

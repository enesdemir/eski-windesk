const axios = require("axios");
const qs = require("qs");

const target_url = "https://keycloak.sam-healthcare.com"

const getToken = async () => {
  let data = qs.stringify({
    password: "admin",
    client_id: "admin-cli",
    username: "admin",
    grant_type: "password",
  });
  let config = {
    method: "post",
    maxBodyLength: Infinity,
    url: target_url+"/auth/realms/master/protocol/openid-connect/token",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    data: data,
  };
  const admin = await axios.request(config);
  return admin.data.access_token;
};

const createRoles = async (rolesToCreate, targetClientId) => {
  let token = await getToken();

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const url =
    target_url+"/auth/admin/realms/SIGNUMDEMO/clients/";
  const realms = await axios.get(url, { headers });
  const clients = realms.data;

  const targetClient = clients.find(
    (client) => client.clientId === targetClientId
  );

  if (!targetClient) {
    console.error("Target client not found:", targetClientId);
    return;
  }

  const url2 = `${target_url}/auth/admin/realms/SIGNUMDEMO/clients/${targetClient.id}/roles`;

  for (let role of rolesToCreate) {
    try {
      const roleData = {
        name: role.name,
        description: role.description || "",
        composite: role.composite || false,
        clientRole: true,
        containerId: targetClient.id,
      };

      const response = await axios.post(url2, roleData, { headers });

      if (response.status === 201) {
        console.log("Role created successfully:", role.name);
      }
    } catch (error) {
      console.error("Error creating role:", role.name, error.message);
    }
  }
};

const handler = async () => {
  const rolesToCreate = [
    
    // { name: "Create Workorder", description: "real", composite: false },
    // { name: "Update Workorder", description: "real", composite: false },
    // { name: "Read Workorder", description: "real", composite: false },

    { name: "Create Issue", description: "real", composite: false },
    { name: "Update Issue", description: "real", composite: false },
    { name: "Read Issue", description: "real", composite: false },


    // { name: "Create Asset Component", description: "real", composite: false },
    // { name: "Update Asset Component", description: "real", composite: false },
    // { name: "Read Asset Component", description: "real", composite: false },
    // { name: "Delete Asset Component", description: "real", composite: false },


    // { name: "Create Asset Definitions", description: "real", composite: false },
    // { name: "Update Asset Definitions", description: "real", composite: false },
    // { name: "Read Asset Definitions", description: "real", composite: false },
    // { name: "Delete Asset Definitons", description: "real", composite: false },

    // { name: "Create Material", description: "real", composite: false },
    // { name: "Update Material", description: "real", composite: false },
    // { name: "Read Material", description: "real", composite: false },
    // { name: "Delete Material", description: "real", composite: false },

    // { name: "Create Resourse", description: "real", composite: false },
    // { name: "Update Resourse", description: "real", composite: false },
    // { name: "Read Resourse", description: "real", composite: false },
    // { name: "Delete Resourse", description: "real", composite: false },

    // { name: "Create Warehouse", description: "real", composite: false },
    // { name: "Update Warehouse", description: "real", composite: false },
    // { name: "Read Warehouse", description: "real", composite: false },
    // { name: "Delete Warehouse", description: "real", composite: false },

    // { name: "Create Maintenance", description: "real", composite: false },
    // { name: "Update Maintenance", description: "real", composite: false },
    // { name: "Read Maintenance", description: "real", composite: false },
    // { name: "Delete Maintenance", description: "real", composite: false },

    // { name: "Create  M Checklist", description: "real", composite: false },
    // { name: "Update  M Checklist", description: "real", composite: false },
    // { name: "Read  M Checklist", description: "real", composite: false },
    // { name: "Delete  M Checklist", description: "real", composite: false },

    // { name: "Create Support Services", description: "real", composite: false },
    // { name: "Update Support Services", description: "real", composite: false },
    // { name: "Read Support Services", description: "real", composite: false },
    // { name: "Delete Support Services", description: "real", composite: false },

    // { name: "Create S Checklist", description: "real", composite: false },
    // { name: "Update S Checklist", description: "real", composite: false },
    // { name: "Read S Checklist", description: "real", composite: false },
    // { name: "Delete S Checklist", description: "real", composite: false },


    // { name: "Create SLA", description: "real", composite: false },
    // { name: "Update SLA", description: "real", composite: false },
    // { name: "Read SLA", description: "real", composite: false },
    // { name: "Delete SLA", description: "real" },

    // { name: "Create SLA Calendar", description: "real", composite: false },
    // { name: "Update SLA Calendar", description: "real", composite: false },
    // { name: "Read SLA Calendar", description: "real", composite: false },
    // { name: "Delete SLA Calendar", description: "real", composite: false },

    // { name: "Create Archirecture", description: "real", composite: false },
    // { name: "Update Archirecture", description: "real", composite: false },
    // { name: "Read Archirecture", description: "real", composite: false },
    // { name: "Delete Archirecture", description: "real", composite: false },

    // { name: "Create Contact List", description: "real", composite: false },
    // { name: "Update Contact List", description: "real", composite: false },
    // { name: "Read Contact List", description: "real", composite: false },
    // { name: "Delete Contact List", description: "real", composite: false },

    // { name: "Create User", description: "real", composite: false },
    // { name: "Update User", description: "real", composite: false },
    // { name: "Read User", description: "real", composite: false },
    // { name: "Delete User", description: "real", composite: false },

    // { name: "Create Workspace", description: "real", composite: false },
    // { name: "Update Workspace", description: "real", composite: false },
    // { name: "Read Workspace", description: "real", composite: false },
    // { name: "Delete Workspace", description: "real", composite: false },

    // { name: "Create Facility Definitions", description: "real", composite: false },
    // { name: "Update Facility Definitions", description: "real", composite: false },
    // { name: "Read Facility Definitions", description: "real", composite: false },
    // { name: "Delete Facility Definitons", description: "real", composite: false },

    // Add more roles as needed
  ];

  const targetClientId = "ifm_facility_client"; // Tek bir client ID burada belirtilir

  await createRoles(rolesToCreate, targetClientId);
};

handler();

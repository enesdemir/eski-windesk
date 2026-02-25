import { HttpException, Logger } from "@nestjs/common";
const axios = require('axios');

async function bootstrap() {
  const command = process.argv[2];
  let  data;
try {
  data=  await axios.post('http://localhost:3012/user/login',{username:"user1",password:"user1"}).then(response=>response.data).catch(error=>console.log(error));

  switch (command) {
    case 'create-infra':
   
    let facility= await axios.post('http://localhost:3010/infra',{},{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
    Logger.log("Facility infra was created successfully")
    let user= await axios.post('http://localhost:3012/infra',{},{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
    Logger.log("User infra was created successfully")
    let workorder= await axios.post('http://localhost:3015/infra',{},{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
    Logger.log("Workorder infra was created successfully")
    let asset= await axios.post('http://localhost:3014/infra',{},{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
    Logger.log("Asset infra was created successfully")

    let facilityOrganization= await axios.post('http://localhost:3010/organization',{realm:"IFM"},{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
    
    Logger.log("Facility organization was created successfully")
    
      let workorderOrganization= await axios.post('http://localhost:3015/organization',{},{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
      let workorderFault= await axios.post('http://localhost:3015/organization/fault',{},{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
      let workorderFaultWorkflow= await axios.post('http://localhost:3015/organization/fault/workflow',{},{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
      let workorderIssue= await axios.post('http://localhost:3015/organization/issue/issue/issue',{},{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
      let workorderIssueWorkflow= await axios.post('http://localhost:3015/organization/issue/issue/issue/workflow',{},{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
      let workorderMaterial= await axios.post('http://localhost:3015/organization/material/material/material/material',{},{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
      let workorderMaterialWorflow= await axios.post('http://localhost:3015/organization/material/material/material/material/workflow',{},{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
      let workorderMaintanence= await axios.post('http://localhost:3015/organization/maintenance/maintenance/maintenance/maintenance/maintenance',{},{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
      let workorderMaintanenceWorkflow= await axios.post('http://localhost:3015/organization/maintenance/maintenance/maintenance/maintenance/maintenance/workflow',{},{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
   
    Logger.log("Everything was created successfully");

      let contactObject ={
        name: "deneme@deneme.com",
        email: "deneme@deneme.com",
        company: "deneme",
        phone: "00000000000",
        formTypeId: "",
        department: "",
        organizationCode: "",
        givenName: "",
        familyName: "",
        street: "",
        postalBox: "",
        town: "",
        stateRegion: "",
        postalCode: "",
        country: "",
        tag: [
        ],
        description: "",
        createdById: "",
        classificationId: "34-31-11-00-00-00",
      }

      // facility
     let contact= await axios.post('http://localhost:3010/contact/contactExample',contactObject,{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
     
     Logger.log("Contact was created successfully")


     let buildingData={

      name: "Facility",
      category: "11-11-14-14",
      areaMeasurement: null,
      address: "",
      images: [
      ],
      status: "FacilityStatus3",
      owner: "",
      operator: "",
      contractor: "",
      handoverDate: null,
      operationStartDate: null,
      warrantyExpireDate: null,
      documents: [
      ],
      tag: [
      ],
      description: "",
      projectName: "",
      nodeType: "Building",
      phase: "",
      projectDescription: "",
      siteDescription: "",
      siteName: "IFM",
      // siteName: "SIGNUM DEMO",
    }
      let floorData={
        name: "Floor-1",
        tag: [
        ],
        description: "",
        nodeType: "Floor",
        elevation: "",
        height: "",
        category: "FacilityFloorType2",
      }

      let spaceData={
        code: "123123123123",
        name: "Space-1",
        architecturalName: "",
        category: "13-51-11-21-00",
        usage: "70-02-05",
        tag: [
        ],
        images: [
        ],
        status: "FacilityStatus1",
        nodeType: "Space",
        architecturalCode: "123123123123",
        description: "",
        usableHeight: null,
        grossArea: null,
        netArea: null,
        roomTag: [
        ],
      }
      let mainStructure = await axios.get("http://localhost:3010/structure/main/structure",{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
     

      let building = await axios.post(`http://localhost:3010/structure/buildingExample/${mainStructure?.properties?.key}`,buildingData,{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
     
      Logger.log("Building was created successfully");

      let floor = await axios.post(`http://localhost:3010/structure/buildingExample/${building?.properties?.key}`,floorData,{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
     
      Logger.log("Floor was created successfully");
     
      let space = await axios.post(`http://localhost:3010/structure/buildingExample/${floor?.properties?.key}`,spaceData,{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
      
      Logger.log("Space was created successfully");

    // Asset

    let typeData={
      externalNode: false,
      trId: "tr_06ff33cd-3e0b-4c38-9f7f-b32aae3cf392",
      name: "sensor",
      tag: [
      ],
      description: "",
      category: "23-80-70-11-11-00-00-00",
      typeCategory: "10-01-01-03-07",
      assetType: "AssetType1",
      manufacturer: contact?.id.toString(),
      brandModel: "120-043-001",
      modelNo: "123123123",
      warrantyGuarantorParts: contact?.id.toString(),
      warrantyDurationParts: 1,
      warrantyGuarantorLabor: contact?.id.toString(),
      warrantyDurationLabor: 1,
      warrantyDurationUnit: "DurationUnit6",
      measurementUnit: "MIS",
      replacementCost: 0,
      expectedLife: 0,
      durationUnit: "DurationUnit1",
      warranty: "",
      nominalLength: 1,
      nominalWidth: 1,
      nominalHeight: 2,
      modelReference: "123123123123",
      shape: "",
      size: "",
      color: "",
      finish: "",
      material: "",
      constituents: "",
      features: "",
      accessibilityPerformance: "",
      codePerformance: "",
      sustainabilityPerformance: "",
      createdBy: contact?.id.toString()
    }

    let typeForComponent={superSet: "Component",...typeData}
    let typeForSpare={superSet: "Spare",...typeData}

   

      let typeComponent = await axios.post(`http://localhost:3014/types/typeExample`,typeForComponent,{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
      let typeSpare = await axios.post(`http://localhost:3014/types/typeExample`,typeForSpare,{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
     
      Logger.log("Type was created successfully");

      let componentData={
        installationDate: "",
        warrantyStartDate: "",
        trId: "tr_0d89824a-d3ac-4cc4-9ab1-6c5fc4b1290a",
        externalNode: false,
        name: "component",
        type: typeComponent?.id.toString(),
        structureType: "Structure",
        structure: {
          id: space?.id.toString(),
          label: [
            "Space",
          ],
        },
        tag: [
        ],
        description: "component",
        createdBy: contact?.id.toString(),
        serialNo: "",
        tagNumber: "",
        assetIdentifier: "",
        warrantyGuarantorParts: contact?.id.toString(),
        warrantyDurationParts: 1,
        warrantyGuarantorLabor: contact?.id.toString(),
        warrantyDurationLabor: 1,
        warrantyDurationUnit: "DurationUnit6",
        images: [
        ],
        documents: [
        ],
        parentId: typeComponent?.id.toString(),
      }

       await axios.post(`http://localhost:3014/component/componentExample`,componentData,{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
     
       Logger.log("Component was created successfully");


     let spareData={
      description: "",
      tag: [
        "",
      ],
      name: "spare",
      count: 5,
      category: "SpareType5",
      supplier: contact?.id.toString(),
      setNumber: "",
      partNumber: "",
      tagNumber: "",
      documents: "",
      images: "",
      externalNode: true,
      parentId: typeSpare?.id.toString(),
      structure: {
        id: space?.id.toString(),
        label: [
          "Space",
        ],
      },
    }

      await axios.post(`http://localhost:3014/spare/spareExample`,spareData,{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
      
      Logger.log("Spare was created successfully");

    let resourceData={
      externalNode: false,
      measurementUnit: "ST",
      trId: "tr_59347b33-e48a-4ca2-b7b7-f62a537560d2",
      name: "resource",
      tag: [
      ],
      category: "ResourceType2",
      description: "",
      count: 1,
      documents: [
      ],
      images: [
      ],
      structureType: "Structure",
      structure: {
        id: space?.id.toString(),
        label: [
          "Space",
        ],
      },
    }

      await axios.post(`http://localhost:3014/resources/resourceExample`,resourceData,{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});
      
      Logger.log("Resource was created successfully");

      await axios.post(`http://localhost:3015/dmn/createGenericDmn`,resourceData,{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>{throw new HttpException(error,500)});

      Logger.log("DMN was created successfully");

     break;
    default:
      console.log('Command not found');
      process.exit(1);
  }
  process.exit(0);
} catch (error) {
  console.log(error);
 // await axios.post('http://localhost:3010/infra/deleteAllNodes',{},{headers: {"Authorization" : `Bearer ${data.access_token}`}}).then(response=>response.data).catch(error=>console.log(error));


}
 

 
}

bootstrap();
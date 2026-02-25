import { Neo4jLabelEnum } from '../const/neo4j.label.enum';
import { createKafkaTopicArray, updateKafkaTopicArray, virtualProps } from '../const/virtual.node.properties';


export async function avaiableUpdateVirtualPropsGetter(dto) {
  const existVİrtualNodePropsInDtoArray = Object.keys(dto).filter((key) => {
    if (virtualProps.includes(key)) {
      return key;
    }
  });

  const finalObject = [];
  for (let i = 0; i < updateKafkaTopicArray.length; i++) {
    const arr = Object.entries(updateKafkaTopicArray[i])
      .map((prop) => {
        if (!Array.isArray(prop[1]) && existVİrtualNodePropsInDtoArray.includes(prop[1])) {
            
          //   updateKafkaTopicArray[i]['referenceId'] = dto[prop[1]];
          //   updateKafkaTopicArray[i]['referenceLabel'] = [Neo4jLabelEnum.TYPE];
          //   updateKafkaTopicArray[i]['urlType'] = 'POST';
          
          // return updateKafkaTopicArray[i];          //update işleminde ele alınıp düzenlenecek
        }
      })
      .filter((valid) => {
        if (valid !== undefined) {
          return valid;
        }
      });
    if (arr.length > 0) {
      finalObject.push(arr[0]);
    }
  }

  return finalObject;
}

export function avaiableCreateVirtualPropsGetter(dto) {
  const existVİrtualNodePropsInDtoArray = Object.keys(dto).filter((key) => {
    if (virtualProps.includes(key)) {
      return key;
    }
  });

  const finalObject = [];
  for (let i = 0; i < createKafkaTopicArray.length; i++) {
    console.log(createKafkaTopicArray[i])
    const arr = Object.entries(createKafkaTopicArray[i])
      .map((prop) => {
        if (!Array.isArray(prop[1]) && existVİrtualNodePropsInDtoArray.includes(prop[1])) {
          if (prop[1] == 'formBy') {
            createKafkaTopicArray[i]['referenceId'] = dto[prop[1]];
            createKafkaTopicArray[i]['referenceLabel'] = [Neo4jLabelEnum.TASKS];
            createKafkaTopicArray[i]['urlType'] = 'POST';
          } 
          else if (prop[1] == 'createdBy') {
            createKafkaTopicArray[i]['referenceId'] = dto[prop[1]];
            createKafkaTopicArray[i]['referenceLabel'] = [Neo4jLabelEnum.USER];
            createKafkaTopicArray[i]['urlType'] = 'GET';
          } 
            

          return createKafkaTopicArray[i];
        }
      })
      .filter((valid) => {
        if (valid !== undefined) {
          return valid;
        }
      });
    if (arr.length > 0) {
      finalObject.push(arr[0]);
    }
  }

  return finalObject;
}

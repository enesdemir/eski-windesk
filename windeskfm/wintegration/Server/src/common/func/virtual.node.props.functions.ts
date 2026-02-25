import { kafkaTopicArrayType } from '../const/kafka.object.type';
import { StructureType } from '../const/space.type.enum copy';

export async function avaiableUpdateVirtualPropsGetter(
  dto,
  updateKafkaTopicArray: kafkaTopicArrayType[],
  virtualProps: string[],
) {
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
          if (prop[1] === 'structure') {
            switch (dto.spaceType) {
              case StructureType.JOINTSPACE:
                updateKafkaTopicArray[i]['url'] = 'JOINTSPACE_URL';
                updateKafkaTopicArray[i]['referenceId'] = dto[prop[1]]['id'].toString();
                updateKafkaTopicArray[i]['referenceLabel'] = dto[prop[1]].label;
                updateKafkaTopicArray[i]['urlType'] = 'GET';

                break;
              case StructureType.STRUCTURE:
                updateKafkaTopicArray[i]['referenceId'] = dto[prop[1]]['id'].toString();
                updateKafkaTopicArray[i]['referenceLabel'] = dto[prop[1]].label;
                updateKafkaTopicArray[i]['urlType'] = 'POST';

                break;

              default:
                break;
            }
          } else {
            updateKafkaTopicArray[i]['referenceId'] = dto[prop[1]];
            updateKafkaTopicArray[i]['referenceLabel'] = updateKafkaTopicArray[i].labels;
            updateKafkaTopicArray[i]['urlType'] = updateKafkaTopicArray[i].method;
          }

          return updateKafkaTopicArray[i];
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

export function avaiableCreateVirtualPropsGetter(
  dto,
  createKafkaTopicArray: kafkaTopicArrayType[],
  virtualProps: string[],
) {
  try {
    const existVİrtualNodePropsInDtoArray = Object.keys(dto).filter((key) => {
      if (virtualProps.includes(key)) {
        return key;
      }
    });

    const finalObject = [];
    for (let i = 0; i < createKafkaTopicArray.length; i++) {
      const arr = Object.entries(createKafkaTopicArray[i])
        .map((prop) => {
          if (!Array.isArray(prop[1]) && existVİrtualNodePropsInDtoArray.includes(prop[1])) {
            if (prop[1] === 'structure') {
              switch (dto.structureType) {
                case StructureType.JOINTSPACE:
                  createKafkaTopicArray[i]['url'] = 'JOINTSPACE_URL';
                  createKafkaTopicArray[i]['referenceId'] = dto[prop[1]]['id'].toString();
                  createKafkaTopicArray[i]['referenceLabel'] = dto[prop[1]].label;
                  createKafkaTopicArray[i]['urlType'] = 'GET';

                  break;
                case StructureType.STRUCTURE:
                  console.log('structure');

                  createKafkaTopicArray[i]['referenceId'] = dto[prop[1]]['id'].toString();
                  createKafkaTopicArray[i]['referenceLabel'] = dto[prop[1]].label;
                  createKafkaTopicArray[i]['urlType'] = 'POST';

                  break;
                case StructureType.WAREHOUSE:
                  createKafkaTopicArray[i]['url'] = 'WAREHOUSE_URL';
                  createKafkaTopicArray[i]['referenceId'] = dto[prop[1]]['id'].toString();
                  createKafkaTopicArray[i]['referenceLabel'] = dto[prop[1]].label;
                  createKafkaTopicArray[i]['urlType'] = 'GET';

                  break;

                default:
                  break;
              }
            } else {
              createKafkaTopicArray[i]['referenceId'] = dto[prop[1]];
              createKafkaTopicArray[i]['referenceLabel'] = createKafkaTopicArray[i].labels;
              createKafkaTopicArray[i]['urlType'] = createKafkaTopicArray[i].method;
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
  } catch (error) {
    console.log(error);
  }
}

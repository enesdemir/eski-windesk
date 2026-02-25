import alarmSettingTypeDefination from 'src/AlarmSetting/types/alarmSetting.type.defination';
import WarehouseTypeDefination from 'src/Warehouse/types/warehouse.type.defination';

export default `#graphql
scalar JSON
type JWT @jwt {
    roles: [String!]! @jwtClaim(path: "resource_access.realm-management.roles")
}


${WarehouseTypeDefination}
${alarmSettingTypeDefination}
`;

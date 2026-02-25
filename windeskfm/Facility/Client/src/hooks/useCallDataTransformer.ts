import { useMemo } from 'react';
import useGetSpacesByPhoneNumber from './useGetSpacesByPhoneNumber';
import useGetUsersByUserInfo from './useGetUsersByUserInfo';

export const useCallDataTransformer = (callData: any) => {

    // Space bilgilerini alma
    const { data: locationData, loading: locationLoading } = useGetSpacesByPhoneNumber([callData?.ani]);
    const location = Array.isArray(locationData) ? locationData[0] : locationData;
    const { space, floor, block, building } = location ?? {};

    const locationName = [space?.code, building?.name, block?.name, floor?.name, space?.name].filter(Boolean).join(" >> ");

    // Arananın bilgilerini alma
    const { data: helpDeskUserData, loading: helpDeskUserLoading } = useGetUsersByUserInfo({ pid: callData?.username });

    const helpDeskUserInfo = helpDeskUserData?.[0];
    const helpDeskFullName =
        helpDeskUserInfo?.firstName && helpDeskUserInfo?.lastName ? `${helpDeskUserInfo.firstName} ${helpDeskUserInfo.lastName}` : helpDeskUserInfo?.username ? helpDeskUserInfo.username : "-";

    // Arayanın bilgilerini alma
    const { data: requestedByData, loading: requestedByLoading } = useGetUsersByUserInfo({ pid: callData?.callercode });

    const requestedByInfo = requestedByData?.[0];
    const requestedByFullName =
        requestedByInfo?.firstName && requestedByInfo?.lastName ? `${requestedByInfo.firstName} ${requestedByInfo.lastName}` : requestedByInfo?.username ? requestedByInfo.username : "-";

    const transformedData = useMemo(() => {
        if (!callData) return null;

        return {
            ...callData,
            location: {
                locationName,
                space,
            },
            helpDeskUser: {
                ...helpDeskUserInfo,
                fullName: helpDeskFullName,
            },
            requestedBy: {
                ...requestedByInfo,
                fullName: requestedByFullName,

            }

        };
    }, [callData, locationData, helpDeskUserData, requestedByData]);

    return transformedData;
};

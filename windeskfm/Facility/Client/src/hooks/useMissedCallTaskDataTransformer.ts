import { useMemo, useEffect, useCallback, useRef, useState } from 'react';
import useGetSpacesByPhoneNumber from './useGetSpacesByPhoneNumber';
import useGetUsersByUserInfo from './useGetUsersByUserInfo';
import { useCallListQuery } from '@/graphql/queries/workorder/callList.queries.general.hooks';
import { useAppSelector } from "@/app/hook";
import KarelService from "@/services/karel";
import env from "@env";
import useGetUsersById from './useGetUsers';

export function useMissedCallTaskDataTransformer(missedCallTaskData: { taskId: number }) {
    const [callId, setCallId] = useState<string>("");
    const hasCalledRef = useRef<number | null>(null);
    const auth = useAppSelector((state) => state.auth);
    const sessionUser = auth.auth.id;

    const handleClickToCall = useCallback(async (callData: any) => {
        try {
            const tokenParam = {
                username: env.VITE_API_N8N_TOKEN_USERNAME,
                password: env.VITE_API_N8N_TOKEN_PASSWORD,
            };

            const tokenResponse = await KarelService.getToken(tokenParam);
            const token = tokenResponse?.data?.token;

            if (!token) {
                console.error("Token could not be retrieved");
                return;
            }

            const apiDialParam = {
                token,
                pUserId: "81", // Sabit
                pAgent: callData?.sessionUserPid,
                pCampaignID: "12", // Sabit
                pCalle: callData?.ANI,
                pOutboundRouteID: "1", // Sabit
            };

            const response = await KarelService.apiDial(apiDialParam);
            setCallId(response?.data?.callId);

        } catch (error) {
            console.error("Error interacting with Karel service:", error);
        }
    }, []);

    const language = useAppSelector((state) => state.language.language);

    const {
        data: callData,
        loading: callLoading,
        error: callError,
    } = useCallListQuery({
        skip: !missedCallTaskData?.taskId,
        variables: {
            requestedByConnectionWhere2: {
                edge: {
                    isDeleted: false,
                },
                node: {
                    isDeleted: false,
                },
            },
            assigneeConnectionWhere2: {
                edge: {
                    isDeleted: false,
                },
            },
            issueRequestTypeConnectionWhere2: {
                edge: {
                    isDeleted: false,
                },
                node: {
                    isDeleted: false,
                    language: language,
                },
            },
            requestedSpaceFromConnectionWhere2: {
                edge: {
                    isDeleted: false,
                },
                node: {
                    isDeleted: false,
                },
            },
            createdByConnectionWhere2: {
                edge: {
                    isDeleted: false,
                },
                node: {
                    isDeleted: false,
                },
            },
            where: {
                isDeleted: false,
                isCanceled: false,
                task_SOME: {
                    id: missedCallTaskData?.taskId,
                    isDeleted: false,
                },
            },
            callsConnectionWhere2: {
                isDeleted: false,
                isCanceled: false,
                task_SOME: {
                    id: missedCallTaskData?.taskId,
                    isDeleted: false,
                },
            },
        },
    });

    // Space bilgilerini alma
    const { data: locationData, loading: locationLoading } = useGetSpacesByPhoneNumber(callData?.calls?.[0]?.ANI ? [callData?.calls?.[0]?.ANI] : []);
    const location = Array.isArray(locationData) ? locationData[0] : locationData;
    const { space, floor, block, building } = location ?? {};

    const locationName = [space?.code, building?.name, block?.name, floor?.name, space?.name].filter(Boolean).join(" >> ");

    // Arayanın bilgilerini alma
    const { data: userData, loading: userLoading } = useGetUsersById(sessionUser ?? "");

    const transformedData = useMemo(() => {
        if (!callData || !callData.calls || callData.calls.length === 0) return null;

        return {
            ...callData.calls[0],
            location: {
                locationName,
                space,
            },
            callId: callId,
            sessionUserPid: userData?.[0]?.pid,
            taskId: missedCallTaskData?.taskId,
        };

    }, [callData, locationData, userData, missedCallTaskData?.taskId, callId]);

    useEffect(() => {
        if (transformedData && transformedData.sessionUserPid && hasCalledRef.current !== missedCallTaskData?.taskId) {
            hasCalledRef.current = missedCallTaskData?.taskId;
            handleClickToCall(transformedData);
        }
    }, [missedCallTaskData?.taskId, transformedData, handleClickToCall, userLoading]);

    return transformedData;

    // // Arananın bilgilerini alma
    // const { data: helpDeskUserData, loading: helpDeskUserLoading } = useGetUsersByUserInfo({ pid: callData?.username });

    // const helpDeskUserInfo = helpDeskUserData?.[0];
    // const helpDeskFullName =
    //     helpDeskUserInfo?.firstName && helpDeskUserInfo?.lastName ? `${helpDeskUserInfo.firstName} ${helpDeskUserInfo.lastName}` : helpDeskUserInfo?.username ? helpDeskUserInfo.username : "-";

    // // Arayanın bilgilerini alma
    // const { data: requestedByData, loading: requestedByLoading } = useGetUsersByUserInfo({ pid: callData?.callercode });

    // const requestedByInfo = requestedByData?.[0];
    // const requestedByFullName =
    //     requestedByInfo?.firstName && requestedByInfo?.lastName ? `${requestedByInfo.firstName} ${requestedByInfo.lastName}` : requestedByInfo?.username ? requestedByInfo.username : "-";

    // const transformedData = useMemo(() => {
    //     if (!callData) return null;

    //     return {
    //         ...callData,
    //         location: {
    //             locationName,
    //             space,
    //         },
    //         helpDeskUser: {
    //             ...helpDeskUserInfo,
    //             fullName: helpDeskFullName,
    //         },
    //         requestedBy: {
    //             ...requestedByInfo,
    //             fullName: requestedByFullName,

    //         }

    //     };
    // }, [callData, locationData, helpDeskUserData, requestedByData]);

    // return transformedData;


}

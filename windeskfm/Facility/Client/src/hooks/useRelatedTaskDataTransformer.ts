import { useMemo } from 'react';
import useGetSpacesByPhoneNumber from './useGetSpacesByPhoneNumber';
import useGetUsersByUserInfo from './useGetUsersByUserInfo';
import useGetSpacesByIdMultiple from './useGetSpacesMultiple';
import { useGetWorkorderIssueRequestTypeMultiple } from './useGetWorkorderClassification';

export const useRelatedTaskDataTransformer = (relatedTaskData: any) => {

    // Space bilgilerini alma
    const { data: locationData, loading: locationLoading } = useGetSpacesByIdMultiple([+relatedTaskData?.requestedSpaces?.referenceId]);
    const location = Array.isArray(locationData) ? locationData[0] : locationData;
    const { space, floor, block, building } = location ?? {};

    const locationName = [space?.code, building?.name, block?.name, floor?.name, space?.name].filter(Boolean).join(" >> ");

    // Issue Request Type bilgilerini alma

    const { data: issueRequestTypeData, loading: issueRequestTypeLoading } = useGetWorkorderIssueRequestTypeMultiple(
        relatedTaskData?.issueRequestType?.code ? [relatedTaskData.issueRequestType.code] : [],
    );

    const issueRequestTypeInfo = issueRequestTypeData?.[0];

    const latestRelatedNote = relatedTaskData?.notes
        .filter((note: { hasStateChangeConnection: { edges: Array<{ node: { isAllowRelatedIssueCreation: boolean } }> } }) => note.hasStateChangeConnection.edges[0].node.isAllowRelatedIssueCreation)
        .sort((a: { createdAt: string }, b: { createdAt: string }) => {
            const dateA = new Date(a.createdAt);
            const dateB = new Date(b.createdAt);
            return dateB.getTime() - dateA.getTime();
        })[0]?.note.replace(/<[^>]*>/g, '').trim();

    const mainTaskRootCause = relatedTaskData?.notes
        .filter((note: { hasStateChangeConnection: { edges: Array<{ node: { isAllowRelatedIssueCreation: boolean } }> } }) => note.hasStateChangeConnection.edges[0].node.isAllowRelatedIssueCreation)
        .sort((a: { createdAt: string }, b: { createdAt: string }) => {
            const dateA = new Date(a.createdAt);
            const dateB = new Date(b.createdAt);
            return dateB.getTime() - dateA.getTime();
        })[0]?.hasStateChangeConnection?.edges[0]?.node?.defaultRootCauseConnection?.edges[0]?.node;

    const transformedData = useMemo(() => {
        if (!relatedTaskData) return null;

        return {
            ...relatedTaskData,
            location: {
                locationName,
                space,
            },
            issueRequestType: {
                ...issueRequestTypeInfo,
            },
            description: `${relatedTaskData.description}

${relatedTaskData?.taskCode} Kapatma Açıklaması: ${latestRelatedNote}`,
            latestRelatedNote,
            mainTaskRootCause,
        };
    }, [relatedTaskData, locationData, issueRequestTypeData]);

    return transformedData;
};

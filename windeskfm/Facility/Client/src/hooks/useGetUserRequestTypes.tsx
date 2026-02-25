import { useMemo, useEffect, useState } from "react";
import { useAppSelector } from "@/app/hook";
import { GetUsersRequestTypeQuery } from "@/graphql/types/user.generalTypes";
import { useGetUsersRequestTypeQuery } from "@/graphql/queries/user/userRequestTypes.queries.general.hooks";
import getWorkorderClassificationsWithChildren from "@/functions/getWorkorderClassificationsWithChildren";

interface UseGetUserRequestTypesOptions {
  skip?: boolean;
}

function useGetUserRequestTypes(options?: UseGetUserRequestTypesOptions) {
  const auth = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);
  const sessionUser = auth.auth.id;
  const [processedData, setProcessedData] = useState<any>(undefined);
  const [isProcessing, setIsProcessing] = useState(false);
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

  const { data, loading, error } = useGetUsersRequestTypeQuery({
    variables: {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        referenceId: sessionUser,
      },

      requestTypesConnectionWhere: {
        edge: {
          userId: sessionUser,
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      workSpacesConnectionWhere: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          referenceId: defaultWorkSpace?.id?.toString(),
        },
      },
    },
    skip: options?.skip || (sessionUser !== undefined ? false : true),
  });

  const dataMapper = async (data: GetUsersRequestTypeQuery) => {
    const userRequestTypes =
      data?.users?.[0]?.parentOfUsers?.[0].workSpacesConnection.edges?.[0]?.node.requestTypesConnection.edges.map(
        (item) => {
          return {
            id: item.node.referenceId,
            code: item.node.referenceCode,
          };
        },
      );

    // Extract codes from userRequestTypes
    const codes = userRequestTypes?.map(item => item.code).filter((code): code is string => !!code) || [];
    
    // Get classification data with children for these codes
    const userRequestTypesWithChildren = await getWorkorderClassificationsWithChildren({
      classificationLabel: "IssueRequestType",
      code: codes
    });

    return {
      userRequestTypes,
      userRequestTypesWithChildren
    };
  };

  useEffect(() => {
    if (data && !loading) {
      setIsProcessing(true);
      dataMapper(data)
        .then((result) => {
          setProcessedData(result);
        })
        .catch((err) => {
          console.error('Error processing user request types:', err);
        })
        .finally(() => {
          setIsProcessing(false);
        });
    }
  }, [data, loading]);

  return { 
    data: processedData, 
    loading: loading || isProcessing, 
    error 
  };
}

export default useGetUserRequestTypes;

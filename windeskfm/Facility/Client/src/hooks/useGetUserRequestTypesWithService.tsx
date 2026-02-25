import { useEffect, useState } from "react";
import { useAppSelector } from "@/app/hook";
import { GetUsersRequestTypeQuery } from "@/graphql/types/user.generalTypes";
import { useGetUsersRequestTypeQuery } from "@/graphql/queries/user/userRequestTypes.queries.general.hooks";
import WorkOrderClassificationService from "@/services/workorderclassifications";

interface UseGetUserRequestTypesOptions {
  skip?: boolean;
}

function useGetUserRequestTypes(options?: UseGetUserRequestTypesOptions) {
  const auth = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);
  const sessionUser = auth.auth.id;
  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);
  const [processedData, setProcessedData] = useState<any>(undefined);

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
    const userRequestTypesWithChildren = codes.length > 0 
      ? await WorkOrderClassificationService.getChildrenByLabelAndCodes('IssueRequestType', codes)
      : { data: [] };

    console.log("userRequestTypesWithChildren", userRequestTypesWithChildren);
    
    const flattenedData = userRequestTypesWithChildren?.data?.flatMap((parent:any) => {
      const parentItem = {
        id: parent.parentId,
        code: parent.parentCode,
        name: parent.parentName,
        key: parent.parentKey,

      };
      
      const childItems = parent.children.map((child:any) => ({
        id: child.id,
        code: child.code,
        name: child.name,
        key: child.key,
      }));
      
      return [parentItem, ...childItems];
    });

    return flattenedData;

  };

  useEffect(() => {
    if (data) {
      dataMapper(data).then((result) => {
        setProcessedData(result);
      });
    } else {
      setProcessedData(undefined);
    }
  }, [data]);

  return { data: processedData, loading, error };
  
}

export default useGetUserRequestTypes;

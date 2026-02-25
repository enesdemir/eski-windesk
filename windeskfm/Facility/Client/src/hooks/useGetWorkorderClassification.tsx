import { useMemo } from "react";
import { useAppSelector } from "@/app/hook";
import {
  useIssueRequestTypesQuery,
  useWoCategoriesQuery,
} from "@/graphql/queries/workorder/workorderClassification.queries.general.hooks";
import { IssueRequestTypesQuery, WoCategoriesQuery } from "@/graphql/types/workorder.generalTypes";

function useGetWorkorderClassification(classificationCode: string) {
  const auth = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);

  const { data, loading, error } = useWoCategoriesQuery({
    variables: {
      where: {
        isDeleted: false,
        code: classificationCode,
        language: language,
      },
    },
    skip: classificationCode !== undefined ? false : true,
  });

  const classificationMapper = (classificationData: WoCategoriesQuery) => {
    const classification = classificationData.woCategories.map((classificationItem) => {
      return {
        id: classificationItem.id,
        key: classificationItem.key,
        name: classificationItem.name,
        code: classificationItem.code,
        language: classificationItem.language,
      };
    });
    return classification;
  };

  const memoizedData = useMemo(() => (data ? classificationMapper(data) : undefined), [data]);

  return { data: memoizedData, loading, error };
}

export { useGetWorkorderClassification };

function useGetWorkorderIssueRequestType(classificationCode: string) {
  const auth = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);

  const { data, loading, error } = useIssueRequestTypesQuery({
    variables: {
      where: {
        isDeleted: false,
        code: classificationCode,
        language: language,
      },
    },
    skip: classificationCode !== undefined ? false : true,
  });

  function getIssueRequestTypePath(issueRequestType: any) {
    let path = issueRequestType?.name;
    let parent = issueRequestType?.parentOfIssueRequestType?.[0]; // 

    while (parent) {
      path = `${parent?.name} >> ${path}`;
      parent = parent?.parentOfIssueRequestType?.[0];
    }

    return path;
  }

  const classificationMapper = (classificationData: IssueRequestTypesQuery) => {
    const allPath = getIssueRequestTypePath(classificationData?.issueRequestTypes[0]);

    return allPath;
  };

  const memoizedData = useMemo(() => (data ? classificationMapper(data) : undefined), [data]);

  return { data: memoizedData, loading, error };
}

export { useGetWorkorderIssueRequestType };


function useGetWorkorderIssueRequestTypeMultiple(classificationCode: Array<string>) {
  const auth = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);

  const { data, loading, error } = useIssueRequestTypesQuery({
    variables: {
      where: {
        isDeleted: false,
        code_IN: classificationCode,
        language: language,
      },
    },
    skip: classificationCode !== undefined && classificationCode.length > 0 ? false : true,
  });

  const getIssueRequestTypePath = (issueRequestType: any): string => {
    let path = issueRequestType?.name;
    let parent = issueRequestType?.parentOfIssueRequestType?.[0];

    while (parent) {
      path = `${parent.name} >> ${path}`;
      parent = parent.parentOfIssueRequestType?.[0];
    }

    return path;
  };

  const classificationMapper = (classificationData: IssueRequestTypesQuery) => {
    return classificationData.issueRequestTypes.map((issueRequestType) => ({
      code: issueRequestType.code,
      name: getIssueRequestTypePath(issueRequestType),
    }));
  };

  const memoizedData = useMemo(() => (data ? classificationMapper(data) : undefined), [data]);

  return { data: memoizedData, loading, error };
}

export { useGetWorkorderIssueRequestTypeMultiple };

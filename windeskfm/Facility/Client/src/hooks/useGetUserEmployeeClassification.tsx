import { useMemo } from "react";
import { useAppSelector } from "@/app/hook";
import { EmployeeCategoriesQuery, GetUsersByIdQuery } from "@/graphql/types/user.generalTypes";
import { useEmployeeCategoriesQuery } from "@/graphql/queries/user/userClassification.queries.general.hooks";

function useGetUserEmployeeClassification(employeeClassificationCode: string) {
  const auth = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);

  const { data, loading, error } = useEmployeeCategoriesQuery({
    variables: {
      where: {
        isDeleted: false,
        code: employeeClassificationCode,
        language: language,
      },
    },
    skip: employeeClassificationCode !== undefined ? false : true,
  });

  const classificationMapper = (classificationData: EmployeeCategoriesQuery) => {
    const classification = classificationData.employeeCategories.map((classificationItem) => {
      return {
        uid: classificationItem.uid,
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

export default useGetUserEmployeeClassification;

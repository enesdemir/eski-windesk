import { SortDirection } from "@/Enums/Common/common.enum";
import { useCreateFormMutation, useUpdateFormMutation } from "@/graphql/mutations/workorder/form.mutations.hooks";
import {
  useFormMainsQuery,
  useFormsLazyQuery,
  useFormTypesQuery,
} from "@/graphql/queries/workorder/form.queries.general.hooks";

export const useWorkorderFormTypes = ({ realm }: { realm: string },formTypesWhere: any = {}) => {
  const data = useFormMainsQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        realm,
        isDeleted: false,
      },
      formTypeMainWhere2: {
        isCanceled: false,
        isDeleted: false,
      },
      formTypesWhere2: {
        isDeleted: false,
        ...formTypesWhere
      },
    },
  });

  return data;
};

export const useWorkorderForms = ({ formTypeId }: { formTypeId: number }) => {
  const data = useFormTypesQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isDeleted: false,
        id: formTypeId,
      },
      formsWhere2: {
        isDeleted: false,
      },
      formRevisionsWhere2: {
        isDeleted: false,
      },
      options: {
        limit: 1,
        sort: [
          {
            revisionNumber: SortDirection.Desc,
          },
        ],
      },
    },
  });

  return data;
};

export const useWorkorderCreateForm = () => {
  const data = useCreateFormMutation();
  return data;
};

export const useWorkorderUpdateForm = () => {
  const data = useUpdateFormMutation();
  return data;
};

export const useWorkorderFormById = () => {
  const data = useFormsLazyQuery();

  const getVariables = (id: number) => {
    return {
      notifyOnNetworkStatusChange: true,
      variables: {
        where: {
          id: id,
        },
        options: {
          limit: 1,
          sort: [
            {
              revisionNumber: SortDirection.Desc,
            },
          ],
        },
      },
    };
  };

  return { data, getVariables };
};

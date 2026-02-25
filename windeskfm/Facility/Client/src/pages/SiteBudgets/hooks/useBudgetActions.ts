import { useState } from "react";
import { useAppSelector } from "@/app/hook";
import axios from "axios";
import env from "@env";
import moment from "moment";
import { useCreateBudgetMutation } from "@/graphql/mutations/site/addBudget.mutation.hooks";
import { useUpdateBudgetsMutation } from "@/graphql/queries/site/getBudgets.queries.general.hooks";

export type SubmitBudgetInput = {
  name: string;
  type: string;
  startDate: Date | string;
  endDate: Date | string;
  siteUid: string | undefined;
  files?: File[];
  excludedResidentialGroups?: string[];
  buildingUid?: string;
  accrualType?: string;
  coalBurningEndDate?: Date | string;
  coalBurningStartDate?: Date | string;
  revolvingBudget?: boolean;
  totalBreakdownRepairCost?: number;
};
export type UpdateBudgetInput = {
  uid: string;
  name: string;
  startDate: Date | string;
  endDate: Date | string;
  files?: File[];
  excludedResidentialGroups?: string[];
  buildingUid?: string;
  accrualType?: string;
  coalBurningEndDate?: Date | string;
  coalBurningStartDate?: Date | string;
  revolvingBudget?: boolean;
  totalBreakdownRepairCost?: number;
};
interface DocumentInput {
  name: string;
  url: string;
}

export const useBudgetActions = () => {
  const auth = useAppSelector((state) => state.auth);
  const [uploading, setUploading] = useState(false);
  const [createBudgetMutation] = useCreateBudgetMutation();

  const [updateBudgetsMutation, { data: updatedBudgetData, loading: updateLoading, error: updateError }] =
    useUpdateBudgetsMutation({
      variables: {},
    });

  const uploadDocuments = async (files: File[] | undefined): Promise<DocumentInput[] | undefined> => {
    if (!files || files.length === 0) return [];
    setUploading(true);
    try {
      const config = {
        headers: {
          "content-type": "multipart/form-data",
          Authorization: "Bearer " + auth.auth.token,
        },
      };

      const uploadedUrls: DocumentInput[] = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append("files", file);
        formData.append("name", file.name);
        formData.append("description", "null");
        formData.append("type", "OTHER");

        const response = await axios.post(`${env.VITE_API_SITE}document/createDocumentWithUpload`, formData, config);
        if (response?.data?.documents?.length) {
          uploadedUrls.push(
            ...response.data.documents.map((doc: any) => ({
              url: doc.url,
              name: doc.name,
            })),
          );
        }
      }
      return uploadedUrls;
    } finally {
      setUploading(false);
    }
  };

  const submitBudget = async (input: SubmitBudgetInput) => {
    const documents = await uploadDocuments(input.files);
    const res = await createBudgetMutation({
      variables: {
        input: {
          name: input.name,
          type: input.type,
          startDate: moment(input.startDate).format("YYYY-MM-DDTHH:mm:ss"),
          endDate: moment(input.endDate).format("YYYY-MM-DDTHH:mm:ss"),
          SiteUid: input.siteUid,
          excludedResidentialGroups: input.excludedResidentialGroups,
          document: documents?.length
            ? documents.map((doc: DocumentInput) => ({ name: doc.name, url: doc.url }))
            : null,
          buildingUid: input.buildingUid,
          accrualType: input.accrualType,
          revolvingBudget: input.revolvingBudget,
          totalBreakdownRepairCost: input.totalBreakdownRepairCost,
          coalBurningEndDate: input.coalBurningEndDate
            ? moment(input.coalBurningEndDate).format("YYYY-MM-DDTHH:mm:ss")
            : null,
          coalBurningStartDate: input.coalBurningStartDate
            ? moment(input.coalBurningStartDate).format("YYYY-MM-DDTHH:mm:ss")
            : null,
        },
      },
    });
    return res?.data;
  };
  const updateBudget = async (input: UpdateBudgetInput) => {
    const documents = await uploadDocuments(input.files);

    const res = await updateBudgetsMutation({
      variables: {
        where: { uid: input.uid },
        update: {
          name: input.name,
          startDate: moment(input.startDate).format("YYYY-MM-DDTHH:mm:ss"),
          endDate: moment(input.endDate).format("YYYY-MM-DDTHH:mm:ss"),
          excludedResidentialGroups: input.excludedResidentialGroups,
          Document: [
            {
              disconnect: [
                {
                  where: {
                    NOT: {
                      node: {
                        uid: null,
                      },
                    },
                  },
                },
              ],
              create: documents?.map((doc) => ({ node: { name: doc.name, url: doc.url } })),
            },
          ],
          buildingUid: input.buildingUid,
          accrualType: input.accrualType,
          revolvingBudget: input.revolvingBudget,
          totalBreakdownRepairCost: input.totalBreakdownRepairCost,
          coalBurningEndDate: input.coalBurningEndDate
            ? moment(input.coalBurningEndDate).format("YYYY-MM-DDTHH:mm:ss")
            : null,
          coalBurningStartDate: input.coalBurningStartDate
            ? moment(input.coalBurningStartDate).format("YYYY-MM-DDTHH:mm:ss")
            : null,
        },
      },
    });
    return res?.data;
  };

  return { submitBudget, updateBudget, uploading };
};

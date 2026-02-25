import { yupResolver } from "@hookform/resolvers/yup";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import CustomEnvironmentIssueRequestType from "@/components/CustomEnvironmentIssueRequestType/CustomEnvironmentIssueRequestType";
import { useAddRequestTypeToWorkSpaceResourcesMutation } from "@/graphql/mutations/workorder/addRequestTypeToWorkSpaceResources.mutation.hooks";
import { useRequestTypeByLazyQuery } from "@/graphql/queries/workorder/requestTypeBy.queries.general.hooks";

interface Params {
  editableId: number | undefined | null;
  handleFormClose?: () => void;
  handleFormSubmit?: () => void;
  resourceOwnerId: string;
}

const RequestTypeForm = ({ editableId, handleFormClose, handleFormSubmit, resourceOwnerId }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const language = useAppSelector((state) => state.language.language);
  const [selectedIssueRequestTypes, setSelectedIssueRequestTypes] = useState<string[]>([]);

  const schema = yup.object({
    issueRequestType: yup.array().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    control,
    reset,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const [
    addRequestTypeToWorkSpaceResourcesMutation,
    { loading: addRequestTypeToWorkSpaceResourcesLoading, error: addRequestTypeToWorkSpaceResourcesError },
  ] = useAddRequestTypeToWorkSpaceResourcesMutation();

  const [fetchData, { loading }] = useRequestTypeByLazyQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      workSpacesWhere2: {
        id: parseInt(resourceOwnerId, 10),
        workSpaceEnvironments: {
          requestTypeBy_SOME: {
            language: language,
          },
        },
      },
      requestTypeByConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          language: language,
          isDeleted: false,
        },
      },
    },
  });

  useEffect(() => {
    fetchData().then((res) => {
      const edges = res?.data?.workSpaces?.[0]?.workSpaceEnvironments?.requestTypeByConnection?.edges || [];
      const requestType = edges.map((edge) => edge.node.code);
      // setValue("issueRequestType", requestType);
      setSelectedIssueRequestTypes(requestType);
    });
  }, [resourceOwnerId]);

  const onSubmit = async (data: any) => {
    const variables = {
      idCodeArrayInput: {
        id: resourceOwnerId ?? "",
        codes: data.issueRequestType,
      },
    };
    addRequestTypeToWorkSpaceResourcesMutation({ variables })
      .then(() => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Request Type added successfully"),
          life: 3000,
        });
        handleFormSubmit && handleFormSubmit();
        handleFormClose && handleFormClose();
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });
  };

  return (
    <>
      <form id="ClientComponentForm">
        <SignumGeneralDialog
          title={t("Add Request Type")}
          show={true}
          handleFormClose={handleFormClose}
          dialogStyle={{ width: "40vw" }}
          handleSubmit={() => {
            handleSubmit(onSubmit)();
          }}
          submitButtonLoading={addRequestTypeToWorkSpaceResourcesLoading}
        >
          <div className="formgrid grid" id="ClientComponentFormGrid">
            <div className="field col-12 md:col-12">
              <CustomEnvironmentIssueRequestType
                fieldLabel="Request Type"
                name="issueRequestType"
                placeholder={t("")}
                control={control}
                errors={errors}
                classificationLabel="IssueRequestType"
                className="text-sm font-medium line-height-1"
                required="required"
                selectedIssueRequestTypes={selectedIssueRequestTypes}
              />
            </div>
          </div>
        </SignumGeneralDialog>
      </form>
    </>
  );
};

export default RequestTypeForm;

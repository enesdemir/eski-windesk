import { Button, Drawer, IconButton, Stack, Typography } from "@mui/material";
import { resetDocument, useSamplesDrawerOpen } from "../documents/editor/EditorContext";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import SidebarButton from "./SidebarButton";
import { useEmailTemplatesQuery } from "@/graphql/queries/notification/emailTemplate.queries.general.hooks";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import { useState, useMemo } from "react";
import useToast from "@hooks/useToast";
import { useTranslation } from "react-i18next";
import { InputText } from "primereact/inputtext";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useCreateEmailTemplateMutation } from "@/graphql/mutations/notification/notification.muations.hooks";
import { useAppDispatch, useAppSelector } from "@/app/hook";
import React from "react";

type Template = {
  key: string;
  name: string;
  templateJson: string;
};

const TemplateList = React.memo(({ templates }: { templates: Template[] }) => {
  return (
    <>
      {templates.map((data) => (
        <SidebarButton
          key={data.key}
          json={data.templateJson}
          keyd={data.key}
        >
          {data.name}
        </SidebarButton>
      ))}
    </>
  );
});

type SamplesDrawerProps = {
  templates: any;
  templateRefetch: ()=>void;
  topbarHeight: number;
};

export const SAMPLES_DRAWER_WIDTH = 240;

const SamplesDrawer: React.FC<SamplesDrawerProps> = React.memo(({ templates, templateRefetch, topbarHeight }) => {
  const {auth} = useAppSelector((state) => state.auth);
  const [showNewTemplateForm, setShowNewTemplateForm] = useState<boolean>(false);
  const [data, setData] = useState<any>(null);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const dispatch = useAppDispatch();
  const schema = yup.object({
    name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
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
    createTemplateMutation,
    {
      loading: createLoading,
    },
  ] = useCreateEmailTemplateMutation({});


  const onSubmit = async (data: any) => {

    createTemplateMutation({
      variables: {
        input: {
        name:data?.name
          },
        }
    }).then((data)=>{
      setShowNewTemplateForm(false);
      setData(null);
      reset({ name: "" }); 
      templateRefetch();
    }).catch(err=> (err))
  };

  const samplesDrawerOpen = useSamplesDrawerOpen();
  const templateList = useMemo(() => {
    return templates?.emailTemplateMains[0]?.parentOfEmailTemplate || [];
  }, [templates?.emailTemplateMains[0]?.parentOfEmailTemplate]);

  return (
    <>
      <Drawer
        variant="persistent"
        anchor="left"
        open={samplesDrawerOpen}
        sx={{
          width: samplesDrawerOpen ? SAMPLES_DRAWER_WIDTH : 0,
          '& .MuiDrawer-paper': {
            position: 'fixed',
            top: `${topbarHeight}px`,
            height: `calc(100vh - ${topbarHeight}px)`,
            zIndex: 996, // Below topbar (997) but above content
          },
        }}
      >
        <Stack spacing={3} py={1} px={2} width={SAMPLES_DRAWER_WIDTH} justifyContent="space-between" height="100%">
          <Stack spacing={2} sx={{ "& .MuiButton-root": { width: "100%", justifyContent: "flex-start" } }}>
            <Typography variant="h6" component="h1" sx={{ p: 0.75 }}>
              EmailBuilder.js
            </Typography>

            <Stack alignItems="flex-start">
              <Stack alignItems="center" justifyContent="center" sx={{ width: "100%" }}>
                <IconButton
                  size="large"
                  onClick={() => {
                    setShowNewTemplateForm(true);
                  }}
                  sx={{
                    margin: '0 auto',
                    transformOrigin: 'center',
                    '&:hover': {
                      transform: 'scale(1.1)',
                    },
                    transition: 'transform 0.2s ease-in-out',
                  }}
                >
                  <AddCircleOutlineIcon />
                </IconButton>
              </Stack>
          
              <TemplateList templates={templateList} />
            </Stack>
          </Stack>
          <Stack spacing={2} px={0.75} py={3}></Stack>
        </Stack>
      </Drawer>
      <SignumGeneralDialog
        title={"New Template"}
        show={showNewTemplateForm}
        handleFormClose={() => {
          setShowNewTemplateForm(false);
        }}
        dialogStyle={{ width: "20vw" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
         submitButtonLoading={createLoading}
        //  dialogIdentifier={editableId?.toString()} //dialogIdentifier is aim to get the id to write the url
      >
        <div className="formgrid grid" id="ClientComponentFormGrid">
          <div className="field col-12 md:col-12" id="ClientComponentFormNameBox">
            <h5
              className="text-sm font-medium line-height-1"
              style={{ marginBottom: "0.5em" }}
              id="ClientComponentFormNameTitle"
            >
              {t("Name")}
            </h5>
            <InputText
              className="required"
              id="ClientComponentFormNameInputText"
              autoComplete="off"
              {...register("name")}
              style={{ width: "100%" }}
              defaultValue={data?.name || ""}
            />
            <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
              {errors.name?.message}
            </p>
          </div>
        </div>
      </SignumGeneralDialog>
    </>
  );
});

export default SamplesDrawer;

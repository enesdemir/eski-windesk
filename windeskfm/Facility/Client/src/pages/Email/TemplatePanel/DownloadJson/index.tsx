
import { FileDownloadOutlined } from '@mui/icons-material';
import { IconButton, Tooltip } from '@mui/material';

import { useDocument } from '../../documents/editor/EditorContext';
import { useUpdateEmailTemplateMutation } from '@/graphql/mutations/notification/notification.muations.hooks';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from "@/app/hook";
import useToast from "@hooks/useToast";

type Props = {
  templateRefetch: () => void;
}

export default function DownloadJson({templateRefetch}: Props) {
  const { toast } = useToast();

  const { t } = useTranslation(["common"]);
  const doc = useDocument();
  const emailTemplateKey = useAppSelector((state) =>state.emailTemplate.items.key);

  
  const [
    updateEmailTemplateMutation,
    {
      // data: updateData,
      loading: updateLoading,
      // error: updateError
    },
  ] = useUpdateEmailTemplateMutation({

  });

const handleSave=()=>{

  updateEmailTemplateMutation({
    variables: {
      input: {
        templateJson:JSON.stringify(doc, null, '  '),
        key:emailTemplateKey
        },
      }
  }).then((data)=>{
    templateRefetch();
    toast?.current?.show({
      severity: "success",
      summary: t("Successful"),
      detail: t("Email Updated"),
      life: 3000,
    });
  }).catch(err=> 
    {toast?.current?.show({
      severity: "error",
      summary: t("Error"),
      detail: err.response ? err.response.data.message : err.message,
      life: 3000,
    })}
  )
};

  return (
    <Tooltip title="">
      <IconButton  onClick={handleSave} disabled={!emailTemplateKey}>
        <FileDownloadOutlined  />
      </IconButton>
    </Tooltip>
  );
}

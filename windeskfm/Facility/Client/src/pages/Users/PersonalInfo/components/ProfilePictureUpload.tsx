import axios from "axios";
import { Dialog } from "primereact/dialog";
import { FileUpload } from "primereact/fileupload";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../../../app/hook";
import { useAppDispatch } from "../../../../app/hook";
import { login, setHttpHeaders } from "../../../../features/auth/authSlice";
import useToast from "../../../../hooks/useToast";
import UsersService from "../../../../services/users";
import env from '@env'

interface Params {
  photoDia: boolean;
  photo: boolean;
  setPhotoDia: React.Dispatch<React.SetStateAction<boolean>>;
  //setPhotoControl: React.Dispatch<React.SetStateAction<any>>; // Adjust the type as per your requirement
}

const ProfilePictureUpload = ({ photoDia, photo, setPhotoDia }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);
  const [userId, setUserId] = useState(auth.auth.id);
  const dispatch = useAppDispatch();

  const uploadImage = (e: any) => {
    const file = e.files[0];
    const urlAdd = env.VITE_API_USER + "user/users/addPicture/" + userId;
    const urlUpdate = env.VITE_API_USER + "user/users/updatePicture/" + userId;
    const formData = new FormData();
    formData.append("file", file);

    if (photo) {
      axios
        .put(urlUpdate, formData)
        .then((response) => {
          // window.location.reload();
          setPhotoDia(false);
          UsersService.userInfo(auth.auth.id as string).then(async (res: any) => {
            dispatch(
              login({
                ...auth.auth,
                imageUrl: res.data.properties.imageUrl,
              }),
            );
          });
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("File uploaded"),
            life: 3000,
          });
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    } else {
      axios
        .post(urlAdd, formData)
        .then((response) => {
          window.location.reload();
          setPhotoDia(false);
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("File uploaded"),
            life: 3000,
          });
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    }
  };
  return (
    <div className="p-5">
      <Dialog
        visible={photoDia}
        onHide={() => {
          setPhotoDia(false);
          // setPhotoControl(false);
        }}
      >
        <FileUpload
          name="demo[]"
          accept="image/*"
          maxFileSize={10000000}
          chooseLabel={t("Select File")}
          uploadLabel={t("Upload")}
          cancelLabel={t("Cancel")}
          customUpload={true}
          uploadHandler={uploadImage}
          emptyTemplate={<p className="m-0">{t("Drag and drop files here to upload.")}</p>}
          invalidFileSizeMessageSummary={""}
          invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
        />
      </Dialog>
    </div>
  );
};

export default ProfilePictureUpload;

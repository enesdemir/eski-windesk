import axios from "axios";
import env from '@env'

export const UploadAnyFile = (folderName: string, file: any) => {
    const url = env.VITE_API_MINIO + "file-upload/single";
    const formData = new FormData();

    formData.append("file", file);
    formData.append("realmName", env.VITE_API_KEYCLOAK_REALM);
    formData.append("folderName", folderName);
    return axios.post(url, formData);
};

export const DeleteAnyFile = (realmName: string, fileName: string) => {
    const url = env.VITE_API_MINIO + "file-upload/removeOne";

    return axios.delete(url, { data: { fileName, realmName } });
};
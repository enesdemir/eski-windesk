import { ApolloClient, ApolloProvider, InMemoryCache, createHttpLink, from } from "@apollo/client";
import { gql, useMutation } from "@apollo/client";
import { onError } from "@apollo/client/link/error";
import { MultiAPILink } from "@habx/apollo-multi-endpoint-link";
import { createUploadLink } from "apollo-upload-client";
import "cross-fetch/polyfill";
import React, { ReactNode } from "react";
import env from '@env'

import { useAppSelector } from "./../../../app/hook";

const GQLFileUpload = () => {
  const { httpHeaders } = useAppSelector((state) => state.auth);
  const { language } = useAppSelector((state) => state.language);
  const auth = useAppSelector((state) => state.auth);
  console.log("user id", auth.auth.id);

  const facilityUrl = env.VITE_API_FACILITY as string;
  const assetUrl = env.VITE_API_ASSET as string;
  const userUrl = env.VITE_API_USER as string;
  const workSpaceUrl = env.VITE_API_WORKSPACE as string;

  const client = new ApolloClient({
    link: createUploadLink({
      uri: workSpaceUrl,
      headers: {
        "Apollo-Require-Preflight": "true",
        ...httpHeaders,
        language,
      },
    }),
    cache: new InMemoryCache(),
  });
  console.log(client);
  const MUTATION = gql`
    mutation UploadFile($fileUploadMetaInput: FileUploadMetaInput, $files: [Upload!]) @api(name: workspace) {
      uploadFile(fileUploadMetaInput: $fileUploadMetaInput, files: $files) {
        message
        status
      }
    }
  `;
  const [mutate] = useMutation(MUTATION);

  function onChange({ target: { validity, files } }: any) {
    console.log({ files })
    if (validity.valid)
      mutate({
        variables: {
          fileUploadMetaInput: {
            id: 1149,
            labels: ["WorkSpaceMaintenanceMain"],
            key: "05fe7372-c72c-44e8-8414-28ccbb5be29f",
          },
          files,
        },
      });
  }
  return (
    <ApolloProvider client={client}>
      <input type="file" multiple required onChange={onChange} />;
    </ApolloProvider>
  );
};
export default GQLFileUpload;

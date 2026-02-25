import "cross-fetch/polyfill";
import { ApolloClient, ApolloProvider, InMemoryCache, createHttpLink, from } from "@apollo/client";
import { MultiAPILink } from "@habx/apollo-multi-endpoint-link";
import React, { ReactNode, useEffect } from "react";

import { useAppSelector } from "../app/hook";
import { useSelector } from "react-redux";
import { RootState } from "../app/store";
import env from '@env'

const GQLProvider = ({ children }: { children: ReactNode }) => {
  const { httpHeaders } = useAppSelector((state) => state.auth);
  const { language } = useAppSelector((state) => state.language);
  const auth = useAppSelector((state) => state.auth);
  const facilityUrl = env.VITE_API_FACILITY as string;
  const assetUrl = env.VITE_API_ASSET as string;
  const userUrl = env.VITE_API_USER as string;
  const workSpaceUrl = env.VITE_API_WORKSPACE as string;
  const announcementUrl = env.VITE_API_ANNOUNCEMENT as string;
  const notificationUrl = env.VITE_API_NOTIFICATION as string;
  const employeeUrl = env.VITE_API_EMPLOYEE as string;
  const hasuraUrl = env.VITE_API_HASURA as string;
  const workSpaceId = useSelector((state: RootState) => state.defaultWorkSpace.items.id);
  const siteUrl = env.VITE_API_SITE as string;
  const warehouseUrl = env.VITE_API_WAREHOUSE as string;

  const getHttpConfig = () =>
    new MultiAPILink({
      endpoints: {
        facility: facilityUrl + "graphql",
        asset: assetUrl + "graphql",
        user: userUrl + "graphql",
        site: siteUrl + "graphql",
        workspace: workSpaceUrl + "graphql",
        announcement: announcementUrl + "graphql",
        notification: notificationUrl + "graphql",
        employee: employeeUrl + "graphql",
        warehouse: warehouseUrl + "graphql",
        generalHasura: hasuraUrl + "/v1/graphql",
        generalFacility: facilityUrl + "general-graphql",
        generalAsset: assetUrl + "general-graphql",
        generalUser: userUrl + "general-graphql",
        generalWorkspace: workSpaceUrl + "general-graphql",
        generalAnnouncement: announcementUrl + "general-graphql",
        generalNotification: notificationUrl + "general-graphql",
        generalEmployee: employeeUrl + "general-graphql",
        generalSite : siteUrl + "general-graphql",
        generalWarehouse: warehouseUrl + "general-graphql",

      },
      httpSuffix: "",
      createHttpLink: () => {
        return createHttpLink({
          headers: {
            ...httpHeaders,
            language,
            ...(!!workSpaceId && { workSpaceId: `${workSpaceId}` }),
          },
        });
      },
    });
  let httpConfig = getHttpConfig();
  //UseEffect to catch every change in the ID
  useEffect(() => {
    httpConfig = getHttpConfig();
  }, [workSpaceId]);

  const client = new ApolloClient({
    link: from([httpConfig]),
    cache: new InMemoryCache(),
    defaultOptions: {
      watchQuery: {
        fetchPolicy: "no-cache",
        errorPolicy: "ignore",
      },
      query: {
        fetchPolicy: "no-cache",
        errorPolicy: "all",
      },
    },
  });

  return <ApolloProvider client={client}>{children}</ApolloProvider>;
};
export { GQLProvider };

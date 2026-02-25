import { embedDashboard } from "@superset-ui/embedded-sdk";
import React, { useEffect ,useState} from "react";
import { useGetSupersetTokenQuery } from "../../graphql/queries/user/userGuestToken.hooks";
import { useAppSelector } from "../../app/hook";
import env from '@env'
export const SignumSuperset = ({ sdkId }) => {
  const { items: defaultWorkSpace } = useAppSelector((state) => state.defaultWorkSpace);
  const auth = useAppSelector((state) => state.auth);
  const auth_refId = auth?.auth?.id;
  const auth_userName = auth?.auth?.username;
  const Token_Id = sdkId;
  const {
    data: tokenData,
    loading,
    error,
  } = useGetSupersetTokenQuery({
    variables: {
      getSupersetTokenInput: {
        resources: [
          {
            id: Token_Id,
            type: "dashboard",
          },
        ],
      },
    },
  });
  useEffect(() => {
    const embedDashboardIfNeeded = () => {
      if (tokenData && tokenData.GetSupersetToken && tokenData.GetSupersetToken.token) {
        embedDashboard({
          id: Token_Id,
          supersetDomain: env.VITE_API_SUPERSET_URL,
          mountPoint: document.getElementById("my-superset-container"),
          fetchGuestToken: () => fetchGuestTokenFromBackend(),
          dashboardUiConfig: {
            hideTitle: true,
            filters: {
              expanded: false,
            },
            urlParams: {
              userRefId: auth_refId,
              userName: auth_userName,
              selectedWorkspace : defaultWorkSpace.name
            },
          },
        });
      }
    };

    embedDashboardIfNeeded();

    const container = document.getElementById("my-superset-container");
    if (container && container.children[0]) {
      const childElement = container.children[0];
      childElement.style.width = "100%";
      childElement.style.height = "800px";
      childElement.style.borderColor = "white";
      childElement.setAttribute("frameBorder", 0);
      childElement.setAttribute("backgroundColor", "#F8F9FA");
    }
  }, [tokenData]);

  const fetchGuestTokenFromBackend = async () => {
    if (tokenData && tokenData.GetSupersetToken && tokenData.GetSupersetToken.token) {
      return tokenData.GetSupersetToken.token;
    } else {
      console.error("Token data is not available or has unexpected structure");
      return null;
    }
  };

  if (error) {
    console.error("Error fetching Superset token:", error);
    return <div>Error fetching Superset token. Please try again later.</div>;
  }


  return (
    // <>
    //   {env.VITE_IS_DEVELOPMENT=== "development" &&
    //     (loading ? <SignumLoading /> : <div id="my-superset-container"></div>)}
    // </>
    <div id="my-superset-container"></div>
  );
};

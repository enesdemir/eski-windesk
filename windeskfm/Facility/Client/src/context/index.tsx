import React from "react";
import ToastProvider from "./toast";
import { Helmet } from "react-helmet-async";
import { useAppSelector } from "../app/hook";

export default function ContextProvider(props: any) {
  const { auth } = useAppSelector((state) => state.auth);

  return (
    <>
      <Helmet>
        <title>{auth.realm}</title>
        <meta name="description" content={auth.realm} />
      </Helmet>
      <ToastProvider>{props.children}</ToastProvider>
    </>
  );
}

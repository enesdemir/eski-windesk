import React from "react";

import { Button } from "@mui/material";

import { resetDocument } from "../documents/editor/EditorContext";
import getConfiguration from "../getConfiguration";
import { setEmailTemplateByRedux } from "@/features/emailTemplate/emailTemplateSlice";
import { useAppDispatch, useAppSelector } from "@/app/hook";
import {
  useEmailTemplatesLazyQuery} from "@/graphql/queries/notification/emailTemplate.queries.general.hooks";

export default function SidebarButton({
  href,
  json,
  keyd,
  children,
}: {
  href?: string;
  json?: string;
  keyd?: string;
  children: JSX.Element | string;
}) {
  const dispatch = useAppDispatch();
  const {auth} = useAppSelector((state) => state.auth);
  const {items: {key: activeTemplateKey}} = useAppSelector((state) => state.emailTemplate);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleClick = React.useCallback(async () => {
    if (isLoading || !json) return;
    
    try {
      setIsLoading(true);
      dispatch(setEmailTemplateByRedux({key: keyd} as any));
      resetDocument(getConfiguration(json));
    } catch (error) {
      console.error('Error loading template:', error);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, keyd, json, isLoading]);

  return (
    <Button 
      size="small" 
      onClick={handleClick}
      disabled={isLoading}
      sx={{
        backgroundColor: keyd === activeTemplateKey ? 'primary.main' : 'transparent',
        color: keyd === activeTemplateKey ? 'primary.contrastText' : 'inherit',
        '&:hover': {
          backgroundColor: keyd === activeTemplateKey ? 'primary.dark' : 'rgba(0, 0, 0, 0.04)'
        },
        opacity: isLoading ? 0.7 : 1,
        transition: 'all 0.2s',
        pointerEvents: isLoading ? 'none' : 'auto'
      }}
    >
      {children}
    </Button>
  );
}

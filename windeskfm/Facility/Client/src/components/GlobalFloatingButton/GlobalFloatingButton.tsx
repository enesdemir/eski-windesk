import React from "react";
import { useAppSelector } from "@/app/hook";
import { MenuRole } from "@/Enums/User/user.enum";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { FloatingButton, FloatingOverlayContent } from "@/pages/CallCenter/components/FloatingButton/index";

const GlobalFloatingButton: React.FC = () => {

  return null;
  
  const auth = useAppSelector((state) => state.auth);
  const sessionUserRoles = auth.auth.roles || [];
  const callCenterFlag = useFeatureFlag("call_center_enable");

  const hasCallCenterOperatorRole = sessionUserRoles.some((role: string) => role === MenuRole.CallCenterOperator);

  if (!auth.auth.auth || !hasCallCenterOperatorRole || !callCenterFlag) {
    return null;
  }

  return (
    <FloatingButton 
      buttonIcon="pi pi-phone" 
      onToggle={(isOpen: boolean) => {}}
      keepContentMounted={true} // iframe'i mount edilmiş tut
    >
      <FloatingOverlayContent />
    </FloatingButton>
  );
};

export default GlobalFloatingButton;

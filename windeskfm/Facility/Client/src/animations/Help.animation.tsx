import Lottie from "react-lottie";
import helAnimation from "../lotties/help-anim.json";
import { useTranslation } from "react-i18next";

interface Params {
  containerClassName?: string;
  onClick?: () => void;
}
export const HelpAnimation = ({ containerClassName = "",onClick }: Params) => {
  const { t } = useTranslation(["common"]);

  const defaultOptions = {
    loop: true,
    autoplay: true,
    animationData: helAnimation,
    rendererSettings: {
      preserveAspectRatio: "xMidYMid slice",
    },
  };

  return (
    <div onClick={onClick} className={containerClassName + " help-animation cursor-pointer"} data-pr-tooltip={t("We are here to help you. You can connect us")}>
      <Lottie options={defaultOptions} height={120} width={170} />
    </div>
  );
};

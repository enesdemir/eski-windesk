import { useTranslation } from "react-i18next";
import useToast from "../../../hooks/useToast";
import SatService from "../../../services/sat";

const usePurchaseRequest = ({ setLoading, setRequests,setTotalRecords }: any) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const getRequests = (page:number,load = true) => {
    if (load) {
      setLoading(true);
    }

    SatService.findPurchasings({
      page: page + 1,
      limit: 10,
      orderBy: "ASC",
      orderByColumn: ["createdAt"],
    })
      .then((res) => {
        console.log(res.data);

        let temp = res.data.children?.map((child: any) => ({
          ...child,
        }));
        setRequests(temp);
        setTotalRecords(res.data.totalCount);
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
        setLoading(false);
      });
  };

  return { getRequests };
};

export default usePurchaseRequest;

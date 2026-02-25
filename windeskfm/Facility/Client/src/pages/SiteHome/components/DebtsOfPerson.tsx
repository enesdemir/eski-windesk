import { usePeopleQuery } from "@/graphql/queries/site/people.queries.general.hooks";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

interface UserProps {
  userUid?: string;
}

export const Debts = ({ userUid }: UserProps) => {
  const { t } = useTranslation(["common"]);
  const [debts, setDebts] = useState<any[]>([]);
  const [totalDebt, setTotalDebt] = useState<number>(0);
  const {
    data: debtsData,
    loading: debtsLoading,
    error: debtsError,
  } = usePeopleQuery({
    variables: {
      where: {
        user: {
          userReferenceId: userUid,
        },
      },
    },
  });
  useEffect(() => {
    setDebts(debtsData?.people[0]?.period?.Debt || []);
    setTotalDebt(debtsData?.people[0]?.period?.Debt?.reduce((sum: number, debt: any) => sum + debt.amount, 0) || 0);
  }, [debtsData]);

  return (
    <div className="card">
      <h2 className="text-xl font-bold mb-4">
        {t("Total Debt")}: {totalDebt} ₺
      </h2>
      {debts.length === 0 ? (
        <p>{t("There are no debts to display.")}</p>
      ) : (
        <ul>
          {debts.map((debt: any) => (
            <li key={debt.uid} className="mb-2">
              <div className="font-semibold">{debt.Space[0]?.name || ""}</div>
              <div>
                {t("Amount")}: {debt.amount} ₺
              </div>
              <div>
                {t("Due Date")}: {""}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

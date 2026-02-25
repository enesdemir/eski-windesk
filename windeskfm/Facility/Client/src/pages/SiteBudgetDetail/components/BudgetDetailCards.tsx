import { useTranslation } from "react-i18next";

type BudgetDetailCardsProps = {
  totalBudget?: number | null;
  usedBudget?: number | null;
  remainingBudget?: number | null;
  variance?: number | null;
};

const formatNumber = (val?: number | null) => {
  if (val === null || val === undefined) return "-";
  try {
    return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(val);
  } catch {
    return String(val);
  }
};

const BudgetDetailCards = ({
  totalBudget = 0,
  usedBudget = 0,
  remainingBudget = 0,
  variance = 0,
}: BudgetDetailCardsProps) => {
  const { t } = useTranslation(["common"]);

  return (
    <div className="grid" style={{ marginBottom: "1rem" }}>
      <div className="col-3">
        <div className="card widget-overview-box widget-overview-box-1">
          <div className="flex items-center gap-2 min-w-0">
            <span className="overview-icon">
              <i className="pi pi-wallet"></i>
            </span>
            <span className="overview-title text-sm md:text-base lg:text-lg truncate">{t("Test Sitesi")}</span>
            <div className="day-info ml-auto text-right shrink-0">
              <span className="month text-green-500">{formatNumber(totalBudget)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 min-w-0">2025 Bütçesi</div>
        </div>
      </div>
      <div className="col-3">
        <div className="card widget-overview-box widget-overview-box-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="overview-icon">
              <i className="pi pi-chart-line"></i>
            </span>
            <span className="overview-title text-sm md:text-base lg:text-lg truncate">Ortak Gider Aidat Bütçesi</span>
            <div className="day-info ml-auto text-right shrink-0">
              <span className="month text-green-500">{formatNumber(usedBudget)}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="col-3">
        <div className="card widget-overview-box widget-overview-box-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="overview-icon">
              <i className="pi pi-inbox"></i>
            </span>
            <span className="overview-title text-sm md:text-base lg:text-lg truncate">Yatırım Avans Bütçesi</span>
            <div className="day-info ml-auto text-right shrink-0">
              <span className="month text-green-500">{formatNumber(remainingBudget)}</span>
            </div>
          </div>
        </div>
      </div>{" "}
      <div className="col-3">
        <div className="card widget-overview-box widget-overview-box-4">
          <div className="flex items-center gap-2 min-w-0">
            <span className="overview-icon">
              <i className="pi pi-percentage"></i>
            </span>
            <span className="overview-title text-sm md:text-base lg:text-lg truncate">Diğer Bütçe</span>
            <div className="day-info ml-auto text-right shrink-0">
              <span className="month text-green-500">{formatNumber(variance)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetDetailCards;

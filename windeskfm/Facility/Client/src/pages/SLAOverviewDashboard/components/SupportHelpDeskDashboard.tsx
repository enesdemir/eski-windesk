import React, { useState, useEffect, useRef, useMemo } from "react";
import { Chart } from "primereact/chart";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useTranslation } from "react-i18next";
import moment from "moment";
import { ProgressBar } from "primereact/progressbar";
import "../styles/supportHelpDesk.scss";
import { useAnalytical_HelpDesk_ReportQuery } from "@/graphql/queries/hasura/helpdeskReportData.queries.general.hooks";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { Button } from "primereact/button";

const SupportHelpDeskDashboard = () => {
  const { t } = useTranslation(["common"]);

  const [rootCauseChartData, setRootCauseChartData] = useState({});
  const [rootCauseChartOptions, setRootCauseChartOptions] = useState({});

  const timezone = moment.tz.guess();

  const { data: allhelpdeskReportData, loading: allHelpdeskReportData } = useAnalytical_HelpDesk_ReportQuery({
    variables: {
      where: {},
    },
  });

  const newAllHelpdeskReportData = (res: any) => {
    if (!res?.analytical_HelpDesk_Report.length) return [];
    let helpdeskReport = res?.analytical_HelpDesk_Report;
    return helpdeskReport;
  };

  const memorizedAllHelpdeskReportData = useMemo(
    () => newAllHelpdeskReportData(allhelpdeskReportData),
    [allhelpdeskReportData],
  );

  // <---------1 TODAY NEW REQUEST CARD --------->
  const { data: helpdeskReportTodayNewReqData, loading: todayNewReqLoading } = useAnalytical_HelpDesk_ReportQuery({
    variables: {
      where: {
        Created_Date: {
          _gte: moment().startOf("day").format("YYYY-MM-DD HH:mm:ss"),
          _lte: moment().endOf("day").format("YYYY-MM-DD HH:mm:ss"),
          // _gte: "2025-03-13 00:00:00",
          // _lte: "2025-03-13 23:59:00",
        },
      },
      analyticalHelpDeskReportAggregateWhere2: {
        Created_Date: {
          _gte: moment().startOf("day").format("YYYY-MM-DD HH:mm:ss"),
          _lte: moment().endOf("day").format("YYYY-MM-DD HH:mm:ss"),
          // _gte: "2025-03-13 00:00:00",
          // _lte: "2025-03-13 23:59:00",
        },
      },
    },
  });

  const helpdeskReportTodayNewReqList = (res: any) => {
    if (!res?.analytical_HelpDesk_Report.length) return [];
    let helpdeskReport = res?.analytical_HelpDesk_Report;
    return helpdeskReport;
  };

  const helpdeskReportTodayNewReqCount = (res: any) => {
    let helpdeskReportToday = res?.analytical_HelpDesk_Report_aggregate?.aggregate?.count;
    return helpdeskReportToday;
  };

  const memorizedHelpdeskReportNewReqList = useMemo(
    () => helpdeskReportTodayNewReqList(helpdeskReportTodayNewReqData),
    [helpdeskReportTodayNewReqData],
  );
  const memorizedHelpdeskReportTodayNewReqCount = useMemo(
    () => helpdeskReportTodayNewReqCount(helpdeskReportTodayNewReqData),
    [helpdeskReportTodayNewReqData],
  );
  // <---------------->

  // <---------2 TODAY COMPLETED CARD --------->
  const {
    data: helpdeskReportTodayCompletedReqData,
    loading: todayCompletedLoading,
    error,
  } = useAnalytical_HelpDesk_ReportQuery({
    variables: {
      where: {
        Closed_Date: {
          _gte: moment().startOf("day").format("YYYY-MM-DD HH:mm:ss"),
          _lte: moment().endOf("day").format("YYYY-MM-DD HH:mm:ss"),
        },
      },
      analyticalHelpDeskReportAggregateWhere2: {
        Closed_Date: {
          _gte: moment().startOf("day").format("YYYY-MM-DD HH:mm:ss"),
          _lte: moment().endOf("day").format("YYYY-MM-DD HH:mm:ss"),
        },
      },
    },
  });

  const helpdeskReportTodayCompletedList = (res: any) => {
    if (!res?.analytical_HelpDesk_Report.length) return [];
    let helpdeskReport = res?.analytical_HelpDesk_Report;
    return helpdeskReport;
  };

  const helpdeskReportTodayCompletedCount = (res: any) => {
    let helpdeskReportToday = res?.analytical_HelpDesk_Report_aggregate?.aggregate?.count;
    return helpdeskReportToday;
  };

  const memorizedHelpdeskReportCompletedList = useMemo(
    () => helpdeskReportTodayCompletedList(helpdeskReportTodayCompletedReqData),
    [helpdeskReportTodayCompletedReqData],
  );
  const memorizedHelpdeskReportTodayCopletedCount = useMemo(
    () => helpdeskReportTodayCompletedCount(helpdeskReportTodayCompletedReqData),
    [helpdeskReportTodayCompletedReqData],
  );
  // <---------------->

  // <---------1 MONTH NEW REQUEST CARD --------->

  const { data: helpdeskReportMonthData, loading: monthDataLoading } = useAnalytical_HelpDesk_ReportQuery({
    variables: {
      where: {
        Created_Date: {
          _gte: moment().startOf("month").format("YYYY-MM-DD HH:mm:ss"), // Ayın ilk günü 00:00:00
          _lte: moment().endOf("month").format("YYYY-MM-DD HH:mm:ss"), // Ayın son günü 23:59:59
        },
      },
      analyticalHelpDeskReportAggregateWhere2: {
        Created_Date: {
          _gte: moment().startOf("month").format("YYYY-MM-DD HH:mm:ss"),
          _lte: moment().endOf("month").format("YYYY-MM-DD HH:mm:ss"),
        },
      },
    },
  });

  const helpdeskReportMonthList = (res: any) => {
    if (!res?.analytical_HelpDesk_Report.length) return [];
    let helpdeskReport = res?.analytical_HelpDesk_Report;
    return helpdeskReport;
  };

  const helpdeskReportMonthCount = (res: any) => {
    let helpdeskReportMonth = res?.analytical_HelpDesk_Report_aggregate?.aggregate?.count;
    return helpdeskReportMonth;
  };

  const memorizedHelpdeskReportMonthNewReqList = useMemo(
    () => helpdeskReportMonthList(helpdeskReportMonthData),
    [helpdeskReportMonthData],
  );
  const memorizedHelpdeskReportMonthNewReqCount = useMemo(
    () => helpdeskReportMonthCount(helpdeskReportMonthData),
    [helpdeskReportMonthData],
  );
  // <---------------->

  // <---------2 MONTH COMPLETED CARD --------->
  const { data: helpdeskReportMonthCompletedData, loading: monthCompletedLoading } = useAnalytical_HelpDesk_ReportQuery(
    {
      variables: {
        where: {
          Closed_Date: {
            _gte: moment().startOf("month").format("YYYY-MM-DD HH:mm:ss"),
            _lte: moment().endOf("month").format("YYYY-MM-DD HH:mm:ss"),
          },
        },
        analyticalHelpDeskReportAggregateWhere2: {
          Closed_Date: {
            _gte: moment().startOf("month").format("YYYY-MM-DD HH:mm:ss"),
            _lte: moment().endOf("month").format("YYYY-MM-DD HH:mm:ss"),
          },
        },
      },
    },
  );

  const { data: helpdeskReportMonthCancelledData, loading: monthCancelledLoading } = useAnalytical_HelpDesk_ReportQuery(
    {
      variables: {
        where: {
          State_Type: {
            _eq: "Cancelled",
          },
        },
        analyticalHelpDeskReportAggregateWhere2: {
          State_Type: {
            _eq: "Cancelled",
          },
        },
      },
    },
  );

  const { data: helpdeskReportMonthApprovalData, loading: monthApprovalLoading } = useAnalytical_HelpDesk_ReportQuery({
    variables: {
      where: {
        On_Approval: {
          _eq: 1,
        },
      },
      analyticalHelpDeskReportAggregateWhere2: {
        On_Approval: {
          _eq: 1,
        },
      },
    },
  });

  const helpdeskReportMonthCompletedList = (res: any) => {
    if (!res?.analytical_HelpDesk_Report.length) return [];
    let helpdeskReport = res?.analytical_HelpDesk_Report;
    return helpdeskReport;
  };

  const helpdeskReportMonthCancelledList = (res: any) => {
    if (!res?.analytical_HelpDesk_Report.length) return [];
    let helpdeskReport = res?.analytical_HelpDesk_Report;
    return helpdeskReport;
  };

  const helpdeskReportMonthCompletedCount = (res: any) => {
    let helpdeskReportMonth = res?.analytical_HelpDesk_Report_aggregate?.aggregate?.count;
    return helpdeskReportMonth;
  };

  const helpdeskReportMonthCancelledCount = (res: any) => {
    let helpdeskReportMonth = res?.analytical_HelpDesk_Report_aggregate?.aggregate?.count;
    return helpdeskReportMonth;
  };

  const helpdeskReportMonthApprovalCount = (res: any) => {
    let helpdeskReportMonth = res?.analytical_HelpDesk_Report_aggregate?.aggregate?.count;
    return helpdeskReportMonth;
  };
  const helpdeskReportMonthApprovalList = (res: any) => {
    if (!res?.analytical_HelpDesk_Report.length) return [];
    let helpdeskReport = res?.analytical_HelpDesk_Report;
    return helpdeskReport;
  };

  const memorizedHelpdeskReportMonthCompletedList = useMemo(
    () => helpdeskReportMonthCompletedList(helpdeskReportMonthCompletedData),
    [helpdeskReportMonthCompletedData],
  );
  const memorizedHelpdeskReportMonthCompletedCount = useMemo(
    () => helpdeskReportMonthCompletedCount(helpdeskReportMonthCompletedData),
    [helpdeskReportMonthCompletedData],
  );

  const memorizedHelpdeskReportMonthCancelledCount = useMemo(
    () => helpdeskReportMonthCancelledCount(helpdeskReportMonthCancelledData),
    [helpdeskReportMonthCancelledData],
  );

  const memorizedHelpdeskReportMonthCancelledList = useMemo(
    () => helpdeskReportMonthCancelledList(helpdeskReportMonthCancelledData),
    [helpdeskReportMonthCancelledData],
  );

  const memorizedHelpdeskReportMonthApprovalCount = useMemo(
    () => helpdeskReportMonthApprovalCount(helpdeskReportMonthApprovalData),
    [helpdeskReportMonthApprovalData],
  );

  const memorizedHelpdeskReportMonthApprovalList = useMemo(
    () => helpdeskReportMonthApprovalList(helpdeskReportMonthApprovalData),
    [helpdeskReportMonthApprovalData],
  );

  // <---------------->

  const requestByStatusChartOptions = {
    maintainAspectRatio: false,
    aspectRatio: 0.8,
    plugins: {
      legend: {
        display: true,
      },
    },
    responsive: true,
    hover: {
      mode: "index",
    },
    scales: {
      y: {
        beginAtZero: false, // 0'dan başlama
        suggestedMin: 1, // Minimum 1'den başla
        ticks: {
          stepSize: 1, // Yalnızca tam sayılar kullan
        },
      },
    },
  };

  const [requestByStatusChartData, setRequestByStatusChartData] = useState({});

  // <---------REQUESTS TODAY --------->

  // 0-23 saatleri içeren boş array oluştur
  const newRequests = Array(48).fill(0);
  const completedRequests = Array(48).fill(0);

  // Yarım saatlik zaman dilimlerini oluştur
  const labels = Array.from({ length: 48 }, (_, i) => {
    const hours = String(Math.floor(i / 2)).padStart(2, "0"); // Saat (00-23)
    const minutes = i % 2 === 0 ? "00" : "30"; // Dakika (00 veya 30)
    return `${hours}:${minutes}`;
  });

  // Veriyi işleyerek yarım saat bazında sayımları artır
  memorizedHelpdeskReportNewReqList.forEach((request: any) => {
    const createdDate = request.Created_Date;
    const convertDate = convertToLocalDateTimeFromUTC(createdDate, request.Task_TimeZone); // Timezone

    const parsedDate = moment(convertDate, "DD.MM.YYYY HH:mm");
    const formattedConvertedDate = parsedDate.format("YYYY-MM-DD HH:mm:ss");

    const hour = parseInt(formattedConvertedDate.split(" ")[1].split(":")[0], 10);
    const minute = parseInt(formattedConvertedDate.split(" ")[1].split(":")[1], 10);

    // Yarım saatlik aralıkta doğru indeksi hesapla
    const index = hour * 2 + (minute >= 30 ? 1 : 0);
    newRequests[index]++;
  });

  memorizedHelpdeskReportCompletedList.forEach((request: any) => {
    const closedDate = request.Closed_Date;
    const convertDate = convertToLocalDateTimeFromUTC(closedDate, request.Task_TimeZone); // Timezone

    const parsedDate = moment(convertDate, "DD.MM.YYYY HH:mm");
    const formattedConvertedDate = parsedDate.format("YYYY-MM-DD HH:mm:ss");

    const hour = parseInt(formattedConvertedDate.split(" ")[1].split(":")[0], 10);
    const minute = parseInt(formattedConvertedDate.split(" ")[1].split(":")[1], 10);

    // Yarım saatlik aralıkta doğru indeksi hesapla
    const index = hour * 2 + (minute >= 30 ? 1 : 0);
    completedRequests[index]++;
  });

  // Grafik verisini oluştur
  const requestsTodayData = {
    labels, // 00:00, 00:30, 01:00, 01:30 ... 23:30
    datasets: [
      {
        label: t("New Requests Today"),
        data: newRequests,
        borderDash: [5, 5],
        borderColor: "rgba(75, 192, 192, 1)",
        backgroundColor: "rgba(75, 192, 192, 0.2)",
        fill: false,
      },
      {
        label: t("Completed Requests Today"),
        data: completedRequests,
        borderColor: "rgb(255, 159, 64)",
        backgroundColor: "rgba(255,167,38,0.2)",
        fill: true,
      },
    ],
  };

  const requestsTodayOptions = {
    plugins: {
      legend: {
        display: true, //label 'Bugün'ü gizledi'
      },
    },
    scales: {
      y: {
        beginAtZero: false, // 0'dan başlama
        suggestedMin: 1, // Minimum 1'den başla
        ticks: {
          stepSize: 1, // Yalnızca tam sayılar kullan
        },
      },
    },
  };
  // <---------------->

  // <---------REQUESTS MONTH --------->

  const daysInMonth = 31;
  const newRequestsPerDay = Array(daysInMonth).fill(0);
  const completedRequestsPerDay = Array(daysInMonth).fill(0);
  const cancelledRequestsPerDay = Array(daysInMonth).fill(0);
  const approvalRequestsPerDay = Array(daysInMonth).fill(0);

  // Veriyi işleyerek gün bazında toplama işlemi
  memorizedHelpdeskReportMonthNewReqList.forEach((request: any) => {
    const createdDate = request.Created_Date;
    const convertDate = convertToLocalDateTimeFromUTC(createdDate, "Turkey"); //timezone ????
    const parsedDate = moment(convertDate, "DD.MM.YYYY HH:mm");
    const formattedConvertedDate = parsedDate.format("YYYY-MM-DD HH:mm:ss");

    const day = parseInt(formattedConvertedDate.split(" ")[0].split("-")[2], 10) - 1; // Günü al (0 indexli)
    newRequestsPerDay[day]++;
  });

  memorizedHelpdeskReportMonthCompletedList.forEach((request: any) => {
    const closedDate = request.Closed_Date;
    const convertDate = convertToLocalDateTimeFromUTC(closedDate, "Turkey"); //timezone ????
    const parsedDate = moment(convertDate, "DD.MM.YYYY HH:mm");
    const formattedConvertedDate = parsedDate.format("YYYY-MM-DD HH:mm:ss");

    const day = parseInt(formattedConvertedDate.split(" ")[0].split("-")[2], 10) - 1;
    completedRequestsPerDay[day]++;
  });

  memorizedHelpdeskReportMonthCancelledList.forEach((request: any) => {
    const closedDate = request.Closed_Date;
    const convertDate = convertToLocalDateTimeFromUTC(closedDate, "Turkey"); //timezone ????
    const parsedDate = moment(convertDate, "DD.MM.YYYY HH:mm");
    const formattedConvertedDate = parsedDate.format("YYYY-MM-DD HH:mm:ss");

    const day = parseInt(formattedConvertedDate.split(" ")[0].split("-")[2], 10) - 1;
    cancelledRequestsPerDay[day]++;
  });

  memorizedHelpdeskReportMonthApprovalList.forEach((request: any) => {
    const createdDate = request.Created_Date;
    const convertDate = convertToLocalDateTimeFromUTC(createdDate, "Turkey"); //timezone ????
    const parsedDate = moment(convertDate, "DD.MM.YYYY HH:mm");
    const formattedConvertedDate = parsedDate.format("YYYY-MM-DD HH:mm:ss");

    const day = parseInt(formattedConvertedDate.split(" ")[0].split("-")[2], 10) - 1; // Günü al (0 indexli)
    approvalRequestsPerDay[day]++;
  });

  useEffect(() => {
    setRequestByStatusChartData({
      labels: Array.from({ length: daysInMonth }, (_, i) => i + 1),
      datasets: [
        {
          label: t("Open"),
          data: newRequestsPerDay,
          backgroundColor: ["rgba(100, 181, 246, 0.2)"],
          borderColor: ["#64B5F6"],
          borderWidth: 3,
          fill: true,
          tension: 0.4,
        },
      ],
    });
  }, [memorizedHelpdeskReportMonthNewReqList]);

  // Grafiğe uygun format
  const monthRequestsStatusTaskDatas = {
    labels: Array.from({ length: daysInMonth }, (_, i) => i + 1), // Günler 1-31
    datasets: [
      {
        label: t("Open"),
        data: newRequestsPerDay,
        backgroundColor: ["rgba(100, 181, 246, 0.2)"],
        borderColor: ["#64B5F6"],
        borderWidth: 3,
        fill: true,
        tension: 0.4,
      },
      {
        label: t("Completed"),
        data: completedRequestsPerDay,
        backgroundColor: ["rgba(121, 134, 203, 0.2)"],
        borderColor: ["#7986CB"],
        borderWidth: 3,
        fill: true,
        tension: 0.4,
      },
      {
        label: t("Approval"),
        data: approvalRequestsPerDay,
        backgroundColor: ["rgba(178, 223, 219, 0.5)"],
        borderColor: ["#B2DFDB"],
        borderWidth: 3,
        fill: true,
        tension: 0.4,
      },
      {
        label: t("Cancelled"),
        data: cancelledRequestsPerDay,
        backgroundColor: ["rgba(178, 247, 250, 0.5)"],
        borderColor: ["#B2EBF2"],
        borderWidth: 3,
        fill: true,
        tension: 0.4,
      },
    ],
  };
  // <---------------->

  const refreshDataset = (event: any) => {
    const filteredData = monthRequestsStatusTaskDatas.datasets.find((data) => {
      return data.label === event.currentTarget.getAttribute("data-label");
    });

    setRequestByStatusChartData({ labels: monthRequestsStatusTaskDatas.labels, datasets: [filteredData] });
  };

  const onOrderTabClick = (event: any) => {
    refreshDataset(event);
  };

  const bodyTemplate = (data: any, props: any) => {
    return (
      <>
        <span className="p-column-title">{props.header}</span>
        {data[props.field]}
      </>
    );
  };

  const groupedData = Object.values(
    memorizedHelpdeskReportNewReqList.reduce((acc: any, item: any) => {
      if (!acc[item.CAT4]) {
        acc[item.CAT4] = { title: item.CAT4, value: 0 };
      }
      acc[item.CAT4].value++;
      return acc;
    }, {}),
  )
    .sort((a: any, b: any) => b.value - a.value)
    .slice(0, 10);

  const totalValue = groupedData.reduce((sum: any, item: any) => sum + item.value, 0);

  // <---------ROOT CAUSE CHART --------->

  const rootCauseGroupData = memorizedAllHelpdeskReportData.reduce(
    (acc: any, item: any) => {
      const cause = item.RootCause ?? t("UNKNOWN"); // Null veya undefined ise "UNKNOWN" olarak kabul et

      const index = acc.labels.indexOf(cause);
      if (index === -1) {
        acc.labels.push(cause);
        acc.data.push(1);
      } else {
        acc.data[index] += 1;
      }
      return acc;
    },
    { labels: [], data: [] },
  );

  const colors = [
    { bg: "rgba(255, 159, 64, 0.2)", border: "rgb(255, 159, 64)" },
    { bg: "rgba(75, 192, 192, 0.2)", border: "rgb(75, 192, 192)" },
    { bg: "rgba(54, 162, 235, 0.2)", border: "rgb(54, 162, 235)" },
    { bg: "rgba(153, 102, 255, 0.2)", border: "rgb(153, 102, 255)" },
    { bg: "rgba(255, 206, 86, 0.2)", border: "rgb(255, 206, 86)" },
    { bg: "rgba(255, 99, 132, 0.2)", border: "rgb(255, 99, 132)" },
    { bg: "rgba(231, 233, 237, 0.2)", border: "rgb(231, 233, 237)" },
    { bg: "rgba(201, 203, 207, 0.2)", border: "rgb(201, 203, 207)" },
    { bg: "rgba(102, 204, 153, 0.2)", border: "rgb(102, 204, 153)" },
    { bg: "rgba(204, 102, 153, 0.2)", border: "rgb(204, 102, 153)" },
  ];

  const getRandomColors = (count: any) => {
    const shuffledColors = [...colors].sort(() => Math.random() - 0.5); // Renkleri karıştır
    return {
      backgroundColor: shuffledColors.slice(0, count).map((c) => c.bg),
      borderColor: shuffledColors.slice(0, count).map((c) => c.border),
    };
  };

  // Chart verisi için renkleri dinamik olarak oluştur
  const colorData = getRandomColors(rootCauseGroupData?.data.length || 0);

  useEffect(() => {
    const rootCauseData = {
      labels: rootCauseGroupData?.labels,
      datasets: [
        {
          label: t("Count"),
          data: rootCauseGroupData?.data,
          backgroundColor: colorData.backgroundColor,
          borderColor: colorData.borderColor,
          borderWidth: 1,
        },
      ],
    };
    const rootCauseOptions = {
      aspectRatio: 1.47,

      scales: {
        y: {
          beginAtZero: true,
        },
      },
    };

    setRootCauseChartData(rootCauseData);
    setRootCauseChartOptions(rootCauseOptions);
  }, [memorizedHelpdeskReportMonthNewReqList]);

  // <---------------->

  // <---------Requests by Services --------->

  // NOT:
  // CAT1 -> service
  // CAT2 -> type
  // CAT3 -> subject
  // CAT4 -> event

  const dummyTestData = [
    { CAT1: "A1", status: "alarm" },
    { CAT1: "A1", status: "alarm" },
    { CAT1: "A1", status: "safe" },
    { CAT1: "A2", status: "safe" },
    { CAT1: "A2", status: "critical" },
    { CAT1: "A2", status: "safe" },
    { CAT1: null, status: "alarm" },
    { CAT1: "A3", status: null },
    { CAT1: "A3", status: "critical" },
    { CAT1: undefined, status: "critical" },
    { CAT1: "A1", status: undefined },
  ];

  // const groupedRequestsServiceData = dummyTestData.reduce((acc: any, { CAT1, status }) => {
  const groupedRequestsServiceData = memorizedAllHelpdeskReportData.reduce((acc: any, { CAT1, status }: any) => {
    // CAT1 veya status null ya da undefined ise "UNKNOWN" olarak kabul et
    const groupName = CAT1 ?? "UNKNOWN";
    const statusType = status ?? "UNKNOWN";

    // Eğer CAT1 zaten gruplandıysa, status türünü artır
    if (!acc[groupName]) {
      acc[groupName] = { name: groupName, alarm: 0, safe: 0, critical: 0, unknown: 0 };
    }

    // Status değerine göre sayıları artır
    if (statusType === "ALARM") {
      acc[groupName].alarm += 1;
    } else if (statusType === "SAFE") {
      acc[groupName].safe += 1;
    } else if (statusType === "CRITICAL") {
      acc[groupName].critical += 1;
    } else {
      acc[groupName].unknown += 1; // "UNKNOWN" statüsünü de sayıyoruz
    }

    return acc;
  }, {});

  const newRequestsServiceDataData = Object.values(groupedRequestsServiceData);

  const totalTemplate = (data: any) => {
    return (
      <>
        <span className="p-column-title">{t("Total")}</span>
        {data.alarm + data.critical + data.safe}
      </>
    );
  };
  // <---------------->

  return (
    <div className="layout-dashboard">
      <div className="w-full pb-2" style={{ textAlign: "right" }}>
        <Button icon="pi pi-refresh" rounded text raised onClick={() => window.location.reload()}></Button>
      </div>
      <div className="grid">
        <div className="col-12 md:col-6 xl:col-3">
          <div className="card grid-nogutter widget-overview-box widget-overview-box-1">
            <span className="overview-icon">
              <i className="pi pi-calendar"></i>
            </span>
            <span className="overview-title text-sm md:text-base lg:text-lg">{t("Today")}</span>
            <div className="grid overview-detail">
              <div className="col-6">
                <div className="overview-number">
                  {memorizedHelpdeskReportTodayNewReqCount ? memorizedHelpdeskReportTodayNewReqCount : "-"}
                </div>
                <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("New Requests")}</div>
              </div>
              <div className="col-6">
                <div className="overview-number">
                  {memorizedHelpdeskReportTodayCopletedCount ? memorizedHelpdeskReportTodayCopletedCount : "-"}
                </div>
                <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Completed Requests")}</div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 md:col-6 xl:col-3">
          <div className="card grid-nogutter widget-overview-box widget-overview-box-2">
            <span className="overview-icon">
              <i className="pi pi-building"></i>
            </span>
            <span className="overview-title text-sm md:text-base lg:text-lg">{t("SLA Success")}</span>
            <div className="grid overview-detail">
              <div className="col-6">
                <div className="overview-number">98,55%</div>
                <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Response SLA")}</div>
              </div>
              <div className="col-6">
                <div className="overview-number">97,63%</div>
                <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Fix SLA")}</div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 md:col-6 xl:col-3">
          <div className="card grid-nogutter widget-overview-box widget-overview-box-3">
            <span className="overview-icon">
              <i className="pi pi-users"></i>
            </span>
            <span className="overview-title text-sm md:text-base lg:text-lg">{t("This Month")}</span>
            <div className="grid overview-detail">
              <div className="col-6">
                <div className="overview-number">
                  {memorizedHelpdeskReportMonthNewReqCount ? memorizedHelpdeskReportMonthNewReqCount : "-"}
                </div>
                <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("New Requests")}</div>
              </div>
              <div className="col-6">
                <div className="overview-number">
                  {memorizedHelpdeskReportMonthCompletedCount ? memorizedHelpdeskReportMonthCompletedCount : "-"}
                </div>
                <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Completed Requests")}</div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 md:col-6 xl:col-3">
          <div className="card grid-nogutter widget-overview-box widget-overview-box-4">
            <span className="overview-icon">
              <i className="pi pi-comment"></i>
            </span>
            <span className="overview-title text-sm md:text-base lg:text-lg">{t("This Month")}</span>
            <div className="grid overview-detail">
              <div className="col-6">
                <div className="overview-number">66,67 %</div>
                <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Response SLA")}</div>
              </div>
              <div className="col-6">
                <div className="overview-number">82,35%</div>
                <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("Fix SLA")}</div>
              </div>
            </div>
          </div>
        </div>

        {/* <div className="col-12 ">
          <div className="App">
            <h1>Frame</h1>
            <Iframe iframe={demos["site1"]} allow="autoplay" />,
          </div>
        </div> */}

        {/* <div className="card" style={{marginLeft:"7em" , marginTop:"1em", marginBottom:"1em"}}>
          <h4>Takım Arkadaşlarımız</h4>
          <ul className="widget-person-list">
            <li>
              <div className="person-item">
                <img
                  src="assets/demo/images/avatar/amyelsner.png"
                  alt="diamond-layout"
                />
                <div className="person-info">
                  <div className="person-name">Amy Elsner</div>
                  <div className="person-subtext">Accounting</div>
                </div>
              </div>
              <div className="person-actions">
                <Button
                  type="button"
                  className="p-button-rounded p-button-success"
                  icon="pi pi-envelope"
                ></Button>
                <Button
                  type="button"
                  className="p-button-rounded p-button-warning"
                  icon="pi pi-cog"
                ></Button>
              </div>
            </li>
            <li>
              <div className="person-item">
                <img
                  src="assets/demo/images/avatar/annafali.png"
                  alt="diamond-layout"
                />
                <div className="person-info">
                  <div className="person-name">Anna Fali</div>
                  <div className="person-subtext">Procurement</div>
                </div>
              </div>
              <div className="person-actions">
                <Button
                  type="button"
                  className="p-button-rounded p-button-success"
                  icon="pi pi-envelope"
                ></Button>
                <Button
                  type="button"
                  className="p-button-rounded p-button-warning"
                  icon="pi pi-cog"
                ></Button>
              </div>
            </li>
            <li>
              <div className="person-item">
                <img
                  src="assets/demo/images/avatar/bernardodominic.png"
                  alt="diamond-layout"
                />
                <div className="person-info">
                  <div className="person-name">Bernardo Dominic</div>
                  <div className="person-subtext">Finance</div>
                </div>
              </div>
              <div className="person-actions">
                <Button
                  type="button"
                  className="p-button-rounded p-button-success"
                  icon="pi pi-envelope"
                ></Button>
                <Button
                  type="button"
                  className="p-button-rounded p-button-warning"
                  icon="pi pi-cog"
                ></Button>
              </div>
            </li>
            <li>
              <div className="person-item">
                <img
                  src="assets/demo/images/avatar/ivanmagalhaes.png"
                  alt="diamond-layout"
                />
                <div className="person-info">
                  <div className="person-name">Ivan Magalhaes</div>
                  <div className="person-subtext">Sales</div>
                </div>
              </div>
              <div className="person-actions">
                <Button
                  type="button"
                  className="p-button-rounded p-button-success"
                  icon="pi pi-envelope"
                ></Button>
                <Button
                  type="button"
                  className="p-button-rounded p-button-warning"
                  icon="pi pi-cog"
                ></Button>
              </div>
            </li>
            <li>
              <div className="person-item">
                <img
                  src="assets/demo/images/avatar/xuxuefeng.png"
                  alt="diamond-layout"
                />
                <div className="person-info">
                  <div className="person-name">Xuxue Feng</div>
                  <div className="person-subtext">Management</div>
                </div>
              </div>
              <div className="person-actions">
                <Button
                  type="button"
                  className="p-button-rounded p-button-success"
                  icon="pi pi-envelope"
                ></Button>
                <Button
                  type="button"
                  className="p-button-rounded p-button-warning"
                  icon="pi pi-cog"
                ></Button>
              </div>
            </li>
          </ul>
        </div> */}
      </div>
      <div className="grid">
        <div className="col-12 md:col-12 xl:col-6">
          <div className="card h-full">
            <div className="card-header mt-10">
              <h4>{t("Requests Today")}</h4>
            </div>
            <div className="grid align-items-center">
              <div className="col-12">
                <Chart type="line" data={requestsTodayData} options={requestsTodayOptions} id="req-today-chart" />
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 md:col-12 xl:col-6">
          <div className="card grid-nogutter orders">
            <div className="card-header mt-10">
              <h4>{t("Requests by Status")}</h4>
              {/* <div style={{ textAlign: "right" }}>{t("Today")}</div> */}
              {/* <Menu id="orders-button" popup model={items} ref={menuRef} appendTo={document.body}></Menu>
              <Button
                type="button"
                icon="pi pi-search"
                className="p-button-text p-button-secondary"
                onClick={menuToggle}
                aria-controls="orders-button"
                aria-haspopup="true"
              ></Button> */}
            </div>

            <div className="grid">
              <div className="col-12 pb-0">
                <div id="order-tabs-container" className="grid order-tabs">
                  <div
                    className="order-tab order-tab-new col-6 md:col-3"
                    onClick={onOrderTabClick}
                    data-label={t("Open")}
                    data-index="0"
                    data-stroke="#BBDEFB"
                    data-fill="rgba(100, 181, 246, 0.2)"
                  >
                    <i className="pi pi-plus-circle"></i>
                    <span className="order-label">{t("Open")}</span>
                    <i className="stat-detail-icon icon-arrow-right-circle"></i>
                    <img src="/assets/demo/images/dashboard/graph-new.svg" alt="order" />
                  </div>
                  <div
                    className="order-tab order-tab-completed col-6 md:col-3"
                    onClick={onOrderTabClick}
                    data-label={t("Completed")}
                    data-index="1"
                    data-stroke="#C5CAE9"
                    data-fill="rgba(121, 134, 203, 0.2)"
                  >
                    <i className="pi pi-check-circle"></i>
                    <span className="order-label">{t("completed")}</span>
                    <i className="stat-detail-icon icon-arrow-right-circle"></i>
                    <img src="/assets/demo/images/dashboard/graph-completed.svg" alt="order" />
                  </div>
                  <div
                    className="order-tab order-tab-refunded col-6 md:col-3"
                    onClick={onOrderTabClick}
                    data-label={t("Approval")}
                    data-index="2"
                    data-stroke="#B2DFDB"
                    data-fill="rgba(224, 242, 241, 0.5)"
                  >
                    <i className="pi pi-refresh"></i>
                    <span className="order-label">{t("Approval")}</span>
                    <i className="stat-detail-icon icon-arrow-right-circle"></i>
                    <img src="/assets/demo/images/dashboard/graph-refunded.svg" alt="order" />
                  </div>
                  <div
                    className="order-tab order-tab-cancelled col-6 md:col-3"
                    onClick={onOrderTabClick}
                    data-label={t("Cancelled")}
                    data-index="3"
                    data-stroke="#B2EBF2"
                    data-fill="rgba(224, 247, 250, 0.5)"
                  >
                    <i className="pi pi-times-circle"></i>
                    <span className="order-label">{t("Cancelled")}</span>
                    <i className="stat-detail-icon icon-arrow-right-circle"></i>
                    <img src="/assets/demo/images/dashboard/graph-cancelled.svg" alt="order" />
                  </div>
                </div>
              </div>
              <div className="col-12 pt-0">
                <div className="overview-chart">
                  <Chart
                    // ref={chartRef}
                    type="line"
                    data={requestByStatusChartData}
                    options={requestByStatusChartOptions}
                    id="order-chart"
                  ></Chart>
                  {/* <Chart type="line" data={data} options={options} /> */}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* <div className="col-12 md:col-12 xl:col-6">
          <div className="card">
            <h4>{t("Currently On-Site Staff")}</h4>
            <ul className="widget-person-list">
              {dashboardData?.dashboard?.onSiteStaff?.map((staff: any, i: any) => (
                <li key={i}>
                  <div className="person-item">
                    <img src={staff.image} alt="diamond-layout" />
                    <div className="person-info">
                      <div className="person-name">{staff.name}</div>
                      <div className="person-subtext">{staff.role}</div>
                    </div>
                  </div>
                  <div className="person-actions">
                    <Button type="button" className="p-button-rounded p-button-success" icon="pi pi-envelope"></Button>
                    <Button type="button" className="p-button-rounded p-button-warning" icon="pi pi-cog"></Button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div> */}
      </div>
      {/* 
      <div className="grid">
        <div className="col-12 md:col-12 xl:col-6">
          <div className="card grid-nogutter orders">
            <div className="grid">
              {dashboardData?.dashboard?.spaceCategories?.map((item, i) => (
                <div className="col-12 md:col-6 lg:col-6" key={i}>
                  <div
                    className="surface-0 shadow-2 p-3 border-1 border-50 border-round"
                    style={{ width: "100%", height: "10rem" }}
                  >
                    <div className="flex">
                      <div
                        className="flex align-items-center justify-content-center"
                        style={{ width: "2.5rem", height: "2.5rem", borderRadius: "50%", backgroundColor: "#85a1e180" }}
                      >
                        <i className="pi pi-arrow-right text-xl" style={{ color: "white" }}></i>
                      </div>
                      <div className="pl-5">
                        <div className="text-900 font-medium text-xl">{t(`${item?.name}`)}</div>
                        <span className="block text-500 font-medium mb-3">{t(`${item?.type}`)}</span>
                      </div>
                    </div>
                    <span className="text-500"> {t("Occupancy")}: </span>
                    <span className="text-green-500 font-medium">
                      {item?.quite} / {item?.total}{" "}
                    </span>

                    <ProgressBar value={item.quite} displayValueTemplate={valueTemplate}></ProgressBar>

                    <div className="flex align-items-center mt-5">
                      {Array.from({ length: 10 }, (_, index) => (
                        <div
                          key={index}
                          className={`bar ${index < (item.quite / item.total) * 10 ? "filled" : ""}`}
                          style={{
                            width: "6%", // Her bir şeridin genişliği
                            height: "0.5rem", // Şeridin yüksekliği
                            backgroundColor: index < (item.quite / item.total) * 10 ? "#85A1E1" : "lightgray",
                            marginRight: "0.2rem",
                            borderRadius: 5,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="col-12 md:col-12 xl:col-6">
          <div className="card " style={{ width: "100%", height: "37.5rem" }}>
            <div className="card-header">
              <h4>{t("Recent Reservations")}</h4>
              <Dropdown
                options={orderWeek}
                value={selectedOrderWeek}
                optionLabel="name"
                onChange={recentSales}
                className="dashbard-demo-dropdown"
              ></Dropdown>
            </div>

            <p>{t("Your reservation activity over time")}</p>

            <DataTable
              value={dashboardData?.dashboard?.recentReservations}
              paginator
              rows={10}
              className="p-datatable-products"
              style={{ height: "27rem", overflowY: "auto" }} // Yükseklik ve kaydırma eklendi
            >
              <Column field="room" header={t("Space")} sortable body={bodyTemplate}></Column>
              <Column field="reservedBy" header={t("Reserved By")} sortable body={bodyTemplate}></Column>
              <Column field="startDate" header={t("Start Date")} sortable body={startDateTemplate}></Column>
              <Column field="endDate" header={t("End Date")} sortable body={endDateTemplate}></Column>
              <Column field="status" header={t("Status")} sortable body={statusBodyTemplate}></Column>
              <Column
                bodyStyle={{ textAlign: "center", justifyContent: "center" }}
                body={() => <Button type="button" icon="pi pi-search"></Button>}
              ></Column>
            </DataTable>
          </div>
        </div>
      </div> */}

      <div className="grid">
        <div className="col-12 md:col-12 xl:col-6">
          <div className="card widget-tasks h-full">
            <h4>{t("Trend Topics Today")}</h4>
            {/* <p>Bekleyen görevlerinize genel bir bakış.</p> */}

            {memorizedHelpdeskReportNewReqList.length ? (
              <div>
                {groupedData.map((item: any, index: any) => {
                  const percentage = ((item?.value / totalValue) * 100).toFixed(1); // Yüzde hesapla ve 1 ondalık basamakla göster
                  return (
                    <div key={index} className={`task task-${index + 1}`}>
                      <div className="task-name">
                        <span>{item?.title}</span> ({item?.value})
                      </div>
                      <ProgressBar
                        className="task-progress"
                        style={{ height: "1rem", fontSize: "12px" }}
                        value={percentage}
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div>
                <p>{t("There is no data to display")}</p>
              </div>
            )}
          </div>

          {/* <div className="card">
            <h4>Best Sellers</h4>
            <p>Most popular products from your collection.</p>

            <ul className="widget-image-list">
              <li>
                <span>Product</span>
                <span>Sales</span>
              </li>
              <li>
                <span>
                  <img src="/assets/demo/images/product/bamboo-watch.jpg" alt="diamond-layout" />
                  <span>Bamboo Watch</span>
                </span>
                <span className="listitem-value">82</span>
              </li>
              <li>
                <span>
                  <img src="/assets/demo/images/product/blue-band.jpg" alt="diamond-layout" />
                  <span>Blue Band</span>
                </span>
                <span className="listitem-value">75</span>
              </li>
              <li>
                <span>
                  <img src="/assets/demo/images/product/game-controller.jpg" alt="diamond-layout" />
                  <span>Game Controller</span>
                </span>
                <span className="listitem-value">64</span>
              </li>
              <li>
                <span>
                  <img src="/assets/demo/images/product/lime-band.jpg" alt="diamond-layout" />
                  <span>Lime Band</span>
                </span>
                <span className="listitem-value">62</span>
              </li>
              <li>
                <span>
                  <img src="/assets/demo/images/product/gold-phone-case.jpg" alt="diamond-layout" />
                  <span>Phone Case</span>
                </span>
                <span className="listitem-value">55</span>
              </li>
              <li>
                <span>
                  <img src="/assets/demo/images/product/green-t-shirt.jpg" alt="diamond-layout" />
                  <span>Green T-Shirt</span>
                </span>
                <span className="listitem-value">48</span>
              </li>
              <li>
                <span>
                  <img src="/assets/demo/images/product/purple-t-shirt.jpg" alt="diamond-layout" />
                  <span>Purple T-Shirt</span>
                </span>
                <span className="listitem-value">32</span>
              </li>
            </ul>
          </div> */}
        </div>

        <div className="col-12 md:col-12 xl:col-6">
          <div className="card">
            <h4>{t("Requests by Root Cause")}</h4>
            <Chart type="bar" data={rootCauseChartData} options={rootCauseChartOptions} />
            {/* <div className="revenue-chart-container">
              <div className="flex justify-content-center">
                <div className="col-6">
                  <Chart
                    // className="w-full md:w-30rem"
                    style={{ width: "70%" }}
                    type="pie"
                    id="revenue-chart"
                    data={revenueChart}
                    options={revenueChartOptions}
                  ></Chart>
                </div>

                <div className="col-6">
                  <Chart
                    // className="w-full md:w-30rem"
                    style={{ position: "relative", width: "70%" }}
                    type="pie"
                    id="revenue-chart"
                    data={newPieChart}
                    options={revenueChartOptions}
                  ></Chart>
                </div>
              </div>
            </div> */}
          </div>

          {/*<div className="card">*/}
          {/*  <h4>Team Members</h4>*/}
          {/*  <ul className="widget-person-list">*/}
          {/*    <li>*/}
          {/*      <div className="person-item">*/}
          {/*        <img*/}
          {/*          src="assets/demo/images/avatar/amyelsner.png"*/}
          {/*          alt="diamond-layout"*/}
          {/*        />*/}
          {/*        <div className="person-info">*/}
          {/*          <div className="person-name">Amy Elsner</div>*/}
          {/*          <div className="person-subtext">Accounting</div>*/}
          {/*        </div>*/}
          {/*      </div>*/}
          {/*      <div className="person-actions">*/}
          {/*        <Button*/}
          {/*          type="button"*/}
          {/*          className="p-button-rounded p-button-success"*/}
          {/*          icon="pi pi-envelope"*/}
          {/*        ></Button>*/}
          {/*        <Button*/}
          {/*          type="button"*/}
          {/*          className="p-button-rounded p-button-warning"*/}
          {/*          icon="pi pi-cog"*/}
          {/*        ></Button>*/}
          {/*      </div>*/}
          {/*    </li>*/}
          {/*    <li>*/}
          {/*      <div className="person-item">*/}
          {/*        <img*/}
          {/*          src="assets/demo/images/avatar/annafali.png"*/}
          {/*          alt="diamond-layout"*/}
          {/*        />*/}
          {/*        <div className="person-info">*/}
          {/*          <div className="person-name">Anna Fali</div>*/}
          {/*          <div className="person-subtext">Procurement</div>*/}
          {/*        </div>*/}
          {/*      </div>*/}
          {/*      <div className="person-actions">*/}
          {/*        <Button*/}
          {/*          type="button"*/}
          {/*          className="p-button-rounded p-button-success"*/}
          {/*          icon="pi pi-envelope"*/}
          {/*        ></Button>*/}
          {/*        <Button*/}
          {/*          type="button"*/}
          {/*          className="p-button-rounded p-button-warning"*/}
          {/*          icon="pi pi-cog"*/}
          {/*        ></Button>*/}
          {/*      </div>*/}
          {/*    </li>*/}
          {/*    <li>*/}
          {/*      <div className="person-item">*/}
          {/*        <img*/}
          {/*          src="assets/demo/images/avatar/bernardodominic.png"*/}
          {/*          alt="diamond-layout"*/}
          {/*        />*/}
          {/*        <div className="person-info">*/}
          {/*          <div className="person-name">Bernardo Dominic</div>*/}
          {/*          <div className="person-subtext">Finance</div>*/}
          {/*        </div>*/}
          {/*      </div>*/}
          {/*      <div className="person-actions">*/}
          {/*        <Button*/}
          {/*          type="button"*/}
          {/*          className="p-button-rounded p-button-success"*/}
          {/*          icon="pi pi-envelope"*/}
          {/*        ></Button>*/}
          {/*        <Button*/}
          {/*          type="button"*/}
          {/*          className="p-button-rounded p-button-warning"*/}
          {/*          icon="pi pi-cog"*/}
          {/*        ></Button>*/}
          {/*      </div>*/}
          {/*    </li>*/}
          {/*    <li>*/}
          {/*      <div className="person-item">*/}
          {/*        <img*/}
          {/*          src="assets/demo/images/avatar/ivanmagalhaes.png"*/}
          {/*          alt="diamond-layout"*/}
          {/*        />*/}
          {/*        <div className="person-info">*/}
          {/*          <div className="person-name">Ivan Magalhaes</div>*/}
          {/*          <div className="person-subtext">Sales</div>*/}
          {/*        </div>*/}
          {/*      </div>*/}
          {/*      <div className="person-actions">*/}
          {/*        <Button*/}
          {/*          type="button"*/}
          {/*          className="p-button-rounded p-button-success"*/}
          {/*          icon="pi pi-envelope"*/}
          {/*        ></Button>*/}
          {/*        <Button*/}
          {/*          type="button"*/}
          {/*          className="p-button-rounded p-button-warning"*/}
          {/*          icon="pi pi-cog"*/}
          {/*        ></Button>*/}
          {/*      </div>*/}
          {/*    </li>*/}
          {/*    <li>*/}
          {/*      <div className="person-item">*/}
          {/*        <img*/}
          {/*          src="assets/demo/images/avatar/xuxuefeng.png"*/}
          {/*          alt="diamond-layout"*/}
          {/*        />*/}
          {/*        <div className="person-info">*/}
          {/*          <div className="person-name">Xuxue Feng</div>*/}
          {/*          <div className="person-subtext">Management</div>*/}
          {/*        </div>*/}
          {/*      </div>*/}
          {/*      <div className="person-actions">*/}
          {/*        <Button*/}
          {/*          type="button"*/}
          {/*          className="p-button-rounded p-button-success"*/}
          {/*          icon="pi pi-envelope"*/}
          {/*        ></Button>*/}
          {/*        <Button*/}
          {/*          type="button"*/}
          {/*          className="p-button-rounded p-button-warning"*/}
          {/*          icon="pi pi-cog"*/}
          {/*        ></Button>*/}
          {/*      </div>*/}
          {/*    </li>*/}
          {/*  </ul>*/}
          {/*</div>*/}
        </div>
      </div>
      <div className="grid">
        <div className="col-12 md:col-12 xl:col-12">
          <div className="card" style={{ width: "100%" }}>
            <div className="card-header">
              <h4>{t("Requests by Services")}</h4>
              {/* <Dropdown
        options={orderWeek}
        value={selectedOrderWeek}
        optionLabel="name"
        // onChange={recentSales}
        className="dashbard-demo-dropdown"
      ></Dropdown> */}
            </div>
            <DataTable value={newRequestsServiceDataData} paginator rows={22} className="p-datatable-products">
              <Column field="name" header={t("Service")} sortable body={bodyTemplate}></Column>
              <Column field="alarm" header={t("Alarm")} sortable body={bodyTemplate}></Column>
              <Column field="critical" header={t("Critical")} sortable body={bodyTemplate}></Column>
              <Column field="safe" header={t("Safe")} sortable body={bodyTemplate}></Column>
              <Column field="total" header={t("Total")} sortable body={totalTemplate}></Column>
            </DataTable>
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(SupportHelpDeskDashboard);

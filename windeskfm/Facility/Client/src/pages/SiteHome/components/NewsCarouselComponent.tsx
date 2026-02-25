import { useAnnouncementsAndNewsQuery } from "@/graphql/queries/site/announcementsAndNews.queries.general.hooks";
import { Button } from "primereact/button";
import { Carousel, CarouselResponsiveOption } from "primereact/carousel";
import { Tag } from "primereact/tag";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

interface News {
  uid: string;
  code: string;
  title: string;
  Document: any;
  content: string;
  category: string;
  quantity: number;
  inventoryStatus: string;
  rating: number;
  isGhost?: boolean;
  createdAt: string;
}

interface CarouselProps {
  selectedSite: any;
}

export const NewsCarouselComponent = ({ selectedSite }: CarouselProps) => {
  const { t } = useTranslation(["common"]);
  const navigate = useNavigate();

  console.log("selectedSite in news carousel:", selectedSite);
  const {
    data: newsData,
    loading: newsDataLoading,
    error: newsDataError,
  } = useAnnouncementsAndNewsQuery({
    variables: {
      where: {
        isDeleted: false,
        type: "News",
        Site_SOME: {
          uid: selectedSite?.uid,
        },
      },
    },
  });

  const newNewsData = (res: any) => {
    if (!res?.announcements.length) return [];

    return res?.announcements;
  };

  const memorizedNewsData = useMemo(() => newNewsData(newsData), [newsData]);

  // Ensure at least 3 items are rendered to prevent stretching when there are fewer cards
  const paddedNewsData: News[] = useMemo(() => {
    const items = (memorizedNewsData as News[]) || [];
    const minVisible = 3;
    const needed = Math.max(0, minVisible - items.length);
    if (needed === 0) return items;
    const ghosts: News[] = Array.from({ length: needed }, (_, index) => ({
      uid: `ghost-${index}`,
      code: "",
      title: "",
      Document: [],
      content: "",
      category: "",
      quantity: 0,
      inventoryStatus: "",
      rating: 0,
      isGhost: true,
      createdAt: "",
    }));
    return [...items, ...ghosts];
  }, [memorizedNewsData]);

  const responsiveOptions: CarouselResponsiveOption[] = [
    {
      breakpoint: "1400px",
      numVisible: 2,
      numScroll: 1,
    },
    {
      breakpoint: "1199px",
      numVisible: 3,
      numScroll: 1,
    },
    {
      breakpoint: "767px",
      numVisible: 2,
      numScroll: 1,
    },
    {
      breakpoint: "575px",
      numVisible: 1,
      numScroll: 1,
    },
  ];

  const getSeverity = (news: News) => {
    switch (news.inventoryStatus) {
      case "INSTOCK":
        return "success";

      case "LOWSTOCK":
        return "warning";

      case "OUTOFSTOCK":
        return "danger";

      default:
        return null;
    }
  };

  const handleCardClick = (newsId: string) => {
    console.log("newss");
    navigate(`/news/${newsId}`);
  };

  const formatDate = (value?: string | Date | null) => {
    if (!value) return "-";
    try {
      const d = typeof value === "string" ? new Date(value) : value;
      return new Intl.DateTimeFormat("tr-TR", {
        year: "numeric",
        month: "long",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).format(d);
    } catch {
      return "-";
    }
  };

  const productTemplate = (news: News) => {
    const imgSrc = news?.Document?.[0]?.url
      ? news?.Document?.[0]?.url
      : "/assets/layout/images/pages/landing/placeholders/placeholder-templates.jpg";

    return (
      <div
        className="border-1 surface-border border-round m-2"
        onClick={() => handleCardClick(news.uid)}
        style={{ minHeight: "250px", visibility: news?.isGhost ? "hidden" : "visible" }}
      >
        <div className="mb-2">
          {/* Oranlı (16/9) kapsayıcı: esneme yok, tutarlı görünüm */}
          <div
            className="w-full border-round overflow-hidden shadow-2"
            style={{
              aspectRatio: "16 / 9",
              background: "var(--surface-200)",
            }}
          >
            <img
              src={imgSrc}
              alt={news?.title || "news"}
              loading="lazy"
              decoding="async"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                /* upscaling’i yumuşatmak için */
                imageRendering: "auto",
                display: "block",
              }}
            />
          </div>
        </div>

        <div className="text-center">
          <h6 className="mb-1 font-bold">{news.title}</h6>
        </div>
        <div className="text-center m-0">
          <p style={{ fontSize: "10px", color: "gray" }}>{formatDate(news?.createdAt)}</p>
        </div>
        <div className="m-2">
          <p className="mt-0">
            {news?.content ? (news.content.length > 80 ? news.content.slice(0, 80) + "..." : news.content) : ""}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="card">
      <Carousel
        value={paddedNewsData}
        numVisible={3}
        numScroll={1}
        responsiveOptions={responsiveOptions}
        itemTemplate={productTemplate}
        showIndicators={false}
      />
    </div>
  );
};

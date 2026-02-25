import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { SubscriptionCard, SummaryCard } from "../types";

export const SubscriptionDashboard = () => {
  const { t } = useTranslation(["common"]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Fatura türleri için carousel kartları
  const subscriptionCards: SubscriptionCard[] = [
    {
      title: t("Electricity"),
      icon: "pi-bolt",
      widgetClass: "widget-overview-box-1",
      counts: {
        island: 12,
        building: 8,
        administrativeOffice: 5,
        activeCollection: 25,
      },
    },
    {
      title: t("Water"),
      icon: "pi-tint",
      widgetClass: "widget-overview-box-2",
      counts: {
        island: 15,
        building: 12,
        administrativeOffice: 7,
        activeCollection: 34,
      },
    },
    {
      title: t("Natural Gas"),
      icon: "pi-fire",
      widgetClass: "widget-overview-box-3",
      counts: {
        island: 8,
        building: 6,
        administrativeOffice: 3,
        activeCollection: 17,
      },
    },
    {
      title: t("Telecommunication"),
      icon: "pi-wifi",
      widgetClass: "widget-overview-box-4",
      counts: {
        island: 10,
        building: 15,
        administrativeOffice: 8,
        activeCollection: 33,
      },
    },
    {
      title: t("Other"),
      icon: "pi-ellipsis-h",
      widgetClass: "widget-overview-box-1",
      counts: {
        island: 3,
        building: 2,
        administrativeOffice: 1,
        activeCollection: 6,
      },
    },
  ];

  // Sabit gösterilecek summary kartları
  const summaryCards: SummaryCard[] = [
    {
      title: t("Building Count"),
      subtitle: t("Total Buildings"),
      icon: "pi-building",
      widgetClass: "widget-overview-box-2",
      count: 45,
    },
    {
      title: t("Administrative Office Count"),
      subtitle: t("Total Administrative Offices"),
      icon: "pi-home",
      widgetClass: "widget-overview-box-3",
      count: 18,
    },
  ];

  // Auto-play functionality
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAutoPlaying && subscriptionCards.length > 1) {
      interval = setInterval(() => {
        setCurrentSlide((prev) => (prev === subscriptionCards.length - 1 ? 0 : prev + 1));
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [isAutoPlaying, subscriptionCards.length]);

  const handleDotClick = (index: number) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
  };

  const handlePrevious = () => {
    setCurrentSlide((prev) => (prev === 0 ? subscriptionCards.length - 1 : prev - 1));
    setIsAutoPlaying(false);
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev === subscriptionCards.length - 1 ? 0 : prev + 1));
    setIsAutoPlaying(false);
  };

  const handleCardHover = () => {
    setIsAutoPlaying(false);
  };

  const handleCardLeave = () => {
    setIsAutoPlaying(true);
  };

  // Styles
  const carouselContainerStyle = {
    position: "relative" as const,
    width: "100%",
    display: "flex",
    alignItems: "center",
    overflow: "hidden",
    marginBottom: "1rem",
  };

  const carouselStyle = {
    width: "100%",
    overflow: "hidden",
  };

  const slidesStyle = {
    display: "flex",
    width: `${subscriptionCards.length * 100}%`,
    transform: `translateX(-${currentSlide * (100 / subscriptionCards.length)}%)`,
    transition: "transform 0.3s ease-in-out",
  };

  const slideStyle = {
    width: `${100 / subscriptionCards.length}%`,
    padding: "0 0.5rem",
    flexShrink: 0,
  };

  const navButtonStyle = {
    background: "rgba(255, 255, 255, 0.9)",
    border: "none",
    borderRadius: "50%",
    width: "40px",
    height: "40px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    zIndex: 10,
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
    transition: "all 0.2s ease",
    color: "#333",
    flexShrink: 0,
  };

  const dotsStyle = {
    display: "flex",
    justifyContent: "center",
    marginTop: "1rem",
    gap: "0.5rem",
  };

  const dotStyle = {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    border: "none",
    background: "#d1d5db",
    cursor: "pointer",
    transition: "all 0.2s ease",
  };

  const activeDotStyle = {
    ...dotStyle,
    background: "#667eea",
    transform: "scale(1.2)",
  };

  const countersGridStyle = {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "0.75rem",
    marginTop: "1rem",
  };

  const counterItemStyle = {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    textAlign: "center" as const,
  };

  const counterLabelStyle = {
    fontSize: "0.7rem",
    opacity: 0.8,
    marginBottom: "0.25rem",
    fontWeight: 500,
    lineHeight: 1.2,
    color: "white",
  };

  const counterValueStyle = {
    fontSize: "1.2rem",
    fontWeight: 700,
    color: "white",
  };

  return (
    <div style={{ width: "100%", position: "relative", marginBottom: "2rem" }}>
      {/* Summary Cards - Sabit Gösterilen */}
      <div className="grid" style={{ marginBottom: "1.5rem" }}>
        {summaryCards.map((card, index) => (
          <div key={index} className="col-12 md:col-6">
            <div className={`card grid-nogutter ${card.widgetClass}`} style={{ minHeight: "120px" }}>
              <span className="overview-icon">
                <i className={`pi ${card.icon}`}></i>
              </span>
              <span className="overview-title text-sm">{card.title}</span>
              <span className="overview-subtitle text-xs" style={{ opacity: 0.8 }}>
                {card.subtitle}
              </span>
              <div className="grid overview-detail">
                <div className="col-12">
                  <div className="overview-number">{card.count}</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Subscription Types Carousel */}
      <div style={carouselContainerStyle}>
        <button
          style={{ ...navButtonStyle, marginRight: "1rem", display: subscriptionCards.length > 1 ? "flex" : "none" }}
          onClick={handlePrevious}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "white";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.15)";
            e.currentTarget.style.transform = "scale(1.05)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.9)";
            e.currentTarget.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.1)";
            e.currentTarget.style.transform = "scale(1)";
          }}
        >
          <i className="pi pi-chevron-left"></i>
        </button>

        <div style={carouselStyle}>
          <div style={slidesStyle}>
            {subscriptionCards.map((card, index) => (
              <div key={index} style={slideStyle}>
                <div
                  className={`card grid-nogutter ${card.widgetClass}`}
                  style={{ minHeight: "140px", cursor: "pointer" }}
                  onMouseEnter={handleCardHover}
                  onMouseLeave={handleCardLeave}
                >
                  <span className="overview-icon">
                    <i className={`pi ${card.icon}`}></i>
                  </span>
                  <span className="overview-title text-sm">{card.title}</span>

                  <div style={countersGridStyle}>
                    <div style={counterItemStyle}>
                      <span style={counterLabelStyle}>{t("Island")}</span>
                      <span style={counterValueStyle}>{card.counts.island}</span>
                    </div>
                    <div style={counterItemStyle}>
                      <span style={counterLabelStyle}>{t("Building")}</span>
                      <span style={counterValueStyle}>{card.counts.building}</span>
                    </div>
                    <div style={counterItemStyle}>
                      <span style={counterLabelStyle}>{t("Administrative Office")}</span>
                      <span style={counterValueStyle}>{card.counts.administrativeOffice}</span>
                    </div>
                    <div style={counterItemStyle}>
                      <span style={counterLabelStyle}>{t("Active Collection")}</span>
                      <span style={counterValueStyle}>{card.counts.activeCollection}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          style={{ ...navButtonStyle, marginLeft: "1rem", display: subscriptionCards.length > 1 ? "flex" : "none" }}
          onClick={handleNext}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "white";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.15)";
            e.currentTarget.style.transform = "scale(1.05)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.9)";
            e.currentTarget.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.1)";
            e.currentTarget.style.transform = "scale(1)";
          }}
        >
          <i className="pi pi-chevron-right"></i>
        </button>
      </div>

      {subscriptionCards.length > 1 && (
        <div style={dotsStyle}>
          {subscriptionCards.map((_, index) => (
            <button
              key={index}
              style={index === currentSlide ? activeDotStyle : dotStyle}
              onClick={() => handleDotClick(index)}
              onMouseEnter={(e) => {
                if (index !== currentSlide) {
                  e.currentTarget.style.background = "#9ca3af";
                }
              }}
              onMouseLeave={(e) => {
                if (index !== currentSlide) {
                  e.currentTarget.style.background = "#d1d5db";
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

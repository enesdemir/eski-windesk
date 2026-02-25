import { memo, useRef, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "@/app/hook";
import { useServerTime } from "@/hooks/useServerTime";
import { useCountdown } from "@/hooks/useCountdown";
import "./Countdown.scss";

interface SlaState {
  id: string | number;
  startDate?: string | null;
  endDate?: string | null;
}

interface SubSlaData {
  expectedEndTime: string;
  currentState: SlaState;
  startState: SlaState;
  endState: SlaState;
  blockState: SlaState[];
  timeZone?: string;
}

interface Params {
  memorizedSubSlaData: SubSlaData[] | null;
}

export const Countdown = memo(({ memorizedSubSlaData }: Params) => {
  const language = useAppSelector((state) => state.language.language) as "tr" | "en";
  const { getServerTime } = useServerTime();
  const { t } = useTranslation(["common"]);

  const backgroundColor = useRef("");
  const [showTime, setShowTime] = useState(true);

  const sla = memorizedSubSlaData?.[0] ?? null;
  const expectedEndTime = sla?.expectedEndTime ?? null;

  // Block durumunu kontrol et
  const isBlocked = sla?.blockState?.some((state) => state.id === sla.currentState?.id);

  // Hook çağrısı
  const countdown = useCountdown(
    expectedEndTime,
    getServerTime().toISOString(),
    language,
    isBlocked,
    sla?.currentState?.startDate ?? null,
  );

  useEffect(() => {
    if (!sla) {
      setShowTime(false);
      return;
    }

    const isStarted = sla.startState?.startDate !== null;
    const isFinished = sla.endState?.endDate !== null;

    if (isFinished || !isStarted) {
      setShowTime(false);
      return;
    }

    if (isBlocked) {
      backgroundColor.current = "gray";
      return;
    }

    // Normal durum → arka plan boş
    backgroundColor.current = "";
  }, [memorizedSubSlaData, isBlocked]);

  if (!showTime) return null;

  return (
    <div className="w-10rem">
      <span style={{ color: "black" }} className="text-base font-semibold ml-2">
        {countdown.text}
      </span>

      <span
        className="countdown text-base font-semibold"
        style={{
          backgroundColor: backgroundColor.current,
          color: (() => {
            if (isBlocked && countdown.time.startsWith("-")) {
              return "#ff6b6b";
            }
            if (isBlocked) {
              return "black";
            }
            return countdown.color;
          })(),
        }}
      >
        {countdown.time}
      </span>

      {/* <span className="ml-2">{countdown.format}</span> */}
    </div>
  );
});

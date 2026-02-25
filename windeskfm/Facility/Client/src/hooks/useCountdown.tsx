import { useEffect, useState } from "react";
import moment from "moment";

export function useCountdown(
  targetTime: string | null,
  serverTime: string,
  language: "tr" | "en",
  paused: boolean = false, // block durumunda true
  startDate: string | null = null, // pause durumunda kullanılacak
) {
  const [remainingTime, setRemainingTime] = useState("00:00:00:00");
  const [remainingText, setRemainingText] = useState("");
  const [remainingFormat, setRemainingFormat] = useState("");
  const [color, setColor] = useState("green");

  useEffect(() => {
    if (!targetTime) return;

    const serverStart = moment(serverTime);
    const target = moment.utc(targetTime);
    const initialDiff = target.diff(serverStart); // Başlangıç farkı 
    const startLocal = moment(); // tick başlama zamanı

    function tick() {
      let remaining: number;

      if (paused && startDate) {
        // Block durumunda startDate ile expectedEndTime farkını kullan
        const currentStateStartDate = moment.utc(startDate);
        remaining = target.diff(currentStateStartDate);
      } else if (paused) {
        // startDate yoksa initialDiff kullan
        remaining = initialDiff;
      } else {
        // Normal geri sayım
        remaining = initialDiff - moment().diff(startLocal);
      }

      const duration = moment.duration(Math.abs(remaining));
      let totalSec = Math.floor(duration.asSeconds());

      const days = String(Math.floor(totalSec / 86400)).padStart(2, "0");
      totalSec %= 86400;

      const hours = String(Math.floor(totalSec / 3600)).padStart(2, "0");
      totalSec %= 3600;

      const minutes = String(Math.floor(totalSec / 60)).padStart(2, "0");
      const seconds = String(totalSec % 60).padStart(2, "0");

      const sign = remaining < 0 ? "-" : "";

      setRemainingTime(`${sign}${days}:${hours}:${minutes}:${seconds}`);
      setRemainingText(language === "tr" ? "Kalan Süre" : "Time Left");
      setRemainingFormat(language === "tr" ? "(g:s:d:sn)" : "(d:hh:mm:ss)");

      // Renk değişikliği sadece normal durumda
      if (!paused) setColor(remaining < 0 ? "red" : "green");
    }

    tick(); // ilk çalıştırma
    const interval = setInterval(tick, 1000);

    return () => clearInterval(interval);
  }, [targetTime, serverTime, language, paused, startDate]);

  return {
    time: remainingTime,
    text: remainingText,
    format: remainingFormat,
    color,
  };
}

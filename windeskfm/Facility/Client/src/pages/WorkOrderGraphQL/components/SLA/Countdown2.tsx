import moment from "moment";
import { memo, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import "./Countdown.scss";

interface Params {
  memorizedSubSlaData: any;
}
export const Countdown = memo(({ memorizedSubSlaData }: Params) => {
  const [remainingTime, setRemainingTime] = useState<string>("");

  let finishDate = useRef<any>(new Date());
  let workOutStartDate = useRef<any>();
  let firstWorkTime = useRef<any>();
  let isEarlyStart = useRef<boolean>(false);
  let earlyStartDifference = useRef<any>();

  const { t } = useTranslation(["common"]);

  function calculateFinishDate() {
    finishDate.current = memorizedSubSlaData?.[0]?.finishDate;

    let allWorkingOutHours: any = [];
    memorizedSubSlaData?.[0]?.workingDays.forEach((item: any) => {
      let workingHours = item?.workingHours;
      let workingOutHours = [];
      let workingOutHoursByDay: any = {};

      // Eğer workingHours yoksa, günün tamamı çalışma saatleri dışındadır
      if (workingHours.length === 0) {
        workingOutHours.push({
          startTime: "00:00:00",
          endTime: "23:59:59",
        });
      } else {
        const parseTime = (timeString: string) => {
          let parts = timeString.split(":");
          return {
            hours: parseInt(parts[0]),
            minutes: parseInt(parts[1]),
            seconds: parseInt(parts[2]),
          };
        };

        // Zaman aralıklarını saat cinsine dönüştürün ve startTime'e göre sıralayın
        workingHours.sort((a: any, b: any) => {
          let timeA = parseTime(a.startTime);
          let timeB = parseTime(b.startTime);

          // Saatleri karşılaştırın
          if (timeA.hours !== timeB.hours) {
            return timeA.hours - timeB.hours;
          } else if (timeA.minutes !== timeB.minutes) {
            return timeA.minutes - timeB.minutes;
          } else {
            return timeA.seconds - timeB.seconds;
          }
        });

        if (workingHours?.[0]?.startTime !== "00:00:00") {
          workingOutHours.push({
            startTime: "00:00:00",
            endTime: workingHours?.[0]?.startTime,
          });
        }

        // Çalışma saatleri arasındaki boş zamanları ekle
        for (let i = 0; i < workingHours.length - 1; i++) {
          let currentEndTime = new Date(workingHours[i].endTime);
          let nextStartTime = new Date(workingHours[i + 1].startTime);

          if (currentEndTime.getTime() !== nextStartTime.getTime()) {
            workingOutHours.push({
              startTime: workingHours[i].endTime,
              endTime: workingHours[i + 1].startTime,
            });
          }
        }

        // Son çalışma saatinden sonraki zamanı ekle
        workingOutHours.push({
          startTime: workingHours?.[workingHours.length - 1]?.endTime,
          endTime: "23:59:59",
        });
      }
      workingOutHoursByDay[item.code] = workingOutHours;
      allWorkingOutHours.push(workingOutHoursByDay);
    });

    ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    let firstDate: any = new Date(memorizedSubSlaData?.[0]?.startState?.startDate);
    let secondDate: any = new Date();

    // GMT+3'e göre saatleri güncelle
    //firstDate.setHours(firstDate.getHours() + 3);
    //secondDate.setHours(secondDate.getHours() + 3);

    let totalTime = 0;

    // İki tarih arasındaki günleri bul
    let currentDate = new Date(firstDate);
    let endDate = new Date(secondDate);
    while (currentDate <= endDate) {
      let dayOfWeek = currentDate.toLocaleDateString("en", { weekday: "long" }).toLowerCase();

      // İlgili günün iş saatlerini kontrol et
      let workingHours: any = allWorkingOutHours.find((day: any) => day.hasOwnProperty(dayOfWeek));

      if (workingHours) {
        let hoursOfDay = workingHours[dayOfWeek];

        for (let i = 0; i < hoursOfDay.length; i++) {
          let startTime: any = new Date(currentDate.toDateString() + " " + hoursOfDay[i].startTime);
          let endTime: any = new Date(currentDate.toDateString() + " " + hoursOfDay[i].endTime);

          // Eğer ilgili gündeki saatler firstDate ve secondDate arasında ise zaman farkını bul ve toplam süreye ekle
          if (startTime > firstDate && endTime < secondDate) {
            let start = startTime;
            let end = endTime;
            totalTime += end - start;
          }
        }
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    if (totalTime > 0) {
      // finishDate.current = new Date(finishDate.current).getTime() + totalTime;
      let newFinishDate = new Date(finishDate.current).getTime() + totalTime;
      finishDate.current = new Date(newFinishDate);
    }

    ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    // Şu anki tarihi al
    let now = new Date();
    // Şu anki tarihin saatini ve dakikasını al
    let currentHour = now.getHours();
    let currentMinute = now.getMinutes();

    // Haftanın günlerini temsil eden bir dizi oluştur
    const daysOfWeek = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    // Şu anki günün adını al
    const currentDay = daysOfWeek[now.getDay()];

    // Şu anki günün çalışma saatlerini bul
    let workingHours = allWorkingOutHours.find((day: any) => day.hasOwnProperty(currentDay));

    if (workingHours) {
      // Şu anki saat ve dakika ile çalışma saatlerini kontrol et
      for (let i = 0; i < workingHours[currentDay].length; i++) {
        let startTimeString = workingHours[currentDay][i].startTime;
        let endTimeString = workingHours[currentDay][i].endTime;

        let startTimeParts = startTimeString.split(":");
        let endTimeParts = endTimeString.split(":");

        let startTimeHour = parseInt(startTimeParts[0]);
        let startTimeMinute = parseInt(startTimeParts[1]);
        let endTimeHour = parseInt(endTimeParts[0]);
        let endTimeMinute = parseInt(endTimeParts[1]);

        if (
          (currentHour > startTimeHour || (currentHour === startTimeHour && currentMinute >= startTimeMinute)) &&
          (currentHour < endTimeHour || (currentHour === endTimeHour && currentMinute <= endTimeMinute))
        ) {
          // startTime'i o günün tarihine ekleyerek tam bir tarih nesnesi oluştur
          let startTimeDate = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
            startTimeHour,
            startTimeMinute,
          );

          workOutStartDate.current = startTimeDate;

          break; // Gerekli startTime'i bulduğumuzda döngüden çık
        }
      }
    } else {
      console.log("Bugün çalışma saatleri bulunmamaktadır.");
    }

    ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    if (memorizedSubSlaData?.[0]?.blockStatesTime > 0) {
      let newFinishDate =
        new Date(finishDate.current).getTime() + memorizedSubSlaData?.[0]?.blockStatesTime * 60 * 1000;
      finishDate.current = new Date(newFinishDate);
    }

    if (isEarlyStart.current === true) {
      let newFinishDate = new Date(finishDate.current).getTime() + earlyStartDifference.current;
      finishDate.current = new Date(newFinishDate);
      console.log("finishDate.current****************************************", finishDate.current);
    }
  }

  function countdown() {
    if (
      memorizedSubSlaData?.[0]?.starttate?.startDate !== null &&
      memorizedSubSlaData?.[0]?.endState?.endDate === null
    ) {
      if (
        memorizedSubSlaData?.[0]?.endState?.endDate === null ||
        memorizedSubSlaData?.[0]?.endState?.endDate === undefined
      ) {
        const now = moment();
        const target = moment(finishDate.current);
        const duration = moment.duration(target.diff(now));

        setRemainingTime(
          `${duration.days()} ${t("Day")}, ${duration.hours()} ${t("Hour")}, ${duration.minutes()} ${t(
            "Minute",
          )}, ${duration.seconds()} ${t("Secondtime")}`,
        );

        return {
          days: duration.days(),
          hours: duration.hours(),
          minutes: duration.minutes(),
          seconds: duration.seconds(),
        };
      } else {
        const subSlaEndDate = moment(new Date(memorizedSubSlaData?.[0]?.endState?.endDate));
        const subSlaFinishDate = moment(finishDate.current);
        const duration = moment.duration(subSlaFinishDate.diff(subSlaEndDate));

        setRemainingTime(
          `${duration.days()} ${t("Day")}, ${duration.hours()} ${t("Hour")}, ${duration.minutes()} ${t(
            "Minute",
          )}, ${duration.seconds()} ${t("Secondtime")}`,
        );
      }
    } else {
      setRemainingTime(`${0} ${t("Day")}, ${0} ${t("Hour")}, ${0} ${t("Minute")}`);
    }
  }

  function workOutTime() {
    if (
      memorizedSubSlaData?.[0]?.starttate?.startDate !== null &&
      memorizedSubSlaData?.[0]?.endState?.endDate === null
    ) {
      if (
        memorizedSubSlaData?.[0]?.endState?.endDate === null ||
        memorizedSubSlaData?.[0]?.endState?.endDate === undefined
      ) {
        if (
          isEarlyStart.current === true &&
          new Date().getTime() < firstWorkTime.current.getTime() &&
          new Date().getTime() < finishDate.current.getTime()
        ) {
          const [days, hours, minutes] = memorizedSubSlaData?.[0]?.startState?.time.split(":");
          setRemainingTime(`${days} ${t("Day")}, ${hours} ${t("Hour")}, ${minutes} ${t("Minute")}`);
        } else {
          // let currentTimeInMiliseconds = new Date().getTime();
          // console.log("finishDate.currentvvvvvvvvvv", finishDate.current);

          // let finishTimeInMiliseconds = finishDate.current.getTime();

          // if (currentTimeInMiliseconds > finishTimeInMiliseconds) {
          //   console.log("testuuuuuuuuuuuuuuuu");
            
          //   const now = moment();
          //   const finishTime = moment(finishDate.current);
          //   const duration = moment.duration(finishTime.diff(now));

          //   setRemainingTime(
          //     `${duration.days()} ${t("Day")}, ${duration.hours()} ${t("Hour")}, ${duration.minutes()} ${t(
          //       "Minute",
          //     )}, ${duration.seconds()} ${t("Secondtime")}`,
          //   );
          // } else {
            const workOutStartTime = moment(workOutStartDate.current);
            const finishTime = moment(finishDate.current);
            const duration = moment.duration(finishTime.diff(workOutStartTime));

            setRemainingTime(
              `${duration.days()} ${t("Day")}, ${duration.hours()} ${t("Hour")}, ${duration.minutes()} ${t(
                "Minute",
              )}, ${duration.seconds()} ${t("Secondtime")}`,
            );
          // }
        }
      } else {
        const subSlaEndDate = moment(new Date(memorizedSubSlaData?.[0]?.endState?.endDate));
        const subSlaFinishDate = moment(finishDate.current);
        console.log("subSlaFinishDate", finishDate.current);

        const duration = moment.duration(subSlaFinishDate.diff(subSlaEndDate));

        setRemainingTime(
          `${duration.days()} ${t("Day")}, ${duration.hours()} ${t("Hour")}, ${duration.minutes()} ${t(
            "Minute",
          )}, ${duration.seconds()} ${t("Secondtime")}`,
        );
      }
    } else {
      setRemainingTime(`${0} ${t("Day")}, ${0} ${t("Hour")}, ${0} ${t("Minute")}`);
    }
  }

  function blockedTime() {
    const now = moment(new Date(memorizedSubSlaData?.[0]?.currentState?.startDate));
    const target = moment(finishDate.current);
    const duration = moment.duration(target.diff(now));

    if (duration.asSeconds() < 0) {
      setRemainingTime(`${t("Time is up")}`);
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
      };
    }

    setRemainingTime(
      `${duration.days()} ${t("Day")}, ${duration.hours()} ${t("Hour")}, ${duration.minutes()} ${t(
        "Minute",
      )}, ${duration.seconds()} ${t("Secondtime")}`,
    );

    return {
      days: duration.days(),
      hours: duration.hours(),
      minutes: duration.minutes(),
      seconds: duration.seconds(),
    };
  }

  function earlyStart(firstStartTimeDate: any) {
    const slaStartDate: any = new Date(memorizedSubSlaData?.[0]?.startState?.startDate);
    let slaStartDateInMilliseconds = slaStartDate.getTime();
    const slaStartDateDay = slaStartDate.getDay(); // Pazar (0) ile Cumartesi (6) arasında bir sayı döndürecek

    let closestStartTime: any = null;
    let closestEndTime: any = null;
    let minDifference = Infinity; // Farkı minimum olan startTime'ı bulmak için
    let totalDay = 0;

    // SlaStartDate'ın olduğu gün ve önceki günlerdeki tüm startTime'ları kontrol etme
    for (let daysToSubtract = 0; daysToSubtract < 7; daysToSubtract++) {
      const currentDayIndex = (slaStartDateDay - daysToSubtract + 7) % 7; // Haftanın sonu olabileceği için 7 ekleniyor ve mod alınıyor
      const currentWorkingDay = memorizedSubSlaData?.[0]?.workingDays[currentDayIndex];

      for (const workingHour of currentWorkingDay.workingHours) {
        let startTime = workingHour.startTime;
        let endTime = workingHour.endTime;

        let year = slaStartDate.getFullYear();
        let month = slaStartDate.getMonth(); // Ay endeksleri Ocak için 0'dan başlar
        let day = slaStartDate.getDate() - totalDay;

        // Verilen saat string'ini saat, dakika ve saniye olarak ayrıştıralım
        let [startHours, startMinutes, startSeconds] = startTime.split(":").map(Number);
        let [endHours, endMinutes, endSeconds] = endTime.split(":").map(Number);

        // Bugünkü tarihe verilen saat, dakika ve saniyeyi ekleyerek yeni bir tarih oluşturalım
        let startTimeDate = new Date(year, month, day, startHours, startMinutes, startSeconds);
        let endTimeDate = new Date(year, month, day, endHours, endMinutes, endSeconds);
        let startTimeInMilliseconds = startTimeDate.getTime();
        let endTimeInMilliseconds = endTimeDate.getTime();

        const difference = slaStartDateInMilliseconds - startTimeInMilliseconds;

        // startTime'ın slaStartDate'den küçük ve minimum farktan daha küçük olduğunu kontrol et
        if (difference > 0 && difference < minDifference) {
          minDifference = difference;
          closestStartTime = startTimeInMilliseconds;
          closestEndTime = endTimeInMilliseconds;
        }
      }
      totalDay++;
    }

    console.log("closestStartTime", closestStartTime);
    console.log("closestEndTime", closestEndTime);

    let firstStartTimeInMilliseconds = firstStartTimeDate.getTime();
    let isBetween = slaStartDateInMilliseconds > closestStartTime && slaStartDateInMilliseconds < closestEndTime;
    if (slaStartDateInMilliseconds < firstStartTimeInMilliseconds && isBetween === false) {
      isEarlyStart.current = true;
      firstWorkTime.current = firstStartTimeDate;
      let earlyStartDiff: any = firstStartTimeInMilliseconds - slaStartDateInMilliseconds;
      earlyStartDifference.current = earlyStartDiff;
    }

    return;
  }

  function slaNotStart() {
    // const [days, hours, minutes] = memorizedSubSlaData?.[0]?.startState?.time
    //   .split(":")
    //   .map((num: string) => parseInt(num, 10));
    // const formattedTime = `${days === 0 ? "0" : days} ${t("Day")}, ${hours === 0 ? "0" : hours} ${t("Hour")}, ${
    //   minutes === 0 ? "0" : minutes
    // } ${t("Minute")}`;
    // setRemainingTime(formattedTime);
    const formattedTime = `${0} ${t("Day")}, ${0} ${t("Hour")}, ${0} ${t("Minute")}`;
    setRemainingTime(formattedTime);
  }

  useEffect(() => {
    console.log("memorizedSubSlaData", memorizedSubSlaData);

    const interval = setInterval(() => {
      if (
        memorizedSubSlaData?.[0]?.startState?.startDate !== null &&
        memorizedSubSlaData?.[0]?.startState?.startDate !== undefined
      ) {
        const getWorkingDayFromDate = function (date: any) {
          const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
          return days[date.getDay()];
        };

        const slaStartDate = new Date(memorizedSubSlaData?.[0]?.startState?.startDate);
        let slaStartTimeInMilliseconds = slaStartDate.getTime();
        const slaStartDay = getWorkingDayFromDate(slaStartDate);

        let nextWorkingDayIndex = memorizedSubSlaData?.[0]?.workingDays.findIndex(
          (day: any) => day.code === slaStartDay,
        );

        let nextWorkingTimeIndex = -1;
        let totalDay = 0;

        while (nextWorkingTimeIndex === -1) {
          const workingDay = memorizedSubSlaData?.[0]?.workingDays[nextWorkingDayIndex];
          console.log("workingDay", workingDay);

          if (workingDay?.workingHours?.length > 0) {
            for (let i = 0; i < workingDay.workingHours.length; i++) {
              const startTime = workingDay.workingHours[i].startTime;
              const endTime = workingDay.workingHours[i].endTime;

              // let today = new Date(slaStartDate);
              let year = slaStartDate.getFullYear();
              let month = slaStartDate.getMonth(); // Ay endeksleri Ocak için 0'dan başlar
              let day = slaStartDate.getDate() + totalDay;

              // Verilen saat string'ini saat, dakika ve saniye olarak ayrıştıralım
              let [startHours, startMinutes, startSeconds] = startTime.split(":").map(Number);
              let [endHours, endMinutes, endSeconds] = endTime.split(":").map(Number);

              // Bugünkü tarihe verilen saat, dakika ve saniyeyi ekleyerek yeni bir tarih oluşturalım
              let startTimeDate = new Date(year, month, day, startHours, startMinutes, startSeconds);
              let endTimeDate = new Date(year, month, day, endHours, endMinutes, endSeconds);
              let startTimeInMilliseconds = startTimeDate.getTime();
              let endTimeInMilliseconds = endTimeDate.getTime();

              if (startTimeInMilliseconds > slaStartTimeInMilliseconds) {
                firstWorkTime.current = startTimeDate;
                nextWorkingTimeIndex = i;
                break;
              }
            }
          }
          if (nextWorkingTimeIndex === -1) {
            nextWorkingDayIndex = (nextWorkingDayIndex + 1) % memorizedSubSlaData?.[0]?.workingDays.length;
            console.log("nextWorkingDayIndex", nextWorkingDayIndex);
            totalDay++;
          }
        }

        console.log(
          "memorizedSubSlaData?.[0]?.workingDays[nextWorkingDayIndex].workingHours[nextWorkingTimeIndex].startTime",
          memorizedSubSlaData?.[0]?.workingDays[nextWorkingDayIndex].workingHours[nextWorkingTimeIndex].startTime,
        );

        const startTime =
          memorizedSubSlaData?.[0]?.workingDays[nextWorkingDayIndex].workingHours[nextWorkingTimeIndex].startTime;
        const endTime =
          memorizedSubSlaData?.[0]?.workingDays[nextWorkingDayIndex].workingHours[nextWorkingTimeIndex].endTime;

        let year = slaStartDate.getFullYear();
        let month = slaStartDate.getMonth(); // Ay endeksleri Ocak için 0'dan başlar
        let day = slaStartDate.getDate() + totalDay;

        let [startHours, startMinutes, startSeconds] = startTime.split(":").map(Number);
        let [endHours, endMinutes, endSeconds] = endTime.split(":").map(Number);

        let startTimeDate = new Date(year, month, day, startHours, startMinutes, startSeconds);
        let endTimeDate = new Date(year, month, day, endHours, endMinutes, endSeconds);
        let startTimeInMilliseconds = startTimeDate.getTime();
        let endTimeInMilliseconds = endTimeDate.getTime();

        if (startTimeInMilliseconds > slaStartTimeInMilliseconds) {
          earlyStart(startTimeDate);
        }

        if (
          !memorizedSubSlaData?.[0].blockState.some(
            (state: any) => state.id === memorizedSubSlaData?.[0]?.currentState.id,
          )
        ) {
          // Şu anki zamanı alalım
          let currentTime = new Date();

          // Haftanın günlerini temsil eden bir dizi oluşturalım
          const daysOfWeek = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

          // Şu anki günün adını alalım
          const currentDay = daysOfWeek[currentTime.getDay()];

          // Şu anki saatin milisaniye cinsinden değerini alalım
          currentTime.setMilliseconds(0);
          const currentMilliseconds = currentTime.getTime();

          let functionExecuted = false;
          let earlyTimeExecuted = false;

          // workingDays dizisindeki her bir öğeyi kontrol edelim
          memorizedSubSlaData?.[0]?.workingDays.forEach((day: any) => {
            // Eğer şu anki gün, workingDays dizisindeki gün ile eşleşiyorsa
            if (day.code === currentDay) {
              // workingHours dizisindeki her bir çalışma saati aralığını kontrol edelim

              day.workingHours.forEach((workingHour: any) => {
                // Çalışma saatlerinin başlangıç ve bitiş saatlerini milisaniye cinsine çevirelim

                let today = new Date();

                // Saat bilgisini içeren timeString'i ayırın
                let startTimeParts = workingHour.startTime.split(":");
                let startTimeHours = parseInt(startTimeParts[0], 10);
                let startTimeMinutes = parseInt(startTimeParts[1], 10);
                let startTimeSeconds = parseInt(startTimeParts[2], 10);

                // Bugünkü tarihe saat, dakika ve saniye bilgilerini ekleyerek bir Date nesnesi oluşturun
                let startTimeToday = new Date(
                  today.getFullYear(),
                  today.getMonth(),
                  today.getDate(),
                  startTimeHours,
                  startTimeMinutes,
                  startTimeSeconds,
                );
                startTimeToday.setMilliseconds(0);

                let startTime = startTimeToday.getTime();

                // Saat bilgisini içeren timeString'i ayırın
                let endTimeParts = workingHour.endTime.split(":");
                let endTimeHours = parseInt(endTimeParts[0], 10);
                let endTimeMinutes = parseInt(endTimeParts[1], 10);
                let endTimeSeconds = parseInt(endTimeParts[2], 10);

                // Bugünkü tarihe saat, dakika ve saniye bilgilerini ekleyerek bir Date nesnesi oluşturun
                let endTimeToday = new Date(
                  today.getFullYear(),
                  today.getMonth(),
                  today.getDate(),
                  endTimeHours,
                  endTimeMinutes,
                  endTimeSeconds,
                );
                endTimeToday.setMilliseconds(0);

                let endTime = endTimeToday.getTime();

                // Eğer şu anki zaman, çalışma saatleri aralığında ise istediğiniz fonksiyonu çalıştırabilirsinizloc
                if (currentMilliseconds >= startTime && currentMilliseconds < endTime && !functionExecuted) {
                  calculateFinishDate();
                  countdown();
                  console.log("A fonksiyonu çalıştı.");
                  functionExecuted = true;
                  workOutStartDate.current = currentMilliseconds;
                }
              });
            }
          });

          if (!functionExecuted && !earlyTimeExecuted) {
            console.log("B fonksiyonu çalıştı.");
            calculateFinishDate();
            workOutTime();
          }
        } else {
          calculateFinishDate();
          blockedTime();
        }
      } else {
        slaNotStart();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [memorizedSubSlaData]);

  return (
    <>
    <div className="countdown surface-ground w-23rem">
      <span className="text-lg font-semibold"> {remainingTime} </span>
    </div>
    </>
  );
});

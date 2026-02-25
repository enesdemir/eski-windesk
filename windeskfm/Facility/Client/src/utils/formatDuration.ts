export const formatToHoursAndMinutes = (totalDuration: number) => {
  const hours = Math.floor(totalDuration); // Tam saatleri al
  const minutes = Math.round((totalDuration - hours) * 60); // Kalan saatlerin dakikaya çevrilmesi

  // Dakikayı 2 basamaklı formatta göster (örneğin 5 dakika -> 05 dakika)
  const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;

  return `${hours}:${formattedMinutes}`; // Saat ve dakika formatında geri döndür
};

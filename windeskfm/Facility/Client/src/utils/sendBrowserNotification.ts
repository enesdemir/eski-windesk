import newNotificationSound from "@/sounds/new-notification.sound.mp3";

// Bildirim iznini kontrol etme ve talep etme fonksiyonu
function requestNotificationPermission() {
  if (Notification.permission === "granted") {
    return Promise.resolve("granted");
  } else if (Notification.permission === "denied") {
    return Promise.resolve("denied");
  } else {
    return Notification.requestPermission();
  }
}

// Bildirim sesi çalma fonksiyonu
function playNotificationSound() {
  const audio = new Audio(newNotificationSound); // Ses dosyasının yolunu belirleyin
  audio.play();
}

// Bildirim gönderme fonksiyonu
export function sendBrowserNotification(title: any, options: any) {
  requestNotificationPermission().then((permission) => {
    if (permission === "granted") {
      new Notification(title, {...options,icon: "/company.png"});
      playNotificationSound(); // Bildirim gönderildiğinde ses çal
    }
  });
}

// example
// sendBrowserNotification("Merhaba!", {
//   body: "Bu bir tarayıcı bildirimi örneğidir.",
//   icon: "/company.png", // İsteğe bağlı olarak bir ikon yolu ekleyebilirsiniz
// });

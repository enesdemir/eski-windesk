import { useSocketListener } from "@/socket/useSocketListener";

export const CallSocketListener = () => {
  useSocketListener("call", (callData: any) => {
    console.log("Call received via socket:", callData);
    console.log("jsonStringify:", JSON.stringify(callData));
    
    // Socket'ten gelen call bilgilerini URL parametresi olarak encode ediyoruz
    const callParams = new URLSearchParams();
    
    if (callData) {
      // Çağrı verilerini URL'de görünür hale getirmek için JSON string olarak encode ediyoruz
      callParams.set('callData', JSON.stringify(callData));
    }
    
    // Yeni tab'da CallCenterPage'i aç
    const callCenterUrl = `/operation-call-center?${callParams.toString()}`;
    window.open(callCenterUrl, '_blank');
  });

  return null; // Bu component UI render etmez, sadece socket listener'ı yönetir
};
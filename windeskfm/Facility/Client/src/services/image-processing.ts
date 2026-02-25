import env from "@env";

const url = env.VITE_API_MINIO + "image-processing/";

// Orijinal resmi alan işlev
const getOriginalImage = async (image_url: string): Promise<string> => {
  const response = await fetch(url + "original-image?url=" + encodeURIComponent(image_url));
  const dataUrl = await response.text();
  return dataUrl;
};

// Yuvarlatılmış resmi alan işlev
const getRoundedImage = async (image_url: string,borderRadius: number, width?: number, height?: number): Promise<string> => {
  const response = await fetch(url + "rounded-image?url=" + encodeURIComponent(image_url)+ "&borderRadius="+borderRadius + "&width="+width + "&height="+height);
  const dataUrl = await response.text();
  return dataUrl;
};

const service = {
  getOriginalImage,
  getRoundedImage,
};

export default service;

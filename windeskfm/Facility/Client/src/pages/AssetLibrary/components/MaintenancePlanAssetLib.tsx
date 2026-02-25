import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";
import { t } from "i18next";

interface Params {
  selectedProduct: any;
  matchingDocuments: any;
}
export const MaintenancePlanAssetLib = ({ selectedProduct, matchingDocuments }: Params) => {
  return (
    <>
      {matchingDocuments ? (
        <>
          <div className="flex justify-content-center">
            <DocViewer
              pluginRenderers={DocViewerRenderers}
              prefetchMethod="GET"
              documents={[
                {
                  uri: `${matchingDocuments?.[0]?.url}`,
                  fileType: `${matchingDocuments?.[0]?.url?.split(".").pop()}`,
                  fileName: t("Sample Maintenance Plan"),
                },
              ]}
              style={{ height: "40vw" }}
            />
          </div>
        </>
      ) : (
        <div>
          <div className=" py-8 px-6 md:px-8 overflow-auto">
            <div className="flex flex-column align-items-start md:flex-row md:align-items-center md:justify-content-between border-bottom-1 surface-border pb-5 min-w-max">
              <div className="flex flex-column">
                <svg width="48" height="50" viewBox="0 0 48 50" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    fill-rule="evenodd"
                    clip-rule="evenodd"
                    d="M33.1548 9.65956L23.9913 4.86169L5.54723 14.5106L0.924465 12.0851L23.9913 0L37.801 7.23403L33.1548 9.65956ZM23.9931 19.3085L42.4255 9.65955L47.0717 12.0851L23.9931 24.1595L10.1952 16.9361L14.8297 14.5106L23.9931 19.3085ZM4.6345 25.8937L0 23.4681V37.9149L23.0669 50V45.1489L4.6345 35.4894V25.8937ZM18.4324 28.2658L0 18.6169V13.7658L23.0669 25.8403V40.2977L18.4324 37.8615V28.2658ZM38.7301 23.468V18.6169L24.9205 25.8403V49.9999L29.555 47.5743V28.2659L38.7301 23.468ZM43.3546 35.4892V16.1914L48.0008 13.7659V37.9148L34.1912 45.1488V40.2977L43.3546 35.4892Z"
                    fill="var(--primary-color)"
                  ></path>
                </svg>
                <div className="my-3 text-4xl font-bold text-900">SignumTTE</div>
                <span className="mb-2">Ankara</span>
                <span>Turkey</span>
              </div>
              <div className="flex flex-column mt-5 md:mt-0">
                <div className="flex flex-column">
                  <div className="flex justify-content-between align-items-center mb-2">
                    <span className="font-semibold mr-6">DATE</span>
                    <span>{selectedProduct.createdAt}</span>
                  </div>
                  <div className="flex justify-content-end align-items-end mb-2">
                    <span>{selectedProduct.id}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="text-left font-semibold py-3  white-space-nowrap">
                Ürün Tanımı : Ulusoy HMH Hücre Bakımları
              </div>
              <table className="w-full" style={{ borderCollapse: "collapse", tableLayout: "auto" }}>
                <thead>
                  <tr>
                    <th className="text-left font-semibold py-3  surface-border white-space-nowrap">
                      Bakım Periyodu: Yılda 1 Kere
                    </th>
                  </tr>
                  <tr>
                    <th className="text-left font-semibold py-3  surface-border white-space-nowrap">Kontrol Listesi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="text-left py-3 border-bottom-1 border-top-1 surface-border white-space-nowrap">
                      1. Bakım yapılacak alanda gerekli önlemler alınır. Koruyucu donanım giyilir.
                    </td>
                  </tr>
                  <tr>
                    <td className="text-left py-3 border-bottom-1 surface-border white-space-nowrap">
                      2. Bakım yapılacak hücrenin bir gerisindeki hücrenin enerjisi kesilerek topraklanır.{" "}
                    </td>
                  </tr>
                  <tr>
                    <td className="text-left py-3 border-bottom-1 surface-border white-space-nowrap">
                      3. Bakım işi topraklama anahtarının 2 farklı kişi tarafından görsel muayenesi yoluyla
                      yapılmalıdır.{" "}
                    </td>
                  </tr>
                  <tr>
                    <td className="text-left py-3 border-bottom-1 surface-border white-space-nowrap">
                      4. Bakım yapılacak hücrenin enerjisi kesilir ve topraklanır.
                    </td>
                  </tr>
                  <tr>
                    <td className="text-left py-3 border-bottom-1 surface-border white-space-nowrap">
                      5. Bıçaklar ve sabit lamine kontaklarda görsel kontrol yapılır.
                    </td>
                  </tr>
                  <tr>
                    <td className="text-left py-3 border-bottom-1 surface-border white-space-nowrap">
                      6. Görünür bir erezyon olması durumunda parçanın değişimi mutlaka yetkili servis tarafından
                      yapılmalıdır.{" "}
                    </td>
                  </tr>
                  <tr>
                    <td className="text-left py-3 border-bottom-1 surface-border white-space-nowrap">
                      7. Akım ve gerilim trafolarının primer bağlantılarını kontrol edin.
                    </td>
                  </tr>
                  <tr>
                    <td className="text-left py-3 border-bottom-1 surface-border white-space-nowrap">
                      8. Cıvata bağlantılarını kontrol edin.{" "}
                    </td>
                  </tr>
                  <tr>
                    <td className="text-left py-3 border-bottom-1 surface-border white-space-nowrap">
                      9. Ana temas noktalarını şu noktalarda gresleyin:{" "}
                      <tr>
                        <td>- Hareketli Raylar </td>
                      </tr>
                      <tr>
                        <td>- Topraklama anahtarının sabit kontakları </td>
                      </tr>
                      <tr>
                        <td>- Devre kesicinin çekilebilir kontakları için geçit izolatörlerindeki sabit kontaklar. </td>
                      </tr>
                    </td>
                  </tr>
                  <tr>
                    <td className="text-left py-3 border-bottom-1 surface-border white-space-nowrap">
                      10. Vakum devre kesicinin bakımı aşağıdaki gibi yapılır.
                      <tr>
                        <td>
                          - Yalıtım parçalarını nemli bir bez ve yumuşak bir temizlik maddesiyle (örn. bulaşık
                          temizleyicisi) temizleyin.{" "}
                        </td>
                      </tr>
                      <tr>
                        <td>- Diğer tüm parçaları kirliyse tüy bırakmayan bir bezle temizleyin. </td>
                      </tr>
                      <tr>
                        <td>- lgili parçaları Klüber Isoflex Topas L32 ile gresleyin. </td>
                      </tr>
                    </td>
                  </tr>
                </tbody>
              </table>

              <div>
                <table style={{ width: "100%" }}>
                  <td className="py-3" style={{ minWidth: "500px" }}>
                    <h5>Kritik Yedek Parçalar</h5>
                    <ul>
                      <li>Devre Kesiciler</li>
                      <li>Yük Ayırıcılar</li>
                      <li>Akım Trafoları</li>
                      <li>Gerilim Trafoları</li>
                      <li>Akım Sensörleri</li>
                      <li>Toprak Ayırıcıları</li>
                      <li>Koruma Röleleri</li>
                      <li>Og Sigortaları</li>
                      <li>Gerilim Gösterge Cihazları</li>
                      <li>Korunma Teçhizatları</li>
                      <li>Şalt Ekipmanlar</li>
                      <li>Röleler</li>
                    </ul>
                  </td>
                  <td>
                    Not:
                    <tr className="pt-3">
                      1. Aşağıdaki durumlarda bakım ve servis işlemlerini daha kısa aralıklarla (işletme sahibi
                      tarafından belirlenecek şekilde) 6 ayda 1 gerçekleştirilmelidir.
                      <li>Alanda çok fazla toz varsa.</li>
                      <li>Hava aşırı nemli ve/veya kirliyse.</li>
                    </tr>
                  </td>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

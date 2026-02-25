/**
 * Filter Options Constants
 * Centralized constants for filter dropdown options
 */

/**
 * Durum (Status) filter options
 */
export const DURUM_OPTIONS = [
  "YANITLANDI",
  "YEDEK PARÇA GEREKİYOR",
  "BİRİME YÖNLENDİRİLDİ",
  "EK22 ONAYLANMADI",
  "İPTAL TALEBİ",
  "İPTAL TALEBİ ONAYLANMADI",
  "EK HİZMET GEREKTİRİR",
  "EK SÜRE TALEBİ ONAYLANDI",
  "EK SÜRE ONAYLANMADI",
  "EK22 TALEBİ",
  "TALEP SAHİBİ İPTALİ",
  "EK SÜRE TALEBİ",
] as const;

/**
 * Servis (Service) filter options - fallback values
 */
export const SERVIS_OPTIONS = [
  "HASTANE BİLGİ YÖNETİM SİSTEMİ UYGULAMA VE İŞLETME HİZMETİ",
  "BİNA VE ARAZİ HİZMETLERİ",
  "DİĞER TIBBİ EKİPMAN DESTEK HİZMETİ",
  "GÜVENLİK HİZMETLERİ",
  "HASTA YÖNLENDİRME VE REFAKAT / RESEPSİYON / TAŞIMA HİZMETLERİ",
  "TEMİZLİK HİZMETLERİ",
  "ÇAMAŞIR VE ÇAMAŞIRHANE HİZMETLERİ",
  "MERKEZİ YARDIM MASASI HİZMETİ",
  "GÖRÜNTÜLEME HİZMETİ",
  "ATIK YÖNETİMİ HİZMETİ",
  "STERİLİZASYON VE DEZENFEKSİYON HİZMETİ",
  "İLAÇLAMA HİZMETLERİ",
  "YEMEK HİZMETLERİ",
  "MEFRUŞAT HİZMETİ",
  "LABORATUVAR HİZMETİ",
] as const;

/**
 * Filter configuration constants
 */
export const FILTER_CONFIG = {
  DURUM: {
    MIN_WIDTH: 200,
    MAX_WIDTH: 350,
    PANEL_MAX_WIDTH: 400,
    FLEX_GROW: 0 as const,
  },
  SERVIS: {
    MIN_WIDTH: 200,
    MAX_WIDTH: 450,
    PANEL_MAX_WIDTH: 500,
    FLEX_GROW: 1 as const,
  },
} as const;








const cities = [
  {
    code: 1,
    city: "ADANA",
    districts: [
      {
        districtCode: 3,
        district: "ALADAĞ",
      },
      {
        districtCode: 4,
        district: "CEYHAN",
      },
      {
        districtCode: 5,
        district: "FEKE",
      },
      {
        districtCode: 6,
        district: "İMAMOĞLU",
      },
      {
        districtCode: 7,
        district: "KARAİSALI",
      },
      {
        districtCode: 8,
        district: "KARATAŞ",
      },
      {
        districtCode: 9,
        district: "KOZAN",
      },
      {
        districtCode: 10,
        district: "POZANTI",
      },
      {
        districtCode: 11,
        district: "SAİMBEYLİ",
      },
      {
        districtCode: 12,
        district: "TUFANBEYLİ",
      },
      {
        districtCode: 13,
        district: "YUMURTALIK",
      },
      {
        districtCode: 1,
        district: "SEYHAN",
      },
      {
        districtCode: 2,
        district: "YÜREĞİR",
      },
      {
        districtCode: 935,
        district: "SARIÇAM",
      },
      {
        districtCode: 936,
        district: "ÇUKUROVA",
      },
    ],
  },
  {
    code: 2,
    city: "ADIYAMAN",
    districts: [
      {
        districtCode: 14,
        district: "MERKEZ",
      },
      {
        districtCode: 15,
        district: "BESNİ",
      },
      {
        districtCode: 16,
        district: "ÇELİKHAN",
      },
      {
        districtCode: 17,
        district: "GERGER",
      },
      {
        districtCode: 18,
        district: "GÖLBAŞI",
      },
      {
        districtCode: 19,
        district: "KAHTA",
      },
      {
        districtCode: 20,
        district: "SAMSAT",
      },
      {
        districtCode: 21,
        district: "SİNCİK",
      },
      {
        districtCode: 22,
        district: "TUT",
      },
    ],
  },
  {
    code: 3,
    city: "AFYONKARAHİSAR",
    districts: [
      {
        districtCode: 23,
        district: "MERKEZ",
      },
      {
        districtCode: 24,
        district: "BAŞMAKÇI",
      },
      {
        districtCode: 25,
        district: "BAYAT",
      },
      {
        districtCode: 26,
        district: "BOLVADİN",
      },
      {
        districtCode: 27,
        district: "ÇAY",
      },
      {
        districtCode: 28,
        district: "ÇOBANLAR",
      },
      {
        districtCode: 29,
        district: "DAZKIRI",
      },
      {
        districtCode: 30,
        district: "DİNAR",
      },
      {
        districtCode: 31,
        district: "EMİRDAĞ",
      },
      {
        districtCode: 32,
        district: "EVCİLER",
      },
      {
        districtCode: 33,
        district: "HOCALAR",
      },
      {
        districtCode: 34,
        district: "İHSANİYE",
      },
      {
        districtCode: 35,
        district: "İSCEHİSAR",
      },
      {
        districtCode: 36,
        district: "KIZILÖREN",
      },
      {
        districtCode: 37,
        district: "SANDIKLI",
      },
      {
        districtCode: 38,
        district: "SİNANPAŞA",
      },
      {
        districtCode: 39,
        district: "SULTANDAĞI",
      },
      {
        districtCode: 40,
        district: "ŞUHUT",
      },
    ],
  },
  {
    code: 4,
    city: "AĞRI",
    districts: [
      {
        districtCode: 41,
        district: "MERKEZ",
      },
      {
        districtCode: 42,
        district: "DİYADİN",
      },
      {
        districtCode: 43,
        district: "DOĞUBAYAZIT",
      },
      {
        districtCode: 44,
        district: "ELEŞKİRT",
      },
      {
        districtCode: 45,
        district: "HAMUR",
      },
      {
        districtCode: 46,
        district: "PATNOS",
      },
      {
        districtCode: 47,
        district: "TAŞLIÇAY",
      },
      {
        districtCode: 48,
        district: "TUTAK",
      },
    ],
  },
  {
    code: 5,
    city: "AMASYA",
    districts: [
      {
        districtCode: 49,
        district: "MERKEZ",
      },
      {
        districtCode: 50,
        district: "GÖYNÜCEK",
      },
      {
        districtCode: 51,
        district: "GÜMÜŞHACIKÖY",
      },
      {
        districtCode: 52,
        district: "HAMAMÖZÜ",
      },
      {
        districtCode: 53,
        district: "MERZİFON",
      },
      {
        districtCode: 54,
        district: "SULUOVA",
      },
      {
        districtCode: 55,
        district: "TAŞOVA",
      },
    ],
  },
  {
    code: 6,
    city: "ANKARA",
    districts: [
      {
        districtCode: 56,
        district: "ALTINDAĞ",
      },
      {
        districtCode: 57,
        district: "ÇANKAYA",
      },
      {
        districtCode: 58,
        district: "ETİMESGUT",
      },
      {
        districtCode: 59,
        district: "GÖLBAŞI",
      },
      {
        districtCode: 60,
        district: "KEÇİÖREN",
      },
      {
        districtCode: 61,
        district: "MAMAK",
      },
      {
        districtCode: 62,
        district: "SİNCAN",
      },
      {
        districtCode: 63,
        district: "YENİMAHALLE",
      },
      {
        districtCode: 64,
        district: "AKYURT",
      },
      {
        districtCode: 65,
        district: "AYAŞ",
      },
      {
        districtCode: 66,
        district: "BALA",
      },
      {
        districtCode: 67,
        district: "BEYPAZARI",
      },
      {
        districtCode: 68,
        district: "ÇAMLIDERE",
      },
      {
        districtCode: 69,
        district: "ÇUBUK",
      },
      {
        districtCode: 70,
        district: "ELMADAĞ",
      },
      {
        districtCode: 71,
        district: "EVREN",
      },
      {
        districtCode: 72,
        district: "GÜDÜL",
      },
      {
        districtCode: 73,
        district: "HAYMANA",
      },
      {
        districtCode: 74,
        district: "KALECİK",
      },
      {
        districtCode: 75,
        district: "KAHRAMANKAZAN",
      },
      {
        districtCode: 76,
        district: "KIZILCAHAMAM",
      },
      {
        districtCode: 77,
        district: "NALLIHAN",
      },
      {
        districtCode: 78,
        district: "POLATLI",
      },
      {
        districtCode: 79,
        district: "ŞEREFLİKOÇHİSAR",
      },
      {
        districtCode: 937,
        district: "PURSAKLAR",
      },
    ],
  },
  {
    code: 7,
    city: "ANTALYA",
    districts: [
      {
        districtCode: 928,
        district: "MURATPAŞA",
      },
      {
        districtCode: 81,
        district: "AKSEKİ",
      },
      {
        districtCode: 82,
        district: "ALANYA",
      },
      {
        districtCode: 83,
        district: "ELMALI",
      },
      {
        districtCode: 84,
        district: "FİNİKE",
      },
      {
        districtCode: 85,
        district: "GAZİPAŞA",
      },
      {
        districtCode: 86,
        district: "GÜNDOĞMUŞ",
      },
      {
        districtCode: 87,
        district: "İBRADI",
      },
      {
        districtCode: 88,
        district: "DEMRE",
      },
      {
        districtCode: 89,
        district: "KAŞ",
      },
      {
        districtCode: 90,
        district: "KEMER",
      },
      {
        districtCode: 91,
        district: "KORKUTELİ",
      },
      {
        districtCode: 92,
        district: "KUMLUCA",
      },
      {
        districtCode: 93,
        district: "MANAVGAT",
      },
      {
        districtCode: 94,
        district: "SERİK",
      },
      {
        districtCode: 930,
        district: "KEPEZ",
      },
      {
        districtCode: 931,
        district: "KONYAALTI",
      },
      {
        districtCode: 938,
        district: "AKSU",
      },
      {
        districtCode: 939,
        district: "DÖŞEMEALTI",
      },
    ],
  },
  {
    code: 8,
    city: "ARTVİN",
    districts: [
      {
        districtCode: 95,
        district: "MERKEZ",
      },
      {
        districtCode: 96,
        district: "ARDANUÇ",
      },
      {
        districtCode: 97,
        district: "ARHAVİ",
      },
      {
        districtCode: 98,
        district: "BORÇKA",
      },
      {
        districtCode: 99,
        district: "HOPA",
      },
      {
        districtCode: 100,
        district: "MURGUL",
      },
      {
        districtCode: 101,
        district: "ŞAVŞAT",
      },
      {
        districtCode: 102,
        district: "YUSUFELİ",
      },
      {
        districtCode: 1115,
        district: "KEMALPAŞA",
      },
    ],
  },
  {
    code: 9,
    city: "AYDIN",
    districts: [
      {
        districtCode: 104,
        district: "BOZDOĞAN",
      },
      {
        districtCode: 105,
        district: "BUHARKENT",
      },
      {
        districtCode: 106,
        district: "ÇİNE",
      },
      {
        districtCode: 107,
        district: "DİDİM",
      },
      {
        districtCode: 108,
        district: "GERMENCİK",
      },
      {
        districtCode: 109,
        district: "İNCİRLİOVA",
      },
      {
        districtCode: 110,
        district: "KARACASU",
      },
      {
        districtCode: 111,
        district: "KARPUZLU",
      },
      {
        districtCode: 112,
        district: "KOÇARLI",
      },
      {
        districtCode: 113,
        district: "KÖŞK",
      },
      {
        districtCode: 114,
        district: "KUŞADASI",
      },
      {
        districtCode: 115,
        district: "KUYUCAK",
      },
      {
        districtCode: 116,
        district: "NAZİLLİ",
      },
      {
        districtCode: 117,
        district: "SÖKE",
      },
      {
        districtCode: 118,
        district: "SULTANHİSAR",
      },
      {
        districtCode: 119,
        district: "YENİPAZAR",
      },
      {
        districtCode: 985,
        district: "EFELER",
      },
    ],
  },
  {
    code: 10,
    city: "BALIKESİR",
    districts: [
      {
        districtCode: 121,
        district: "AYVALIK",
      },
      {
        districtCode: 122,
        district: "BALYA",
      },
      {
        districtCode: 123,
        district: "BANDIRMA",
      },
      {
        districtCode: 124,
        district: "BİGADİÇ",
      },
      {
        districtCode: 125,
        district: "BURHANİYE",
      },
      {
        districtCode: 126,
        district: "DURSUNBEY",
      },
      {
        districtCode: 127,
        district: "EDREMİT",
      },
      {
        districtCode: 128,
        district: "ERDEK",
      },
      {
        districtCode: 129,
        district: "GÖMEÇ",
      },
      {
        districtCode: 130,
        district: "GÖNEN",
      },
      {
        districtCode: 131,
        district: "HAVRAN",
      },
      {
        districtCode: 132,
        district: "İVRİNDİ",
      },
      {
        districtCode: 133,
        district: "KEPSUT",
      },
      {
        districtCode: 134,
        district: "MANYAS",
      },
      {
        districtCode: 135,
        district: "MARMARA",
      },
      {
        districtCode: 136,
        district: "SAVAŞTEPE",
      },
      {
        districtCode: 137,
        district: "SINDIRGI",
      },
      {
        districtCode: 138,
        district: "SUSURLUK",
      },
      {
        districtCode: 991,
        district: "KARESİ",
      },
      {
        districtCode: 993,
        district: "ALTIEYLÜL",
      },
    ],
  },
  {
    code: 11,
    city: "BİLECİK",
    districts: [
      {
        districtCode: 139,
        district: "MERKEZ",
      },
      {
        districtCode: 140,
        district: "BOZÜYÜK",
      },
      {
        districtCode: 141,
        district: "GÖLPAZARI",
      },
      {
        districtCode: 142,
        district: "İNHİSAR",
      },
      {
        districtCode: 143,
        district: "OSMANELİ",
      },
      {
        districtCode: 144,
        district: "PAZARYERİ",
      },
      {
        districtCode: 145,
        district: "SÖĞÜT",
      },
      {
        districtCode: 146,
        district: "YENİPAZAR",
      },
    ],
  },
  {
    code: 12,
    city: "BİNGÖL",
    districts: [
      {
        districtCode: 147,
        district: "MERKEZ",
      },
      {
        districtCode: 148,
        district: "ADAKLI",
      },
      {
        districtCode: 149,
        district: "GENÇ",
      },
      {
        districtCode: 150,
        district: "KARLIOVA",
      },
      {
        districtCode: 151,
        district: "KİĞI",
      },
      {
        districtCode: 152,
        district: "SOLHAN",
      },
      {
        districtCode: 153,
        district: "YAYLADERE",
      },
      {
        districtCode: 154,
        district: "YEDİSU",
      },
    ],
  },
  {
    code: 13,
    city: "BİTLİS",
    districts: [
      {
        districtCode: 155,
        district: "MERKEZ",
      },
      {
        districtCode: 156,
        district: "ADİLCEVAZ",
      },
      {
        districtCode: 157,
        district: "AHLAT",
      },
      {
        districtCode: 158,
        district: "GÜROYMAK",
      },
      {
        districtCode: 159,
        district: "HİZAN",
      },
      {
        districtCode: 160,
        district: "MUTKİ",
      },
      {
        districtCode: 161,
        district: "TATVAN",
      },
    ],
  },
  {
    code: 14,
    city: "BOLU",
    districts: [
      {
        districtCode: 162,
        district: "MERKEZ",
      },
      {
        districtCode: 163,
        district: "DÖRTDİVAN",
      },
      {
        districtCode: 164,
        district: "GEREDE",
      },
      {
        districtCode: 165,
        district: "GÖYNÜK",
      },
      {
        districtCode: 166,
        district: "KIBRISCIK",
      },
      {
        districtCode: 167,
        district: "MENGEN",
      },
      {
        districtCode: 168,
        district: "MUDURNU",
      },
      {
        districtCode: 169,
        district: "SEBEN",
      },
      {
        districtCode: 170,
        district: "YENİÇAĞA",
      },
    ],
  },
  {
    code: 15,
    city: "BURDUR",
    districts: [
      {
        districtCode: 171,
        district: "MERKEZ",
      },
      {
        districtCode: 172,
        district: "AĞLASUN",
      },
      {
        districtCode: 173,
        district: "ALTINYAYLA",
      },
      {
        districtCode: 174,
        district: "BUCAK",
      },
      {
        districtCode: 175,
        district: "ÇAVDIR",
      },
      {
        districtCode: 176,
        district: "ÇELTİKÇİ",
      },
      {
        districtCode: 177,
        district: "GÖLHİSAR",
      },
      {
        districtCode: 178,
        district: "KARAMANLI",
      },
      {
        districtCode: 179,
        district: "KEMER",
      },
      {
        districtCode: 180,
        district: "TEFENNİ",
      },
      {
        districtCode: 181,
        district: "YEŞİLOVA",
      },
    ],
  },
  {
    code: 16,
    city: "BURSA",
    districts: [
      {
        districtCode: 182,
        district: "NİLÜFER",
      },
      {
        districtCode: 183,
        district: "OSMANGAZİ",
      },
      {
        districtCode: 184,
        district: "YILDIRIM",
      },
      {
        districtCode: 185,
        district: "BÜYÜKORHAN",
      },
      {
        districtCode: 186,
        district: "GEMLİK",
      },
      {
        districtCode: 187,
        district: "GÜRSU",
      },
      {
        districtCode: 188,
        district: "HARMANCIK",
      },
      {
        districtCode: 189,
        district: "İNEGÖL",
      },
      {
        districtCode: 190,
        district: "İZNİK",
      },
      {
        districtCode: 191,
        district: "KARACABEY",
      },
      {
        districtCode: 192,
        district: "KELES",
      },
      {
        districtCode: 193,
        district: "KESTEL",
      },
      {
        districtCode: 194,
        district: "MUDANYA",
      },
      {
        districtCode: 195,
        district: "MUSTAFAKEMALPAŞA",
      },
      {
        districtCode: 196,
        district: "ORHANELİ",
      },
      {
        districtCode: 197,
        district: "ORHANGAZİ",
      },
      {
        districtCode: 198,
        district: "YENİŞEHİR",
      },
    ],
  },
  {
    code: 17,
    city: "ÇANAKKALE",
    districts: [
      {
        districtCode: 199,
        district: "MERKEZ",
      },
      {
        districtCode: 200,
        district: "AYVACIK",
      },
      {
        districtCode: 201,
        district: "BAYRAMİÇ",
      },
      {
        districtCode: 202,
        district: "BİGA",
      },
      {
        districtCode: 203,
        district: "BOZCAADA",
      },
      {
        districtCode: 204,
        district: "ÇAN",
      },
      {
        districtCode: 205,
        district: "ECEABAT",
      },
      {
        districtCode: 206,
        district: "EZİNE",
      },
      {
        districtCode: 207,
        district: "GELİBOLU",
      },
      {
        districtCode: 208,
        district: "GÖKÇEADA",
      },
      {
        districtCode: 209,
        district: "LAPSEKİ",
      },
      {
        districtCode: 210,
        district: "YENİCE",
      },
    ],
  },
  {
    code: 18,
    city: "ÇANKIRI",
    districts: [
      {
        districtCode: 211,
        district: "MERKEZ",
      },
      {
        districtCode: 212,
        district: "ATKARACALAR",
      },
      {
        districtCode: 213,
        district: "BAYRAMÖREN",
      },
      {
        districtCode: 214,
        district: "ÇERKEŞ",
      },
      {
        districtCode: 215,
        district: "ELDİVAN",
      },
      {
        districtCode: 216,
        district: "ILGAZ",
      },
      {
        districtCode: 217,
        district: "KIZILIRMAK",
      },
      {
        districtCode: 218,
        district: "KORGUN",
      },
      {
        districtCode: 219,
        district: "KURŞUNLU",
      },
      {
        districtCode: 220,
        district: "ORTA",
      },
      {
        districtCode: 221,
        district: "ŞABANÖZÜ",
      },
      {
        districtCode: 222,
        district: "YAPRAKLI",
      },
    ],
  },
  {
    code: 19,
    city: "ÇORUM",
    districts: [
      {
        districtCode: 223,
        district: "MERKEZ",
      },
      {
        districtCode: 224,
        district: "ALACA",
      },
      {
        districtCode: 225,
        district: "BAYAT",
      },
      {
        districtCode: 226,
        district: "BOĞAZKALE",
      },
      {
        districtCode: 227,
        district: "DODURGA",
      },
      {
        districtCode: 228,
        district: "İSKİLİP",
      },
      {
        districtCode: 229,
        district: "KARGI",
      },
      {
        districtCode: 230,
        district: "LAÇİN",
      },
      {
        districtCode: 231,
        district: "MECİTÖZÜ",
      },
      {
        districtCode: 232,
        district: "OĞUZLAR",
      },
      {
        districtCode: 233,
        district: "ORTAKÖY",
      },
      {
        districtCode: 234,
        district: "OSMANCIK",
      },
      {
        districtCode: 235,
        district: "SUNGURLU",
      },
      {
        districtCode: 236,
        district: "UĞURLUDAĞ",
      },
    ],
  },
  {
    code: 20,
    city: "DENİZLİ",
    districts: [
      {
        districtCode: 238,
        district: "ACIPAYAM",
      },
      {
        districtCode: 239,
        district: "PAMUKKALE",
      },
      {
        districtCode: 240,
        district: "BABADAĞ",
      },
      {
        districtCode: 241,
        district: "BAKLAN",
      },
      {
        districtCode: 242,
        district: "BEKİLLİ",
      },
      {
        districtCode: 243,
        district: "BEYAĞAÇ",
      },
      {
        districtCode: 244,
        district: "BOZKURT",
      },
      {
        districtCode: 245,
        district: "BULDAN",
      },
      {
        districtCode: 246,
        district: "ÇAL",
      },
      {
        districtCode: 247,
        district: "ÇAMELİ",
      },
      {
        districtCode: 248,
        district: "ÇARDAK",
      },
      {
        districtCode: 249,
        district: "ÇİVRİL",
      },
      {
        districtCode: 250,
        district: "GÜNEY",
      },
      {
        districtCode: 251,
        district: "HONAZ",
      },
      {
        districtCode: 252,
        district: "KALE",
      },
      {
        districtCode: 253,
        district: "SARAYKÖY",
      },
      {
        districtCode: 254,
        district: "SERİNHİSAR",
      },
      {
        districtCode: 255,
        district: "TAVAS",
      },
      {
        districtCode: 1005,
        district: "MERKEZEFENDİ",
      },
    ],
  },
  {
    code: 21,
    city: "DİYARBAKIR",
    districts: [
      {
        districtCode: 929,
        district: "BAĞLAR",
      },
      {
        districtCode: 257,
        district: "BİSMİL",
      },
      {
        districtCode: 258,
        district: "ÇERMİK",
      },
      {
        districtCode: 259,
        district: "ÇINAR",
      },
      {
        districtCode: 260,
        district: "ÇÜNGÜŞ",
      },
      {
        districtCode: 261,
        district: "DİCLE",
      },
      {
        districtCode: 262,
        district: "EĞİL",
      },
      {
        districtCode: 263,
        district: "ERGANİ",
      },
      {
        districtCode: 264,
        district: "HANİ",
      },
      {
        districtCode: 265,
        district: "HAZRO",
      },
      {
        districtCode: 266,
        district: "KOCAKÖY",
      },
      {
        districtCode: 267,
        district: "KULP",
      },
      {
        districtCode: 268,
        district: "LİCE",
      },
      {
        districtCode: 269,
        district: "SİLVAN",
      },
      {
        districtCode: 932,
        district: "KAYAPINAR",
      },
      {
        districtCode: 933,
        district: "SUR",
      },
      {
        districtCode: 940,
        district: "YENİŞEHİR",
      },
    ],
  },
  {
    code: 22,
    city: "EDİRNE",
    districts: [
      {
        districtCode: 270,
        district: "MERKEZ",
      },
      {
        districtCode: 271,
        district: "ENEZ",
      },
      {
        districtCode: 272,
        district: "HAVSA",
      },
      {
        districtCode: 273,
        district: "İPSALA",
      },
      {
        districtCode: 274,
        district: "KEŞAN",
      },
      {
        districtCode: 275,
        district: "LALAPAŞA",
      },
      {
        districtCode: 276,
        district: "MERİÇ",
      },
      {
        districtCode: 277,
        district: "SÜLOĞLU",
      },
      {
        districtCode: 278,
        district: "UZUNKÖPRÜ",
      },
    ],
  },
  {
    code: 23,
    city: "ELAZIĞ",
    districts: [
      {
        districtCode: 279,
        district: "MERKEZ",
      },
      {
        districtCode: 280,
        district: "AĞIN",
      },
      {
        districtCode: 281,
        district: "ALACAKAYA",
      },
      {
        districtCode: 282,
        district: "ARICAK",
      },
      {
        districtCode: 283,
        district: "BASKİL",
      },
      {
        districtCode: 284,
        district: "KARAKOÇAN",
      },
      {
        districtCode: 285,
        district: "KEBAN",
      },
      {
        districtCode: 286,
        district: "KOVANCILAR",
      },
      {
        districtCode: 287,
        district: "MADEN",
      },
      {
        districtCode: 288,
        district: "PALU",
      },
      {
        districtCode: 289,
        district: "SİVRİCE",
      },
    ],
  },
  {
    code: 24,
    city: "ERZİNCAN",
    districts: [
      {
        districtCode: 290,
        district: "MERKEZ",
      },
      {
        districtCode: 291,
        district: "ÇAYIRLI",
      },
      {
        districtCode: 292,
        district: "İLİÇ",
      },
      {
        districtCode: 293,
        district: "KEMAH",
      },
      {
        districtCode: 294,
        district: "KEMALİYE",
      },
      {
        districtCode: 295,
        district: "OTLUKBELİ",
      },
      {
        districtCode: 296,
        district: "REFAHİYE",
      },
      {
        districtCode: 297,
        district: "TERCAN",
      },
      {
        districtCode: 298,
        district: "ÜZÜMLÜ",
      },
    ],
  },
  {
    code: 25,
    city: "ERZURUM",
    districts: [
      {
        districtCode: 300,
        district: "AŞKALE",
      },
      {
        districtCode: 301,
        district: "ÇAT",
      },
      {
        districtCode: 302,
        district: "HINIS",
      },
      {
        districtCode: 303,
        district: "HORASAN",
      },
      {
        districtCode: 304,
        district: "AZİZİYE",
      },
      {
        districtCode: 305,
        district: "İSPİR",
      },
      {
        districtCode: 306,
        district: "KARAÇOBAN",
      },
      {
        districtCode: 307,
        district: "KARAYAZI",
      },
      {
        districtCode: 308,
        district: "KÖPRÜKÖY",
      },
      {
        districtCode: 309,
        district: "NARMAN",
      },
      {
        districtCode: 310,
        district: "OLTU",
      },
      {
        districtCode: 311,
        district: "OLUR",
      },
      {
        districtCode: 312,
        district: "PASİNLER",
      },
      {
        districtCode: 313,
        district: "PAZARYOLU",
      },
      {
        districtCode: 314,
        district: "ŞENKAYA",
      },
      {
        districtCode: 315,
        district: "TEKMAN",
      },
      {
        districtCode: 316,
        district: "TORTUM",
      },
      {
        districtCode: 317,
        district: "UZUNDERE",
      },
      {
        districtCode: 941,
        district: "PALANDÖKEN",
      },
      {
        districtCode: 942,
        district: "YAKUTİYE",
      },
    ],
  },
  {
    code: 26,
    city: "ESKİŞEHİR",
    districts: [
      {
        districtCode: 319,
        district: "ALPU",
      },
      {
        districtCode: 320,
        district: "BEYLİKOVA",
      },
      {
        districtCode: 321,
        district: "ÇİFTELER",
      },
      {
        districtCode: 322,
        district: "GÜNYÜZÜ",
      },
      {
        districtCode: 323,
        district: "HAN",
      },
      {
        districtCode: 324,
        district: "İNÖNÜ",
      },
      {
        districtCode: 325,
        district: "MAHMUDİYE",
      },
      {
        districtCode: 326,
        district: "MİHALGAZİ",
      },
      {
        districtCode: 327,
        district: "MİHALIÇÇIK",
      },
      {
        districtCode: 328,
        district: "SARICAKAYA",
      },
      {
        districtCode: 329,
        district: "SEYİTGAZİ",
      },
      {
        districtCode: 330,
        district: "SİVRİHİSAR",
      },
      {
        districtCode: 943,
        district: "ODUNPAZARI",
      },
      {
        districtCode: 944,
        district: "TEPEBAŞI",
      },
    ],
  },
  {
    code: 27,
    city: "GAZİANTEP",
    districts: [
      {
        districtCode: 331,
        district: "ŞAHİNBEY",
      },
      {
        districtCode: 332,
        district: "ŞEHİTKAMİL",
      },
      {
        districtCode: 333,
        district: "ARABAN",
      },
      {
        districtCode: 334,
        district: "İSLAHİYE",
      },
      {
        districtCode: 335,
        district: "KARKAMIŞ",
      },
      {
        districtCode: 336,
        district: "NİZİP",
      },
      {
        districtCode: 337,
        district: "NURDAĞI",
      },
      {
        districtCode: 338,
        district: "OĞUZELİ",
      },
      {
        districtCode: 339,
        district: "YAVUZELİ",
      },
    ],
  },
  {
    code: 28,
    city: "GİRESUN",
    districts: [
      {
        districtCode: 340,
        district: "MERKEZ",
      },
      {
        districtCode: 341,
        district: "ALUCRA",
      },
      {
        districtCode: 342,
        district: "BULANCAK",
      },
      {
        districtCode: 343,
        district: "ÇAMOLUK",
      },
      {
        districtCode: 344,
        district: "ÇANAKÇI",
      },
      {
        districtCode: 345,
        district: "DERELİ",
      },
      {
        districtCode: 346,
        district: "DOĞANKENT",
      },
      {
        districtCode: 347,
        district: "ESPİYE",
      },
      {
        districtCode: 348,
        district: "EYNESİL",
      },
      {
        districtCode: 349,
        district: "GÖRELE",
      },
      {
        districtCode: 350,
        district: "GÜCE",
      },
      {
        districtCode: 351,
        district: "KEŞAP",
      },
      {
        districtCode: 352,
        district: "PİRAZİZ",
      },
      {
        districtCode: 353,
        district: "ŞEBİNKARAHİSAR",
      },
      {
        districtCode: 354,
        district: "TİREBOLU",
      },
      {
        districtCode: 355,
        district: "YAĞLIDERE",
      },
    ],
  },
  {
    code: 29,
    city: "GÜMÜŞHANE",
    districts: [
      {
        districtCode: 356,
        district: "MERKEZ",
      },
      {
        districtCode: 357,
        district: "KELKİT",
      },
      {
        districtCode: 358,
        district: "KÖSE",
      },
      {
        districtCode: 359,
        district: "KÜRTÜN",
      },
      {
        districtCode: 360,
        district: "ŞİRAN",
      },
      {
        districtCode: 361,
        district: "TORUL",
      },
    ],
  },
  {
    code: 30,
    city: "HAKKARİ",
    districts: [
      {
        districtCode: 362,
        district: "MERKEZ",
      },
      {
        districtCode: 363,
        district: "ÇUKURCA",
      },
      {
        districtCode: 364,
        district: "ŞEMDİNLİ",
      },
      {
        districtCode: 365,
        district: "YÜKSEKOVA",
      },
      {
        districtCode: 1056,
        district: "DERECİK",
      },
    ],
  },
  {
    code: 31,
    city: "HATAY",
    districts: [
      {
        districtCode: 367,
        district: "ALTINÖZÜ",
      },
      {
        districtCode: 368,
        district: "BELEN",
      },
      {
        districtCode: 369,
        district: "DÖRTYOL",
      },
      {
        districtCode: 370,
        district: "ERZİN",
      },
      {
        districtCode: 371,
        district: "HASSA",
      },
      {
        districtCode: 372,
        district: "İSKENDERUN",
      },
      {
        districtCode: 373,
        district: "KIRIKHAN",
      },
      {
        districtCode: 374,
        district: "KUMLU",
      },
      {
        districtCode: 375,
        district: "REYHANLI",
      },
      {
        districtCode: 376,
        district: "SAMANDAĞ",
      },
      {
        districtCode: 377,
        district: "YAYLADAĞI",
      },
      {
        districtCode: 1001,
        district: "ARSUZ",
      },
      {
        districtCode: 997,
        district: "ANTAKYA",
      },
      {
        districtCode: 999,
        district: "DEFNE",
      },
      {
        districtCode: 1003,
        district: "PAYAS",
      },
    ],
  },
  {
    code: 32,
    city: "ISPARTA",
    districts: [
      {
        districtCode: 378,
        district: "MERKEZ",
      },
      {
        districtCode: 379,
        district: "AKSU",
      },
      {
        districtCode: 380,
        district: "ATABEY",
      },
      {
        districtCode: 381,
        district: "EĞİRDİR",
      },
      {
        districtCode: 382,
        district: "GELENDOST",
      },
      {
        districtCode: 383,
        district: "GÖNEN",
      },
      {
        districtCode: 384,
        district: "KEÇİBORLU",
      },
      {
        districtCode: 385,
        district: "SENİRKENT",
      },
      {
        districtCode: 386,
        district: "SÜTÇÜLER",
      },
      {
        districtCode: 387,
        district: "ŞARKİKARAAĞAÇ",
      },
      {
        districtCode: 388,
        district: "ULUBORLU",
      },
      {
        districtCode: 389,
        district: "YALVAÇ",
      },
      {
        districtCode: 390,
        district: "YENİŞARBADEMLİ",
      },
    ],
  },
  {
    code: 33,
    city: "MERSİN",
    districts: [
      {
        districtCode: 392,
        district: "ANAMUR",
      },
      {
        districtCode: 393,
        district: "AYDINCIK",
      },
      {
        districtCode: 394,
        district: "BOZYAZI",
      },
      {
        districtCode: 395,
        district: "ÇAMLIYAYLA",
      },
      {
        districtCode: 396,
        district: "ERDEMLİ",
      },
      {
        districtCode: 397,
        district: "GÜLNAR",
      },
      {
        districtCode: 398,
        district: "MUT",
      },
      {
        districtCode: 399,
        district: "SİLİFKE",
      },
      {
        districtCode: 400,
        district: "TARSUS",
      },
      {
        districtCode: 961,
        district: "AKDENİZ",
      },
      {
        districtCode: 962,
        district: "MEZİTLİ",
      },
      {
        districtCode: 963,
        district: "TOROSLAR",
      },
      {
        districtCode: 964,
        district: "YENİŞEHİR",
      },
    ],
  },
  {
    code: 34,
    city: "İSTANBUL",
    districts: [
      {
        districtCode: 401,
        district: "ADALAR",
      },
      {
        districtCode: 402,
        district: "AVCILAR",
      },
      {
        districtCode: 403,
        district: "BAĞCILAR",
      },
      {
        districtCode: 404,
        district: "BAHÇELİEVLER",
      },
      {
        districtCode: 405,
        district: "BAKIRKÖY",
      },
      {
        districtCode: 406,
        district: "BAYRAMPAŞA",
      },
      {
        districtCode: 407,
        district: "BEŞİKTAŞ",
      },
      {
        districtCode: 408,
        district: "BEYKOZ",
      },
      {
        districtCode: 409,
        district: "BEYOĞLU",
      },
      {
        districtCode: 411,
        district: "ESENLER",
      },
      {
        districtCode: 412,
        district: "EYÜPSULTAN",
      },
      {
        districtCode: 413,
        district: "FATİH",
      },
      {
        districtCode: 414,
        district: "GAZİOSMANPAŞA",
      },
      {
        districtCode: 415,
        district: "GÜNGÖREN",
      },
      {
        districtCode: 416,
        district: "KADIKÖY",
      },
      {
        districtCode: 417,
        district: "KAĞITHANE",
      },
      {
        districtCode: 418,
        district: "KARTAL",
      },
      {
        districtCode: 419,
        district: "KÜÇÜKÇEKMECE",
      },
      {
        districtCode: 420,
        district: "MALTEPE",
      },
      {
        districtCode: 421,
        district: "PENDİK",
      },
      {
        districtCode: 422,
        district: "SARIYER",
      },
      {
        districtCode: 423,
        district: "ŞİŞLİ",
      },
      {
        districtCode: 424,
        district: "TUZLA",
      },
      {
        districtCode: 425,
        district: "ÜMRANİYE",
      },
      {
        districtCode: 426,
        district: "ÜSKÜDAR",
      },
      {
        districtCode: 427,
        district: "ZEYTİNBURNU",
      },
      {
        districtCode: 428,
        district: "BÜYÜKÇEKMECE",
      },
      {
        districtCode: 429,
        district: "ÇATALCA",
      },
      {
        districtCode: 430,
        district: "SİLİVRİ",
      },
      {
        districtCode: 431,
        district: "SULTANBEYLİ",
      },
      {
        districtCode: 432,
        district: "ŞİLE",
      },
      {
        districtCode: 945,
        district: "ARNAVUTKÖY",
      },
      {
        districtCode: 946,
        district: "ATAŞEHİR",
      },
      {
        districtCode: 947,
        district: "BAŞAKŞEHİR",
      },
      {
        districtCode: 948,
        district: "BEYLİKDÜZÜ",
      },
      {
        districtCode: 949,
        district: "ÇEKMEKÖY",
      },
      {
        districtCode: 950,
        district: "ESENYURT",
      },
      {
        districtCode: 951,
        district: "SANCAKTEPE",
      },
      {
        districtCode: 952,
        district: "SULTANGAZİ",
      },
    ],
  },
  {
    code: 35,
    city: "İZMİR",
    districts: [
      {
        districtCode: 433,
        district: "BALÇOVA",
      },
      {
        districtCode: 434,
        district: "BORNOVA",
      },
      {
        districtCode: 435,
        district: "BUCA",
      },
      {
        districtCode: 436,
        district: "ÇİĞLİ",
      },
      {
        districtCode: 437,
        district: "GAZİEMİR",
      },
      {
        districtCode: 438,
        district: "GÜZELBAHÇE",
      },
      {
        districtCode: 439,
        district: "KARŞIYAKA",
      },
      {
        districtCode: 440,
        district: "KONAK",
      },
      {
        districtCode: 441,
        district: "NARLIDERE",
      },
      {
        districtCode: 442,
        district: "ALİAĞA",
      },
      {
        districtCode: 443,
        district: "BAYINDIR",
      },
      {
        districtCode: 444,
        district: "BERGAMA",
      },
      {
        districtCode: 445,
        district: "BEYDAĞ",
      },
      {
        districtCode: 446,
        district: "ÇEŞME",
      },
      {
        districtCode: 447,
        district: "DİKİLİ",
      },
      {
        districtCode: 448,
        district: "FOÇA",
      },
      {
        districtCode: 449,
        district: "KARABURUN",
      },
      {
        districtCode: 450,
        district: "KEMALPAŞA",
      },
      {
        districtCode: 451,
        district: "KINIK",
      },
      {
        districtCode: 452,
        district: "KİRAZ",
      },
      {
        districtCode: 453,
        district: "MENDERES",
      },
      {
        districtCode: 454,
        district: "MENEMEN",
      },
      {
        districtCode: 455,
        district: "ÖDEMİŞ",
      },
      {
        districtCode: 456,
        district: "SEFERİHİSAR",
      },
      {
        districtCode: 457,
        district: "SELÇUK",
      },
      {
        districtCode: 458,
        district: "TİRE",
      },
      {
        districtCode: 459,
        district: "TORBALI",
      },
      {
        districtCode: 460,
        district: "URLA",
      },
      {
        districtCode: 953,
        district: "BAYRAKLI",
      },
      {
        districtCode: 954,
        district: "KARABAĞLAR",
      },
    ],
  },
  {
    code: 36,
    city: "KARS",
    districts: [
      {
        districtCode: 461,
        district: "MERKEZ",
      },
      {
        districtCode: 462,
        district: "AKYAKA",
      },
      {
        districtCode: 463,
        district: "ARPAÇAY",
      },
      {
        districtCode: 464,
        district: "DİGOR",
      },
      {
        districtCode: 465,
        district: "KAĞIZMAN",
      },
      {
        districtCode: 466,
        district: "SARIKAMIŞ",
      },
      {
        districtCode: 467,
        district: "SELİM",
      },
      {
        districtCode: 468,
        district: "SUSUZ",
      },
    ],
  },
  {
    code: 37,
    city: "KASTAMONU",
    districts: [
      {
        districtCode: 469,
        district: "MERKEZ",
      },
      {
        districtCode: 470,
        district: "ABANA",
      },
      {
        districtCode: 471,
        district: "AĞLI",
      },
      {
        districtCode: 472,
        district: "ARAÇ",
      },
      {
        districtCode: 473,
        district: "AZDAVAY",
      },
      {
        districtCode: 474,
        district: "BOZKURT",
      },
      {
        districtCode: 475,
        district: "CİDE",
      },
      {
        districtCode: 476,
        district: "ÇATALZEYTİN",
      },
      {
        districtCode: 477,
        district: "DADAY",
      },
      {
        districtCode: 478,
        district: "DEVREKANİ",
      },
      {
        districtCode: 479,
        district: "DOĞANYURT",
      },
      {
        districtCode: 480,
        district: "HANÖNÜ",
      },
      {
        districtCode: 481,
        district: "İHSANGAZİ",
      },
      {
        districtCode: 482,
        district: "İNEBOLU",
      },
      {
        districtCode: 483,
        district: "KÜRE",
      },
      {
        districtCode: 484,
        district: "PINARBAŞI",
      },
      {
        districtCode: 485,
        district: "SEYDİLER",
      },
      {
        districtCode: 486,
        district: "ŞENPAZAR",
      },
      {
        districtCode: 487,
        district: "TAŞKÖPRÜ",
      },
      {
        districtCode: 488,
        district: "TOSYA",
      },
    ],
  },
  {
    code: 38,
    city: "KAYSERİ",
    districts: [
      {
        districtCode: 489,
        district: "KOCASİNAN",
      },
      {
        districtCode: 490,
        district: "MELİKGAZİ",
      },
      {
        districtCode: 491,
        district: "AKKIŞLA",
      },
      {
        districtCode: 492,
        district: "BÜNYAN",
      },
      {
        districtCode: 493,
        district: "DEVELİ",
      },
      {
        districtCode: 494,
        district: "FELAHİYE",
      },
      {
        districtCode: 495,
        district: "HACILAR",
      },
      {
        districtCode: 496,
        district: "İNCESU",
      },
      {
        districtCode: 497,
        district: "ÖZVATAN",
      },
      {
        districtCode: 498,
        district: "PINARBAŞI",
      },
      {
        districtCode: 499,
        district: "SARIOĞLAN",
      },
      {
        districtCode: 500,
        district: "SARIZ",
      },
      {
        districtCode: 501,
        district: "TALAS",
      },
      {
        districtCode: 502,
        district: "TOMARZA",
      },
      {
        districtCode: 503,
        district: "YAHYALI",
      },
      {
        districtCode: 504,
        district: "YEŞİLHİSAR",
      },
    ],
  },
  {
    code: 39,
    city: "KIRKLARELİ",
    districts: [
      {
        districtCode: 505,
        district: "MERKEZ",
      },
      {
        districtCode: 506,
        district: "BABAESKİ",
      },
      {
        districtCode: 507,
        district: "DEMİRKÖY",
      },
      {
        districtCode: 508,
        district: "KOFÇAZ",
      },
      {
        districtCode: 509,
        district: "LÜLEBURGAZ",
      },
      {
        districtCode: 510,
        district: "PEHLİVANKÖY",
      },
      {
        districtCode: 511,
        district: "PINARHİSAR",
      },
      {
        districtCode: 512,
        district: "VİZE",
      },
    ],
  },
  {
    code: 40,
    city: "KIRŞEHİR",
    districts: [
      {
        districtCode: 513,
        district: "MERKEZ",
      },
      {
        districtCode: 514,
        district: "AKÇAKENT",
      },
      {
        districtCode: 515,
        district: "AKPINAR",
      },
      {
        districtCode: 516,
        district: "BOZTEPE",
      },
      {
        districtCode: 517,
        district: "ÇİÇEKDAĞI",
      },
      {
        districtCode: 518,
        district: "KAMAN",
      },
      {
        districtCode: 519,
        district: "MUCUR",
      },
    ],
  },
  {
    code: 41,
    city: "KOCAELİ",
    districts: [
      {
        districtCode: 521,
        district: "GEBZE",
      },
      {
        districtCode: 522,
        district: "GÖLCÜK",
      },
      {
        districtCode: 523,
        district: "KANDIRA",
      },
      {
        districtCode: 524,
        district: "KARAMÜRSEL",
      },
      {
        districtCode: 525,
        district: "KÖRFEZ",
      },
      {
        districtCode: 526,
        district: "DERİNCE",
      },
      {
        districtCode: 955,
        district: "BAŞİSKELE",
      },
      {
        districtCode: 956,
        district: "ÇAYIROVA",
      },
      {
        districtCode: 957,
        district: "DARICA",
      },
      {
        districtCode: 958,
        district: "DİLOVASI",
      },
      {
        districtCode: 959,
        district: "İZMİT",
      },
      {
        districtCode: 960,
        district: "KARTEPE",
      },
    ],
  },
  {
    code: 42,
    city: "KONYA",
    districts: [
      {
        districtCode: 527,
        district: "KARATAY",
      },
      {
        districtCode: 528,
        district: "MERAM",
      },
      {
        districtCode: 529,
        district: "SELÇUKLU",
      },
      {
        districtCode: 530,
        district: "AHIRLI",
      },
      {
        districtCode: 531,
        district: "AKÖREN",
      },
      {
        districtCode: 532,
        district: "AKŞEHİR",
      },
      {
        districtCode: 533,
        district: "ALTINEKİN",
      },
      {
        districtCode: 534,
        district: "BEYŞEHİR",
      },
      {
        districtCode: 535,
        district: "BOZKIR",
      },
      {
        districtCode: 536,
        district: "CİHANBEYLİ",
      },
      {
        districtCode: 537,
        district: "ÇELTİK",
      },
      {
        districtCode: 538,
        district: "ÇUMRA",
      },
      {
        districtCode: 539,
        district: "DERBENT",
      },
      {
        districtCode: 540,
        district: "DEREBUCAK",
      },
      {
        districtCode: 541,
        district: "DOĞANHİSAR",
      },
      {
        districtCode: 542,
        district: "EMİRGAZİ",
      },
      {
        districtCode: 543,
        district: "EREĞLİ",
      },
      {
        districtCode: 544,
        district: "GÜNEYSINIR",
      },
      {
        districtCode: 545,
        district: "HADİM",
      },
      {
        districtCode: 546,
        district: "HALKAPINAR",
      },
      {
        districtCode: 547,
        district: "HÜYÜK",
      },
      {
        districtCode: 548,
        district: "ILGIN",
      },
      {
        districtCode: 549,
        district: "KADINHANI",
      },
      {
        districtCode: 550,
        district: "KARAPINAR",
      },
      {
        districtCode: 551,
        district: "KULU",
      },
      {
        districtCode: 552,
        district: "SARAYÖNÜ",
      },
      {
        districtCode: 553,
        district: "SEYDİŞEHİR",
      },
      {
        districtCode: 554,
        district: "TAŞKENT",
      },
      {
        districtCode: 555,
        district: "TUZLUKÇU",
      },
      {
        districtCode: 556,
        district: "YALIHÜYÜK",
      },
      {
        districtCode: 557,
        district: "YUNAK",
      },
    ],
  },
  {
    code: 43,
    city: "KÜTAHYA",
    districts: [
      {
        districtCode: 558,
        district: "MERKEZ",
      },
      {
        districtCode: 559,
        district: "ALTINTAŞ",
      },
      {
        districtCode: 560,
        district: "ASLANAPA",
      },
      {
        districtCode: 561,
        district: "ÇAVDARHİSAR",
      },
      {
        districtCode: 562,
        district: "DOMANİÇ",
      },
      {
        districtCode: 563,
        district: "DUMLUPINAR",
      },
      {
        districtCode: 564,
        district: "EMET",
      },
      {
        districtCode: 565,
        district: "GEDİZ",
      },
      {
        districtCode: 566,
        district: "HİSARCIK",
      },
      {
        districtCode: 567,
        district: "PAZARLAR",
      },
      {
        districtCode: 568,
        district: "SİMAV",
      },
      {
        districtCode: 569,
        district: "ŞAPHANE",
      },
      {
        districtCode: 570,
        district: "TAVŞANLI",
      },
    ],
  },
  {
    code: 44,
    city: "MALATYA",
    districts: [
      {
        districtCode: 572,
        district: "AKÇADAĞ",
      },
      {
        districtCode: 573,
        district: "ARAPGİR",
      },
      {
        districtCode: 574,
        district: "ARGUVAN",
      },
      {
        districtCode: 575,
        district: "BATTALGAZİ",
      },
      {
        districtCode: 576,
        district: "DARENDE",
      },
      {
        districtCode: 577,
        district: "DOĞANŞEHİR",
      },
      {
        districtCode: 578,
        district: "DOĞANYOL",
      },
      {
        districtCode: 579,
        district: "HEKİMHAN",
      },
      {
        districtCode: 580,
        district: "KALE",
      },
      {
        districtCode: 581,
        district: "KULUNCAK",
      },
      {
        districtCode: 582,
        district: "PÜTÜRGE",
      },
      {
        districtCode: 583,
        district: "YAZIHAN",
      },
      {
        districtCode: 584,
        district: "YEŞİLYURT",
      },
    ],
  },
  {
    code: 45,
    city: "MANİSA",
    districts: [
      {
        districtCode: 586,
        district: "AHMETLİ",
      },
      {
        districtCode: 587,
        district: "AKHİSAR",
      },
      {
        districtCode: 588,
        district: "ALAŞEHİR",
      },
      {
        districtCode: 589,
        district: "DEMİRCİ",
      },
      {
        districtCode: 590,
        district: "GÖLMARMARA",
      },
      {
        districtCode: 591,
        district: "GÖRDES",
      },
      {
        districtCode: 592,
        district: "KIRKAĞAÇ",
      },
      {
        districtCode: 593,
        district: "KÖPRÜBAŞI",
      },
      {
        districtCode: 594,
        district: "KULA",
      },
      {
        districtCode: 595,
        district: "SALİHLİ",
      },
      {
        districtCode: 596,
        district: "SARIGÖL",
      },
      {
        districtCode: 597,
        district: "SARUHANLI",
      },
      {
        districtCode: 598,
        district: "SELENDİ",
      },
      {
        districtCode: 599,
        district: "SOMA",
      },
      {
        districtCode: 600,
        district: "TURGUTLU",
      },
      {
        districtCode: 1013,
        district: "ŞEHZADELER",
      },
      {
        districtCode: 1015,
        district: "YUNUSEMRE",
      },
    ],
  },
  {
    code: 46,
    city: "KAHRAMANMARAŞ",
    districts: [
      {
        districtCode: 602,
        district: "AFŞİN",
      },
      {
        districtCode: 603,
        district: "ANDIRIN",
      },
      {
        districtCode: 604,
        district: "ÇAĞLAYANCERİT",
      },
      {
        districtCode: 605,
        district: "EKİNÖZÜ",
      },
      {
        districtCode: 606,
        district: "ELBİSTAN",
      },
      {
        districtCode: 607,
        district: "GÖKSUN",
      },
      {
        districtCode: 608,
        district: "NURHAK",
      },
      {
        districtCode: 609,
        district: "PAZARCIK",
      },
      {
        districtCode: 610,
        district: "TÜRKOĞLU",
      },
      {
        districtCode: 1043,
        district: "DULKADİROĞLU",
      },
      {
        districtCode: 1045,
        district: "ONİKİŞUBAT",
      },
    ],
  },
  {
    code: 47,
    city: "MARDİN",
    districts: [
      {
        districtCode: 612,
        district: "DARGEÇİT",
      },
      {
        districtCode: 613,
        district: "DERİK",
      },
      {
        districtCode: 614,
        district: "KIZILTEPE",
      },
      {
        districtCode: 615,
        district: "MAZIDAĞI",
      },
      {
        districtCode: 616,
        district: "MİDYAT",
      },
      {
        districtCode: 617,
        district: "NUSAYBİN",
      },
      {
        districtCode: 618,
        district: "ÖMERLİ",
      },
      {
        districtCode: 619,
        district: "SAVUR",
      },
      {
        districtCode: 620,
        district: "YEŞİLLİ",
      },
      {
        districtCode: 1031,
        district: "ARTUKLU",
      },
    ],
  },
  {
    code: 48,
    city: "MUĞLA",
    districts: [
      {
        districtCode: 622,
        district: "BODRUM",
      },
      {
        districtCode: 623,
        district: "DALAMAN",
      },
      {
        districtCode: 624,
        district: "DATÇA",
      },
      {
        districtCode: 625,
        district: "FETHİYE",
      },
      {
        districtCode: 626,
        district: "KAVAKLIDERE",
      },
      {
        districtCode: 627,
        district: "KÖYCEĞİZ",
      },
      {
        districtCode: 628,
        district: "MARMARİS",
      },
      {
        districtCode: 629,
        district: "MİLAS",
      },
      {
        districtCode: 630,
        district: "ORTACA",
      },
      {
        districtCode: 631,
        district: "ULA",
      },
      {
        districtCode: 632,
        district: "YATAĞAN",
      },
      {
        districtCode: 1109,
        district: "MENTEŞE",
      },
      {
        districtCode: 1111,
        district: "SEYDİKEMER",
      },
    ],
  },
  {
    code: 49,
    city: "MUŞ",
    districts: [
      {
        districtCode: 633,
        district: "MERKEZ",
      },
      {
        districtCode: 634,
        district: "BULANIK",
      },
      {
        districtCode: 635,
        district: "HASKÖY",
      },
      {
        districtCode: 636,
        district: "KORKUT",
      },
      {
        districtCode: 637,
        district: "MALAZGİRT",
      },
      {
        districtCode: 638,
        district: "VARTO",
      },
    ],
  },
  {
    code: 50,
    city: "NEVŞEHİR",
    districts: [
      {
        districtCode: 639,
        district: "MERKEZ",
      },
      {
        districtCode: 640,
        district: "ACIGÖL",
      },
      {
        districtCode: 641,
        district: "AVANOS",
      },
      {
        districtCode: 642,
        district: "DERİNKUYU",
      },
      {
        districtCode: 643,
        district: "GÜLŞEHİR",
      },
      {
        districtCode: 644,
        district: "HACIBEKTAŞ",
      },
      {
        districtCode: 645,
        district: "KOZAKLI",
      },
      {
        districtCode: 646,
        district: "ÜRGÜP",
      },
    ],
  },
  {
    code: 51,
    city: "NİĞDE",
    districts: [
      {
        districtCode: 647,
        district: "MERKEZ",
      },
      {
        districtCode: 648,
        district: "ALTUNHİSAR",
      },
      {
        districtCode: 649,
        district: "BOR",
      },
      {
        districtCode: 650,
        district: "ÇAMARDI",
      },
      {
        districtCode: 651,
        district: "ÇİFTLİK",
      },
      {
        districtCode: 652,
        district: "ULUKIŞLA",
      },
    ],
  },
  {
    code: 52,
    city: "ORDU",
    districts: [
      {
        districtCode: 654,
        district: "AKKUŞ",
      },
      {
        districtCode: 655,
        district: "AYBASTI",
      },
      {
        districtCode: 656,
        district: "ÇAMAŞ",
      },
      {
        districtCode: 657,
        district: "ÇATALPINAR",
      },
      {
        districtCode: 658,
        district: "ÇAYBAŞI",
      },
      {
        districtCode: 659,
        district: "FATSA",
      },
      {
        districtCode: 660,
        district: "GÖLKÖY",
      },
      {
        districtCode: 661,
        district: "GÜLYALI",
      },
      {
        districtCode: 662,
        district: "GÜRGENTEPE",
      },
      {
        districtCode: 663,
        district: "İKİZCE",
      },
      {
        districtCode: 664,
        district: "KABADÜZ",
      },
      {
        districtCode: 665,
        district: "KABATAŞ",
      },
      {
        districtCode: 666,
        district: "KORGAN",
      },
      {
        districtCode: 667,
        district: "KUMRU",
      },
      {
        districtCode: 668,
        district: "MESUDİYE",
      },
      {
        districtCode: 669,
        district: "PERŞEMBE",
      },
      {
        districtCode: 670,
        district: "ULUBEY",
      },
      {
        districtCode: 671,
        district: "ÜNYE",
      },
      {
        districtCode: 1007,
        district: "ALTINORDU",
      },
    ],
  },
  {
    code: 53,
    city: "RİZE",
    districts: [
      {
        districtCode: 672,
        district: "MERKEZ",
      },
      {
        districtCode: 673,
        district: "ARDEŞEN",
      },
      {
        districtCode: 674,
        district: "ÇAMLIHEMŞİN",
      },
      {
        districtCode: 675,
        district: "ÇAYELİ",
      },
      {
        districtCode: 676,
        district: "DEREPAZARI",
      },
      {
        districtCode: 677,
        district: "FINDIKLI",
      },
      {
        districtCode: 678,
        district: "GÜNEYSU",
      },
      {
        districtCode: 679,
        district: "HEMŞİN",
      },
      {
        districtCode: 680,
        district: "İKİZDERE",
      },
      {
        districtCode: 681,
        district: "İYİDERE",
      },
      {
        districtCode: 682,
        district: "KALKANDERE",
      },
      {
        districtCode: 683,
        district: "PAZAR",
      },
    ],
  },
  {
    code: 54,
    city: "SAKARYA",
    districts: [
      {
        districtCode: 685,
        district: "FERİZLİ",
      },
      {
        districtCode: 686,
        district: "SÖĞÜTLÜ",
      },
      {
        districtCode: 687,
        district: "AKYAZI",
      },
      {
        districtCode: 688,
        district: "GEYVE",
      },
      {
        districtCode: 689,
        district: "HENDEK",
      },
      {
        districtCode: 690,
        district: "KARAPÜRÇEK",
      },
      {
        districtCode: 691,
        district: "KARASU",
      },
      {
        districtCode: 692,
        district: "KAYNARCA",
      },
      {
        districtCode: 693,
        district: "KOCAALİ",
      },
      {
        districtCode: 694,
        district: "PAMUKOVA",
      },
      {
        districtCode: 695,
        district: "SAPANCA",
      },
      {
        districtCode: 696,
        district: "TARAKLI",
      },
      {
        districtCode: 968,
        district: "ADAPAZARI",
      },
      {
        districtCode: 969,
        district: "ARİFİYE",
      },
      {
        districtCode: 970,
        district: "ERENLER",
      },
      {
        districtCode: 971,
        district: "SERDİVAN",
      },
    ],
  },
  {
    code: 55,
    city: "SAMSUN",
    districts: [
      {
        districtCode: 698,
        district: "ALAÇAM",
      },
      {
        districtCode: 699,
        district: "ASARCIK",
      },
      {
        districtCode: 700,
        district: "AYVACIK",
      },
      {
        districtCode: 701,
        district: "BAFRA",
      },
      {
        districtCode: 702,
        district: "ÇARŞAMBA",
      },
      {
        districtCode: 703,
        district: "HAVZA",
      },
      {
        districtCode: 704,
        district: "KAVAK",
      },
      {
        districtCode: 705,
        district: "LADİK",
      },
      {
        districtCode: 706,
        district: "19 MAYIS",
      },
      {
        districtCode: 707,
        district: "SALIPAZARI",
      },
      {
        districtCode: 708,
        district: "TEKKEKÖY",
      },
      {
        districtCode: 709,
        district: "TERME",
      },
      {
        districtCode: 710,
        district: "VEZİRKÖPRÜ",
      },
      {
        districtCode: 711,
        district: "YAKAKENT",
      },
      {
        districtCode: 965,
        district: "ATAKUM",
      },
      {
        districtCode: 966,
        district: "CANİK",
      },
      {
        districtCode: 967,
        district: "İLKADIM",
      },
    ],
  },
  {
    code: 56,
    city: "SİİRT",
    districts: [
      {
        districtCode: 712,
        district: "MERKEZ",
      },
      {
        districtCode: 713,
        district: "TİLLO",
      },
      {
        districtCode: 714,
        district: "BAYKAN",
      },
      {
        districtCode: 715,
        district: "ERUH",
      },
      {
        districtCode: 716,
        district: "KURTALAN",
      },
      {
        districtCode: 717,
        district: "PERVARİ",
      },
      {
        districtCode: 718,
        district: "ŞİRVAN",
      },
    ],
  },
  {
    code: 57,
    city: "SİNOP",
    districts: [
      {
        districtCode: 719,
        district: "MERKEZ",
      },
      {
        districtCode: 720,
        district: "AYANCIK",
      },
      {
        districtCode: 721,
        district: "BOYABAT",
      },
      {
        districtCode: 722,
        district: "DİKMEN",
      },
      {
        districtCode: 723,
        district: "DURAĞAN",
      },
      {
        districtCode: 724,
        district: "ERFELEK",
      },
      {
        districtCode: 725,
        district: "GERZE",
      },
      {
        districtCode: 726,
        district: "SARAYDÜZÜ",
      },
      {
        districtCode: 727,
        district: "TÜRKELİ",
      },
    ],
  },
  {
    code: 58,
    city: "SİVAS",
    districts: [
      {
        districtCode: 728,
        district: "MERKEZ",
      },
      {
        districtCode: 729,
        district: "AKINCILAR",
      },
      {
        districtCode: 730,
        district: "ALTINYAYLA",
      },
      {
        districtCode: 731,
        district: "DİVRİĞİ",
      },
      {
        districtCode: 732,
        district: "DOĞANŞAR",
      },
      {
        districtCode: 733,
        district: "GEMEREK",
      },
      {
        districtCode: 734,
        district: "GÖLOVA",
      },
      {
        districtCode: 735,
        district: "GÜRÜN",
      },
      {
        districtCode: 736,
        district: "HAFİK",
      },
      {
        districtCode: 737,
        district: "İMRANLI",
      },
      {
        districtCode: 738,
        district: "KANGAL",
      },
      {
        districtCode: 739,
        district: "KOYULHİSAR",
      },
      {
        districtCode: 740,
        district: "SUŞEHRİ",
      },
      {
        districtCode: 741,
        district: "ŞARKIŞLA",
      },
      {
        districtCode: 742,
        district: "ULAŞ",
      },
      {
        districtCode: 743,
        district: "YILDIZELİ",
      },
      {
        districtCode: 744,
        district: "ZARA",
      },
    ],
  },
  {
    code: 59,
    city: "TEKİRDAĞ",
    districts: [
      {
        districtCode: 746,
        district: "ÇERKEZKÖY",
      },
      {
        districtCode: 747,
        district: "ÇORLU",
      },
      {
        districtCode: 748,
        district: "HAYRABOLU",
      },
      {
        districtCode: 749,
        district: "MALKARA",
      },
      {
        districtCode: 750,
        district: "MARMARAEREĞLİSİ",
      },
      {
        districtCode: 751,
        district: "MURATLI",
      },
      {
        districtCode: 752,
        district: "SARAY",
      },
      {
        districtCode: 753,
        district: "ŞARKÖY",
      },
      {
        districtCode: 1103,
        district: "SÜLEYMANPAŞA",
      },
      {
        districtCode: 1105,
        district: "KAPAKLI",
      },
      {
        districtCode: 1107,
        district: "ERGENE",
      },
    ],
  },
  {
    code: 60,
    city: "TOKAT",
    districts: [
      {
        districtCode: 754,
        district: "MERKEZ",
      },
      {
        districtCode: 755,
        district: "ALMUS",
      },
      {
        districtCode: 756,
        district: "ARTOVA",
      },
      {
        districtCode: 757,
        district: "BAŞÇİFTLİK",
      },
      {
        districtCode: 758,
        district: "ERBAA",
      },
      {
        districtCode: 759,
        district: "NİKSAR",
      },
      {
        districtCode: 760,
        district: "PAZAR",
      },
      {
        districtCode: 761,
        district: "REŞADİYE",
      },
      {
        districtCode: 762,
        district: "SULUSARAY",
      },
      {
        districtCode: 763,
        district: "TURHAL",
      },
      {
        districtCode: 764,
        district: "YEŞİLYURT",
      },
      {
        districtCode: 765,
        district: "ZİLE",
      },
    ],
  },
  {
    code: 61,
    city: "TRABZON",
    districts: [
      {
        districtCode: 767,
        district: "AKÇAABAT",
      },
      {
        districtCode: 768,
        district: "ARAKLI",
      },
      {
        districtCode: 769,
        district: "ARSİN",
      },
      {
        districtCode: 770,
        district: "BEŞİKDÜZÜ",
      },
      {
        districtCode: 771,
        district: "ÇARŞIBAŞI",
      },
      {
        districtCode: 772,
        district: "ÇAYKARA",
      },
      {
        districtCode: 773,
        district: "DERNEKPAZARI",
      },
      {
        districtCode: 774,
        district: "DÜZKÖY",
      },
      {
        districtCode: 775,
        district: "HAYRAT",
      },
      {
        districtCode: 776,
        district: "KÖPRÜBAŞI",
      },
      {
        districtCode: 777,
        district: "MAÇKA",
      },
      {
        districtCode: 778,
        district: "OF",
      },
      {
        districtCode: 779,
        district: "SÜRMENE",
      },
      {
        districtCode: 780,
        district: "ŞALPAZARI",
      },
      {
        districtCode: 781,
        district: "TONYA",
      },
      {
        districtCode: 782,
        district: "VAKFIKEBİR",
      },
      {
        districtCode: 783,
        district: "YOMRA",
      },
      {
        districtCode: 1029,
        district: "ORTAHİSAR",
      },
    ],
  },
  {
    code: 62,
    city: "TUNCELİ",
    districts: [
      {
        districtCode: 784,
        district: "MERKEZ",
      },
      {
        districtCode: 785,
        district: "ÇEMİŞGEZEK",
      },
      {
        districtCode: 786,
        district: "HOZAT",
      },
      {
        districtCode: 787,
        district: "MAZGİRT",
      },
      {
        districtCode: 788,
        district: "NAZIMİYE",
      },
      {
        districtCode: 789,
        district: "OVACIK",
      },
      {
        districtCode: 790,
        district: "PERTEK",
      },
      {
        districtCode: 791,
        district: "PÜLÜMÜR",
      },
    ],
  },
  {
    code: 63,
    city: "ŞANLIURFA",
    districts: [
      {
        districtCode: 793,
        district: "AKÇAKALE",
      },
      {
        districtCode: 794,
        district: "BİRECİK",
      },
      {
        districtCode: 795,
        district: "BOZOVA",
      },
      {
        districtCode: 796,
        district: "CEYLANPINAR",
      },
      {
        districtCode: 797,
        district: "HALFETİ",
      },
      {
        districtCode: 798,
        district: "HARRAN",
      },
      {
        districtCode: 799,
        district: "HİLVAN",
      },
      {
        districtCode: 800,
        district: "SİVEREK",
      },
      {
        districtCode: 801,
        district: "SURUÇ",
      },
      {
        districtCode: 802,
        district: "VİRANŞEHİR",
      },
      {
        districtCode: 1097,
        district: "EYYÜBİYE",
      },
      {
        districtCode: 1099,
        district: "HALİLİYE",
      },
      {
        districtCode: 1101,
        district: "KARAKÖPRÜ",
      },
    ],
  },
  {
    code: 64,
    city: "UŞAK",
    districts: [
      {
        districtCode: 803,
        district: "MERKEZ",
      },
      {
        districtCode: 804,
        district: "BANAZ",
      },
      {
        districtCode: 805,
        district: "EŞME",
      },
      {
        districtCode: 806,
        district: "KARAHALLI",
      },
      {
        districtCode: 807,
        district: "SİVASLI",
      },
      {
        districtCode: 808,
        district: "ULUBEY",
      },
    ],
  },
  {
    code: 65,
    city: "VAN",
    districts: [
      {
        districtCode: 810,
        district: "BAHÇESARAY",
      },
      {
        districtCode: 811,
        district: "BAŞKALE",
      },
      {
        districtCode: 812,
        district: "ÇALDIRAN",
      },
      {
        districtCode: 813,
        district: "ÇATAK",
      },
      {
        districtCode: 814,
        district: "EDREMİT",
      },
      {
        districtCode: 815,
        district: "ERCİŞ",
      },
      {
        districtCode: 816,
        district: "GEVAŞ",
      },
      {
        districtCode: 817,
        district: "GÜRPINAR",
      },
      {
        districtCode: 818,
        district: "MURADİYE",
      },
      {
        districtCode: 819,
        district: "ÖZALP",
      },
      {
        districtCode: 820,
        district: "SARAY",
      },
      {
        districtCode: 1033,
        district: "TUŞBA",
      },
      {
        districtCode: 1035,
        district: "İPEKYOLU",
      },
    ],
  },
  {
    code: 66,
    city: "YOZGAT",
    districts: [
      {
        districtCode: 821,
        district: "MERKEZ",
      },
      {
        districtCode: 822,
        district: "AKDAĞMADENİ",
      },
      {
        districtCode: 823,
        district: "AYDINCIK",
      },
      {
        districtCode: 824,
        district: "BOĞAZLIYAN",
      },
      {
        districtCode: 825,
        district: "ÇANDIR",
      },
      {
        districtCode: 826,
        district: "ÇAYIRALAN",
      },
      {
        districtCode: 827,
        district: "ÇEKEREK",
      },
      {
        districtCode: 828,
        district: "KADIŞEHRİ",
      },
      {
        districtCode: 829,
        district: "SARAYKENT",
      },
      {
        districtCode: 830,
        district: "SARIKAYA",
      },
      {
        districtCode: 831,
        district: "SORGUN",
      },
      {
        districtCode: 832,
        district: "ŞEFAATLİ",
      },
      {
        districtCode: 833,
        district: "YENİFAKILI",
      },
      {
        districtCode: 834,
        district: "YERKÖY",
      },
    ],
  },
  {
    code: 67,
    city: "ZONGULDAK",
    districts: [
      {
        districtCode: 835,
        district: "MERKEZ",
      },
      {
        districtCode: 836,
        district: "ALAPLI",
      },
      {
        districtCode: 837,
        district: "ÇAYCUMA",
      },
      {
        districtCode: 838,
        district: "DEVREK",
      },
      {
        districtCode: 839,
        district: "EREĞLİ",
      },
      {
        districtCode: 840,
        district: "GÖKÇEBEY",
      },
      {
        districtCode: 1039,
        district: "KİLİMLİ",
      },
      {
        districtCode: 1041,
        district: "KOZLU",
      },
    ],
  },
  {
    code: 68,
    city: "AKSARAY",
    districts: [
      {
        districtCode: 841,
        district: "MERKEZ",
      },
      {
        districtCode: 842,
        district: "AĞAÇÖREN",
      },
      {
        districtCode: 843,
        district: "ESKİL",
      },
      {
        districtCode: 844,
        district: "GÜLAĞAÇ",
      },
      {
        districtCode: 845,
        district: "GÜZELYURT",
      },
      {
        districtCode: 846,
        district: "ORTAKÖY",
      },
      {
        districtCode: 847,
        district: "SARIYAHŞİ",
      },
      {
        districtCode: 1121,
        district: "SULTANHANI",
      },
    ],
  },
  {
    code: 69,
    city: "BAYBURT",
    districts: [
      {
        districtCode: 848,
        district: "MERKEZ",
      },
      {
        districtCode: 849,
        district: "AYDINTEPE",
      },
      {
        districtCode: 850,
        district: "DEMİRÖZÜ",
      },
    ],
  },
  {
    code: 70,
    city: "KARAMAN",
    districts: [
      {
        districtCode: 851,
        district: "MERKEZ",
      },
      {
        districtCode: 852,
        district: "AYRANCI",
      },
      {
        districtCode: 853,
        district: "BAŞYAYLA",
      },
      {
        districtCode: 854,
        district: "ERMENEK",
      },
      {
        districtCode: 855,
        district: "KAZIMKARABEKİR",
      },
      {
        districtCode: 856,
        district: "SARIVELİLER",
      },
    ],
  },
  {
    code: 71,
    city: "KIRIKKALE",
    districts: [
      {
        districtCode: 861,
        district: "DELİCE",
      },
      {
        districtCode: 862,
        district: "KARAKEÇİLİ",
      },
      {
        districtCode: 863,
        district: "KESKİN",
      },
      {
        districtCode: 864,
        district: "SULAKYURT",
      },
      {
        districtCode: 865,
        district: "YAHŞİHAN",
      },
      {
        districtCode: 857,
        district: "MERKEZ",
      },
      {
        districtCode: 858,
        district: "BAHŞILI",
      },
      {
        districtCode: 859,
        district: "BALIŞEYH",
      },
      {
        districtCode: 860,
        district: "ÇELEBİ",
      },
    ],
  },
  {
    code: 72,
    city: "BATMAN",
    districts: [
      {
        districtCode: 866,
        district: "MERKEZ",
      },
      {
        districtCode: 867,
        district: "BEŞİRİ",
      },
      {
        districtCode: 868,
        district: "GERCÜŞ",
      },
      {
        districtCode: 869,
        district: "HASANKEYF",
      },
      {
        districtCode: 870,
        district: "KOZLUK",
      },
      {
        districtCode: 871,
        district: "SASON",
      },
    ],
  },
  {
    code: 73,
    city: "ŞIRNAK",
    districts: [
      {
        districtCode: 872,
        district: "MERKEZ",
      },
      {
        districtCode: 873,
        district: "BEYTÜŞŞEBAP",
      },
      {
        districtCode: 874,
        district: "CİZRE",
      },
      {
        districtCode: 875,
        district: "GÜÇLÜKONAK",
      },
      {
        districtCode: 876,
        district: "İDİL",
      },
      {
        districtCode: 877,
        district: "SİLOPİ",
      },
      {
        districtCode: 878,
        district: "ULUDERE",
      },
    ],
  },
  {
    code: 74,
    city: "BARTIN",
    districts: [
      {
        districtCode: 879,
        district: "MERKEZ",
      },
      {
        districtCode: 880,
        district: "AMASRA",
      },
      {
        districtCode: 881,
        district: "KURUCAŞİLE",
      },
      {
        districtCode: 882,
        district: "ULUS",
      },
    ],
  },
  {
    code: 75,
    city: "ARDAHAN",
    districts: [
      {
        districtCode: 883,
        district: "MERKEZ",
      },
      {
        districtCode: 884,
        district: "ÇILDIR",
      },
      {
        districtCode: 885,
        district: "DAMAL",
      },
      {
        districtCode: 886,
        district: "GÖLE",
      },
      {
        districtCode: 887,
        district: "HANAK",
      },
      {
        districtCode: 888,
        district: "POSOF",
      },
    ],
  },
  {
    code: 76,
    city: "IĞDIR",
    districts: [
      {
        districtCode: 889,
        district: "MERKEZ",
      },
      {
        districtCode: 890,
        district: "ARALIK",
      },
      {
        districtCode: 891,
        district: "KARAKOYUNLU",
      },
      {
        districtCode: 892,
        district: "TUZLUCA",
      },
    ],
  },
  {
    code: 77,
    city: "YALOVA",
    districts: [
      {
        districtCode: 893,
        district: "MERKEZ",
      },
      {
        districtCode: 894,
        district: "ALTINOVA",
      },
      {
        districtCode: 895,
        district: "ARMUTLU",
      },
      {
        districtCode: 896,
        district: "ÇINARCIK",
      },
      {
        districtCode: 897,
        district: "ÇİFTLİKKÖY",
      },
      {
        districtCode: 898,
        district: "TERMAL",
      },
    ],
  },
  {
    code: 78,
    city: "KARABÜK",
    districts: [
      {
        districtCode: 899,
        district: "MERKEZ",
      },
      {
        districtCode: 900,
        district: "EFLANİ",
      },
      {
        districtCode: 901,
        district: "ESKİPAZAR",
      },
      {
        districtCode: 902,
        district: "OVACIK",
      },
      {
        districtCode: 903,
        district: "SAFRANBOLU",
      },
      {
        districtCode: 904,
        district: "YENİCE",
      },
    ],
  },
  {
    code: 79,
    city: "KİLİS",
    districts: [
      {
        districtCode: 905,
        district: "MERKEZ",
      },
      {
        districtCode: 906,
        district: "ELBEYLİ",
      },
      {
        districtCode: 907,
        district: "MUSABEYLİ",
      },
      {
        districtCode: 908,
        district: "POLATELİ",
      },
    ],
  },
  {
    code: 80,
    city: "OSMANİYE",
    districts: [
      {
        districtCode: 909,
        district: "MERKEZ",
      },
      {
        districtCode: 910,
        district: "BAHÇE",
      },
      {
        districtCode: 911,
        district: "DÜZİÇİ",
      },
      {
        districtCode: 912,
        district: "HASANBEYLİ",
      },
      {
        districtCode: 913,
        district: "KADİRLİ",
      },
      {
        districtCode: 914,
        district: "SUMBAS",
      },
      {
        districtCode: 915,
        district: "TOPRAKKALE",
      },
    ],
  },
  {
    code: 81,
    city: "DÜZCE",
    districts: [
      {
        districtCode: 916,
        district: "MERKEZ",
      },
      {
        districtCode: 917,
        district: "AKÇAKOCA",
      },
      {
        districtCode: 918,
        district: "CUMAYERİ",
      },
      {
        districtCode: 919,
        district: "ÇİLİMLİ",
      },
      {
        districtCode: 920,
        district: "GÖLYAKA",
      },
      {
        districtCode: 921,
        district: "GÜMÜŞOVA",
      },
      {
        districtCode: 922,
        district: "KAYNAŞLI",
      },
      {
        districtCode: 923,
        district: "YIĞILCA",
      },
    ],
  },
];

export default cities;

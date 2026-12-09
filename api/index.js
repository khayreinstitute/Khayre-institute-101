// server/app.ts
import crypto from "crypto";
import express from "express";
import fs from "fs";
import os from "os";
import path from "path";
import dotenv from "dotenv";

// src/data/seedData.ts
var DEFAULT_SITE_SETTINGS = {
  heroBannerImage: "/src/assets/images/hero_banner_landscape_1796793147394.jpg",
  heroHeadlineSo: "Baro Beeraha. Dhis Ganacsi. Kori Mustaqbalkaaga.",
  heroHeadlineEn: "Learn Farming. Build Business. Grow Your Future.",
  heroSubtitleSo: "Barashada Beeraha iyo Dhisidda Ganacsi Beeraha ah \u2014 hel koorsooyin casri ah, buugaag PDF ah, iyo la-talin khubaro beeraha ah.",
  heroSubtitleEn: "Practical agri-technology courses, downloadable PDF manuals, and specialist farm advisory in Garowe, Puntland.",
  location: "Garowe, Puntland, Somalia",
  phone: "906775440",
  email: "info@khayreinstitute.so",
  workingHours: "Mon \u2013 Sat: 8:00 AM \u2013 6:00 PM"
};
var INITIAL_STORE_DATA = {
  siteSettings: DEFAULT_SITE_SETTINGS,
  courses: [
    {
      id: "course-drip-irrigation",
      title: "Naqshadeynta iyo Rakibidda Waraabka Dhibicda (Drip Irrigation)",
      category: "Nidaamka Waraabka",
      level: "Beginner",
      instructor: "Eng. Axmed Cabdullaahi Khayre",
      duration: "6 Toddobaad \xB7 18 Cashar",
      price: 49,
      rating: 4.9,
      studentsCount: 342,
      image: "/src/assets/images/project_drip_irrigation_1796791165578.jpg",
      featured: true,
      description: "Koorso dhammaystiran oo baraysa sida loo cabbiro cadaadiska biyaha, loogu xisaabiyo baahida dalagga, loona rakibo nidaamka waraabka dhibicda ee kaydiya ilaa 65% biyaha beeraha.",
      outcomes: [
        "Cabbiridda ciidda iyo qulqulka biyaha beerta (Flow Rate & Pressure)",
        "Xulashada tuubooyinka, shaandhooyinka (Filters), iyo bamka tamarta qorraxda",
        "Isku-darka nafaqaynta biyaha dhexmara (Fertigation Engineering)",
        "Dayactirka joogtada ah iyo ka hortagga xirmidda dhibicda"
      ],
      lessons: [
        {
          id: "l-drip-1",
          title: "Hordhac: Muhiimadda Waraabka Casriga ah ee Soomaaliya",
          duration: "14:20",
          isPreview: true,
          summary: "Falanqeyn ku saabsan sida waraabka dhibicdu u beddelo wax-soo-saarka gobollada kuleylaha iyo kaydinta biyaha wabiyada iyo ceelasha.",
          keyTakeaways: [
            "Farqiga u dhexeeya waraabka daadka (Flood) iyo dhibicda (Drip)",
            "Xisaabinta kharashka iyo soo-celinta maalgashiga (ROI 8 bilood)",
            "Doorashada dalagyada ku habboon nidaamka dhibicda"
          ],
          pdfTitle: "Buugga Hordhaca Waraabka Dhibicda (PDF)"
        },
        {
          id: "l-drip-2",
          title: "Xisaabinta Cadaadiska Biyaha iyo Cabirka Tuubooyinka",
          duration: "22:45",
          summary: "Baro qaacidooyinka injineernimo ee loo adeegsado Mainline, Sub-main, iyo Laterals si biyo siman u gaaraan geed kasta.",
          keyTakeaways: [
            "Cadaadiska bar iyo kPa ee nidaamka beeraha",
            "Xulashada Emitter spacing (20cm vs 30cm vs 50cm)",
            "Ka hortagga lumista cadaadiska dhulka jiirka leh"
          ],
          pdfTitle: "Jadwalka Cabirka Tuubooyinka (PDF)"
        },
        {
          id: "l-drip-3",
          title: "Ku Xiridda Bamka Tamarta Qorraxda iyo Shaandhooyinka",
          duration: "26:10",
          summary: "Habka saxda ah ee loogu xiro Disc Filter, Sand Media Filter, iyo nidaamka Solar Pumping si loo ilaaliyo cimriga tuubooyinka.",
          keyTakeaways: [
            "Noocyada shaandhooyinka biyaha webiga iyo kuwa ceelasha",
            "Xisaabinta awoodda Solar Panels (kW) ee beerta",
            "Nadiifinta toddobaadlaha ah (Backwashing)"
          ],
          pdfTitle: "Tilmaamaha Solar Pumping & Filtration (PDF)"
        }
      ],
      reviews: [
        {
          id: "rev-1",
          author: "Cabdiraxmaan Maxamed",
          role: "Beeralay Ganacsi \xB7 Afgooye",
          rating: 5,
          comment: "Kadib koorsadan waxaan beertayda 4-ta hiktar ah u beddelay waraabka dhibicda. Biyihii aan isticmaali jiray 60% ayay hoos u dheceen, yaanyaduna laba jibaar ayay u badatay.",
          date: "14 Nofeembar 2026"
        }
      ],
      quizzes: [
        {
          id: "q-drip-1",
          question: "Waa maxay boqolleyda biyaha uu kaydiyo nidaamka waraabka dhibicda marka loo eego waraabka daadka?",
          options: ["10% \u2013 15%", "50% \u2013 65%", "5% oo kaliya", "99%"],
          correctIndex: 1,
          explanation: "Waraabka dhibicdu wuxuu toos biyaha u gaarsiiyaa xididdada geedka, taas oo badbaadisa ilaa 65% biyaha."
        },
        {
          id: "q-drip-2",
          question: "Shaandhada (Filter) noocee ah ayaa ugu muhiimsan ka hortagga xirmidda dhibicyada marka la isticmaalo biyo webi?",
          options: ["Sand Media & Disc Filter", "Maro caadi ah", "Tuubo bir ah", "Biopump kaliya"],
          correctIndex: 0,
          explanation: "Sand Media iyo Disc Filter waxay qabtaan dhoobada iyo algae-ka biyaha webiga."
        }
      ]
    },
    {
      id: "course-greenhouse-mgmt",
      title: "Maamulka Greenhouses-ka Casriga ah iyo Dalagyada Qiimaha Sare",
      category: "Greenhouses",
      level: "Advanced",
      instructor: "Dr. Xaliimo Warsame Cali",
      duration: "8 Toddobaad \xB7 24 Cashar",
      price: 65,
      rating: 4.8,
      studentsCount: 215,
      image: "/src/assets/images/project_greenhouse_complex_1796791165574.jpg",
      featured: true,
      description: "Baro dhismaha iyo maamulka aqallada dhirta lagu xanaaneeyo (Greenhouses) ee cimilada diirran, xakamaynta kuleylka, qoyaanka, iyo tacabka yaanyada, basbaaska, iyo khudaarta suuqa sare.",
      outcomes: [
        "Naqshadeynta hawo-mareenka (Natural Ventilation) iyo shabagyada qorrax-celinta",
        "Maamulka qoyaanka, heerkulka, iyo ka hortagga cayayaanka gudaha",
        "Qorsheynta tacabka sanadka oo dhan (Crop Rotation & Trellising)",
        "Suuq-geynta iyo xisaabaadka faa\u2019iidada Greenhouse-ka"
      ],
      lessons: [
        {
          id: "l-gh-1",
          title: "Xulashada Goobta iyo Naqshadda Greenhouse-ka Cimilada Kulul",
          duration: "18:30",
          isPreview: true,
          summary: "Sidee loo jiheeyaa Greenhouse-ka si dabayshu u dhex marto una yaraato kuleylka xad-dhaafka ah.",
          keyTakeaways: [
            "Jihaynta Waqooyi-Koonfur vs Bari-Galbeed",
            "Dhererka saqafka iyo Shade Net (30% - 50%)",
            "Xulashada biraha iyo UV-treated Polythene"
          ],
          pdfTitle: "Naqshadda Dhismaha Greenhouse (PDF)"
        },
        {
          id: "l-gh-2",
          title: "Bacriminta iyo Nidaamka Coco-peat & Hydroponic Basics",
          duration: "24:15",
          summary: "Baro sida loogu beero meel aan ciid qabin ama ciid la nadiifiyay iyadoo la ilaalinayo pH iyo EC.",
          keyTakeaways: [
            "Cabbirka pH (5.5 - 6.5) iyo EC ee dalagyada",
            "Diyaarinta sariiraha (Raised Beds) iyo nadiifinta ciidda",
            "Jadwalka waraabka maalinlaha ah ee gudaha"
          ],
          pdfTitle: "Buugga pH & EC Control (PDF)"
        },
        {
          id: "l-gh-3",
          title: "Xakamaynta Cayayaanka iyo Cudurrada (IPM)",
          duration: "21:00",
          summary: "Hababka bayoolojiga ah iyo kuwa farsamo ee looga hortago Whitefly, Tuta absoluta, iyo fangaska.",
          keyTakeaways: [
            "Shabagyada Insect-proof iyo albaabada labanlaaban",
            "Dabinnada midabada (Yellow/Blue Sticky Traps)",
            "Habka badbaadada leh ee buufinta dhirta"
          ],
          pdfTitle: "Hagaha IPM ee Greenhouses (PDF)"
        }
      ],
      reviews: [
        {
          id: "rev-2",
          author: "Fartuun Xasan Nuur",
          role: "Maamule Beeraha \xB7 Baydhabo",
          rating: 5,
          comment: "Sharaxaadda ku saabsan hawo-siinta iyo xakamaynta Tuta absoluta waxay badbaadisay dalaggii xagaagan oo dhan.",
          date: "02 Diseembar 2026"
        }
      ],
      quizzes: [
        {
          id: "q-gh-1",
          question: "Heerkee ah pH ee ugu habboon dalagyada yaanyada iyo basbaaska gudaha Greenhouse-ka?",
          options: ["pH 3.0 \u2013 3.5", "pH 5.5 \u2013 6.5", "pH 8.5 \u2013 9.2", "pH 1.5"],
          correctIndex: 1,
          explanation: "Inta u dhexeysa pH 5.5 iyo 6.5 ayay xididdadu si buuxda u nuugaan nafaqooyinka NPK."
        }
      ]
    },
    {
      id: "course-soil-sensors",
      title: "Nafaqaynta Ciidda iyo Tiknoolajiyadda Dareemayaasha (Soil & IoT)",
      category: "Beero-falashada Casriga ah",
      level: "Beginner",
      instructor: "Dr. Xaliimo Warsame Cali",
      duration: "5 Toddobaad \xB7 15 Cashar",
      price: 39,
      rating: 4.9,
      studentsCount: 289,
      image: "/src/assets/images/course_soil_hydrology_1796791165685.jpg",
      featured: true,
      description: "Baro baaritaanka shaybaarka ciidda, fahamka NPK iyo macdanta yar-yar, iyo adeegsiga qalabka cabbira qoyaanka iyo nafaqada ciidda si loo kordhiyo tayada dalagga.",
      outcomes: [
        "Qaabka saxda ah ee looga qaado muunadda ciidda (Soil Sampling)",
        "Akhrinta natiijooyinka NPK, pH, iyo cusbooyinka ciidda (Salinity)",
        "Adeegsiga qalabka Soil Moisture & EC Sensors",
        "Samaynta bacrinta dabiiciga ah (Compost & Biochar)"
      ],
      lessons: [
        {
          id: "l-soil-1",
          title: "Fahamka Qaab-dhismeedka Ciidda iyo Nafaqooyinka Muhiimka ah",
          duration: "16:40",
          isPreview: true,
          summary: "Kala saarista ciidda dhoobada ah, ciid-cadka, iyo ciidda madow iyo saamaynta ay ku leeyihiin xididdada.",
          keyTakeaways: [
            "17-ka curiye ee dhirta u baahan tahay",
            "Calaamadaha lagu garto yaraanshaha Nitrogen, Phosphorus, Potassium",
            "Cabbirka saxda ah ee qoyaanka ciidda"
          ],
          pdfTitle: "Buugga Baaritaanka Ciidda (PDF)"
        },
        {
          id: "l-soil-2",
          title: "Isticmaalka Qalabka Dareemayaasha (Digital Sensors)",
          duration: "19:50",
          summary: "Sida loo rakibo loona akhriyo xogta qoyaanka iyo heerkulka ciidda ee xilliga dhabta ah.",
          keyTakeaways: [
            "Meesha la geliyo dareemayaasha (Root Zone Depth)",
            "Go\u2019aan qaadashada waraabka iyadoo la eegayo xogta",
            "Daryeelka iyo hubinta saxnaanta qalabka (Calibration)"
          ],
          pdfTitle: "Tilmaamaha Soil IoT Sensors (PDF)"
        }
      ],
      reviews: [
        {
          id: "rev-3",
          author: "Maxamuud Geeddi",
          role: "Arday Qalin-jabiyay \xB7 Jowhar",
          rating: 5,
          comment: "Koorso aad u fudud oo xog cilmiyeed ku dhisan. Hadda waxaan awoodaa inaan u akhriyo natiijada ciidda beeralayda deegaankayga.",
          date: "20 Nofeembar 2026"
        }
      ]
    },
    {
      id: "course-solar-agritech",
      title: "Tamarta Qorraxda ee Beeraha iyo Kaydinta Qaboojiyaha (Solar Cold Chain)",
      category: "Tamarta Beeraha",
      level: "Advanced",
      instructor: "Eng. Sharmaarke Ciise",
      duration: "4 Toddobaad \xB7 12 Cashar",
      price: 45,
      rating: 4.7,
      studentsCount: 164,
      image: "/src/assets/images/hero_modern_agritech_1796791165698.jpg",
      featured: false,
      description: "Yaree khasaaraha dalagga kadib goosashada (Post-harvest losses) adigoo baranaya naqshadeynta bamamka qorraxda iyo qaboojiyeyaasha beeraha ku shaqeeya cadceedda.",
      outcomes: [
        "Xisaabinta baahida tamarta ee bamka biyaha iyo qaboojiyaha",
        "Maamulka silsiladda qabow ee khudaarta iyo miraha",
        "Ilaalinta baytariyada iyo inverter-rada xaaladaha beeraha"
      ],
      lessons: [
        {
          id: "l-sol-1",
          title: "Xisaabinta Awoodda Qorraxda ee Waraabka Beeraha",
          duration: "17:15",
          isPreview: true,
          summary: "Sidee loo xushaa Solar Array ku habboon ceel 60 mitir ah ama wabi u dhow beerta.",
          keyTakeaways: [
            "Total Dynamic Head (TDH) iyo Flow rate",
            "AC vs DC Submersible Solar Pumps",
            "Ilaalinta xirmada qorraxda iyo nadiifinta"
          ],
          pdfTitle: "Xisaabiyaha Solar Pump (PDF)"
        }
      ],
      reviews: []
    }
  ],
  projects: [
    {
      id: "proj-afgooye-drip",
      title: "Nidaamka Waraabka Dhibicda & Tamarta Qorraxda ee Shabeelle",
      category: "Nidaamka Waraabka (Drip Irrigation)",
      location: "Afgooye, Shabeellaha Hoose",
      year: "2026",
      impactMetric: "62% Biyo-kaydin \xB7 +115% Wax-soo-saar",
      image: "/src/assets/images/project_drip_irrigation_1796791165578.jpg",
      galleryImages: [
        "/src/assets/images/project_drip_irrigation_1796791165578.jpg",
        "/src/assets/images/hero_modern_agritech_1796791165698.jpg"
      ],
      featured: true,
      summary: "Hirgelinta mashruuc 18-hiktar ah oo loogu talagalay iskaashatada beeralayda Afgooye, iyadoo laga guuray waraabkii daadka ee biyaha luminayay loona gudbay waraabka dhibicda ee ku shaqeeya tamarta qorraxda.",
      challenges: "Beeralayda waxaa haystay kharashka shidaalka matoorada oo aad u sarreeya, biyo lumis badan xilliyada jiilaalka, iyo ciidda oo cusboobaysay waraabka aan xakamaysnayn awgiis.",
      solution: "Kooxda injineerada Khayre Institute waxay rakibeen 3 bam oo tamarta qorraxda ku shaqeeya (15 kW midkiiba), shaandhooyinka ciidda ee labanlaaban, iyo 42,000 mitir oo tuubooyinka waraabka dhibicda ah oo leh nidaamka Fertigation.",
      results: [
        "62% hoos u dhac ku yimid biyaha la isticmaalo xilli-beereedkiiba",
        "$1,850 oo kharash shidaal ah oo bishii u baaqday iskaashatada",
        "Wax-soo-saarka basbaaska iyo yaanyada oo kordhay 115% 6 bilood gudahood",
        "34 beeralay ah oo la siiyay tababar joogto ah oo dayactirka ah"
      ]
    },
    {
      id: "proj-balcad-greenhouse",
      title: "Xarunta Greenhouses-ka Ganacsiga ee Balcad",
      category: "Greenhouses",
      location: "Balcad, Shabeellaha Dhexe",
      year: "2026",
      impactMetric: "8 Aqal-dhireed \xB7 48 Tan/Sanadkii",
      image: "/src/assets/images/project_greenhouse_complex_1796791165574.jpg",
      galleryImages: [
        "/src/assets/images/project_greenhouse_complex_1796791165574.jpg",
        "/src/assets/images/course_soil_hydrology_1796791165685.jpg"
      ],
      featured: true,
      summary: "Dhisidda iyo hawlgalinta 8 Greenhouse oo cabbirkiisu yahay 8m x 30m midkiiba, loona qorsheeyay soo saarista khudaar tayo sare leh sanadka oo dhan iyadoon la eegin cimilada dibadda.",
      challenges: "Kuleylka sare ee xagaaga iyo cayayaanka Tuta absoluta ayaa curyaamin jiray wax-soo-saarka yaanyada iyo khudaarta jilicsan ee suuqa Muqdisho.",
      solution: "Waxaa la dhisay Greenhouses leh saqaf sare oo hawo-mareen dabiici ah leh, shabagyada Insect-proof 50-mesh ah, iyo sariiro kor loo qaaday (Raised beds) oo nafaqada si sax ah loogu cabbiro.",
      results: [
        "Soo saarista 48 tan oo khudaar nadiif ah sanadkii (yaanyo, basbaas, iyo saladh)",
        "90% yaraanshaha cayayaanka iyadoo la dhimay adeegsiga sunta kiimikada",
        "16 dhalinyaro ah oo shaqo joogto ah iyo xirfad farsamo ka helay mashruuca"
      ]
    },
    {
      id: "proj-baydhabo-soil",
      title: "Mashruuca Nafaqaynta Ciidda iyo Dareemayaasha Cimilada",
      category: "Beero-falashada Casriga ah",
      location: "Baydhabo, Koonfur Galbeed",
      year: "2025",
      impactMetric: "250 Beeralay \xB7 +78% Dalagga Galleyga",
      image: "/src/assets/images/course_soil_hydrology_1796791165685.jpg",
      galleryImages: [
        "/src/assets/images/course_soil_hydrology_1796791165685.jpg",
        "/src/assets/images/hero_modern_agritech_1796791165698.jpg"
      ],
      featured: true,
      summary: "Barnaamij lagu baarayay tayada ciidda 45 beerood oo waaweyn, iyadoo la adeegsanayo dareemayaasha qoyaanka ciidda iyo qorshe bacrimin oo ku salaysan xogta shaybaarka.",
      challenges: "Tacabka roobka ku xiran oo hoos u dhacayay nabaad-guurka ciidda iyo macdanta oo yaraatay awgood, iyadoo beeralaydu isticmaalayeen bacrin aan ku habboonayn nooca ciiddooda.",
      solution: "Waxaa la sameeyay khariidadda nafaqada ciidda gobolka, waxaa la rakibay 12 xarumood oo cabbira qoyaanka ciidda (Soil Moisture Sensors), waxaana la baray soo saarista Compost tayo sare leh.",
      results: [
        "78% koror ah oo laga gaaray dalagga galleyga iyo digirta xilligii Deyrta",
        "35% kaydin ah oo ku timid kharashka bacriminta kadib baaritaanka saxda ah",
        "250 beeralay ah oo helay talooyinka maalinlaha ah ee qoyaanka ciidda"
      ]
    },
    {
      id: "proj-hargeysa-solar",
      title: "Beerta Tijaabada ee Tamarta Qorraxda iyo Kaydinta Qabow",
      category: "Tamarta Qorraxda Beeraha",
      location: "Gabiley & Hargeysa",
      year: "2025",
      impactMetric: "100% Solar \xB7 80% Yaraanshaha Khasaaraha",
      image: "/src/assets/images/hero_modern_agritech_1796791165698.jpg",
      galleryImages: [
        "/src/assets/images/hero_modern_agritech_1796791165698.jpg",
        "/src/assets/images/project_drip_irrigation_1796791165578.jpg"
      ],
      featured: false,
      summary: "Xarun isku dhafan oo soo saarta khudaarta degdegga u xumaata isla markaana leh qol qaboojiye (Solar Cold Room) oo khudaarta cusub ku haya ilaa 14 maalmood.",
      challenges: "Beeralayda waxay lumin jireen ku dhawaad 40% khudaartooda kahor inta aysan suuqa gaarin kulaylka iyo gaadiidka awgood.",
      solution: "Rakibidda qaboojiye ku shaqeeya tamarta qorraxda oo qaada 10 tan iyo nidaam waraab oo otomaatig ah.",
      results: [
        "Khasaaraha kadib goosashada wuxuu hoos ugu dhacay 8%",
        "Dakhliga beeralayda gobolka wuxuu kordhay 54%"
      ]
    }
  ],
  pdfResources: [
    {
      id: "pdf-farming-guide",
      title: "Farming Guide (PDF)",
      subtitle: "Hagaha Guud ee Beero-falashada Casriga ah",
      category: "Agri-Basics",
      pages: 48,
      price: 10,
      image: "/src/assets/images/course_soil_hydrology_1796791165685.jpg",
      description: "Buug dhammaystiran oo ka kooban diyaarinta ciidda, xulashada abuurka tayada leh, iyo maaraynta biyaha ee beeraha kuleylaha.",
      highlights: [
        "Jadwalka abuurka iyo fogaanta geedaha (Spacing charts)",
        "Tilmaamaha bacrinta dabiiciga ah iyo NPK",
        "Xakamaynta cudurrada caanka ah ee khudaarta"
      ]
    },
    {
      id: "pdf-greenhouse-manual",
      title: "Greenhouse Manual (PDF)",
      subtitle: "Buugga Dhismaha & Maamulka Aqalka Dhirta",
      category: "Greenhouses",
      pages: 64,
      price: 15,
      image: "/src/assets/images/project_greenhouse_complex_1796791165574.jpg",
      description: "Naqshado farsamo, cabbirka biraha, maamulka kuleylka iyo hawo-siinta, iyo jadwalka waraabka gudaha Greenhouse-ka.",
      highlights: [
        "Shaxda qalabka dhismaha (Bill of Quantities)",
        "Heerkulka & qoyaanka ugu habboon yaanyada iyo basbaaska",
        "Xakamaynta cayayaanka IPM ee gudaha"
      ]
    },
    {
      id: "pdf-business-plan",
      title: "Business Plan Template",
      subtitle: "Qorshaha Ganacsiga & Maalgashiga Beeraha",
      category: "Agri-Business",
      pages: 32,
      price: 20,
      image: "/src/assets/images/hero_modern_agritech_1796791165698.jpg",
      description: "Qaab diyaarsan oo aad ku xisaabin karto kharashka bilowga beerta, dakhliga la filayo, iyo soo-celinta maalgashiga (ROI) ee bangiyada ama maalgashadayaasha.",
      highlights: [
        "Xisaabaadka kharashka bilowga (CAPEX & OPEX)",
        "Qiyaasta dakhliga 3-da sano ee ugu horreysa",
        "Qaabka soo jeedinta maalgashadayaasha"
      ]
    },
    {
      id: "pdf-crop-calendar",
      title: "Crop Calendar (PDF)",
      subtitle: "Jadwalka Tacabka Xilliyada Gu\u2019 iyo Deyr",
      category: "Seasonal Planning",
      pages: 24,
      price: 10,
      image: "/src/assets/images/project_drip_irrigation_1796791165578.jpg",
      description: "Jadwal sanadeed ku hagaya xilliyada ugu habboon ee la beero dalagyada waaweyn, muddada bislaanshaha, iyo xilliga goosashada.",
      highlights: [
        "Kalandarka 12-ka bilood ee dalagyada Soomaaliya",
        "Muddada biyaha ugu muhiimsan geed kasta",
        "Isku-beddelka dalagyada (Crop Rotation Matrix)"
      ]
    }
  ],
  pdfPurchases: [],
  contactMessages: [],
  consultants: [
    {
      id: "cons-axmed",
      name: "Eng. Axmed Cabdullaahi Khayre",
      specialty: "Waraabka Casriga ah & Tamarta Qorraxda",
      experienceYears: 14,
      fee: 35,
      location: "Garowe, Puntland, Somalia (Toos / Online)",
      image: "/src/assets/images/consultant_eng_axmed_1796791165882.jpg",
      bio: "Injineer sare oo ku takhasusay naqshadeynta nidaamyada waraabka dhibicda (Drip Irrigation), biyo-xireennada yaryar, iyo ku xiridda tamarta qorraxda ee beeraha waaweyn.",
      availableDays: ["Sabti", "Axad", "Isniin", "Arbaco"]
    },
    {
      id: "cons-xaliimo",
      name: "Dr. Xaliimo Warsame Cali",
      specialty: "Nafaqaynta Ciidda & Maamulka Greenhouses",
      experienceYears: 11,
      fee: 40,
      location: "Garowe, Puntland, Somalia & Online (Zoom)",
      image: "/src/assets/images/consultant_dr_xaliimo_1796791166246.jpg",
      bio: "Khabiir haysta shahaadada PhD ee cilmiga ciidda (Soil Science), hoggaamisa shaybaarka baaritaanka ciidda, bacriminta saxda ah, iyo xakamaynta cudurrada dhirta.",
      availableDays: ["Axad", "Talaado", "Arbaco", "Khamiis"]
    },
    {
      id: "cons-sharmaarke",
      name: "Eng. Sharmaarke Ciise Maxamed",
      specialty: "Xanaanada Dhirta & Qorshaynta Beero Ganacsi",
      experienceYears: 9,
      fee: 30,
      location: "Garowe, Puntland & Online (Zoom)",
      bio: "La-taliye ku takhasusay diyaarinta qorshaha maalgashiga beeraha (Agri-Business Feasibility), xulashada abuurka tayada leh, iyo maaraynta dalagga.",
      availableDays: ["Sabti", "Isniin", "Talaado", "Khamiis"]
    }
  ],
  bookings: [
    {
      id: "bk-101",
      referenceCode: "KHY-BK-4821",
      consultantId: "cons-axmed",
      consultantName: "Eng. Axmed Cabdullaahi Khayre",
      date: "2026-12-12",
      timeSlot: "09:00",
      format: "Toos / In-person",
      clientName: "Saciid Cabdi Warsame",
      clientPhone: "+252 61 542 8910",
      clientEmail: "saciid.beeralay@example.com",
      notes: "Waxaan rabaa qiimaynta nidaamka waraabka dhibicda ee beer 6 hiktar ah oo ku taalla Balcad.",
      paymentMethod: "EVC Plus",
      amount: 35,
      status: "La Xaqiijiyay",
      createdAt: "2026-12-08T10:30:00.000Z"
    },
    {
      id: "bk-102",
      referenceCode: "KHY-BK-4822",
      consultantId: "cons-xaliimo",
      consultantName: "Dr. Xaliimo Warsame Cali",
      date: "2026-12-13",
      timeSlot: "11:00",
      format: "Online / Zoom",
      clientName: "Hodan Cabdiraxmaan Jaamac",
      clientPhone: "+252 63 441 2201",
      clientEmail: "hodan.agro@example.com",
      notes: "La-talin ku saabsan baaritaanka ciidda iyo pH-ga Greenhouse cusub oo Hargeysa laga dhisayo.",
      paymentMethod: "Zaad",
      amount: 40,
      status: "La Xaqiijiyay",
      createdAt: "2026-12-08T14:15:00.000Z"
    }
  ],
  enrollments: [
    {
      id: "enr-101",
      studentName: "Cabdiraxmaan Maxamed Yuusuf",
      studentEmail: "cabdiraxmaan@example.com",
      studentPhone: "+252 61 778 3311",
      courseId: "course-drip-irrigation",
      courseTitle: "Naqshadeynta iyo Rakibidda Waraabka Dhibicda (Drip Irrigation)",
      paymentMethod: "EVC Plus",
      amountPaid: 49,
      completedLessonIds: ["l-drip-1", "l-drip-2"],
      enrolledAt: "2026-12-01T09:00:00.000Z"
    },
    {
      id: "enr-102",
      studentName: "Fartuun Xasan Nuur",
      studentEmail: "fartuun.agro@example.com",
      studentPhone: "+252 61 901 4452",
      courseId: "course-soil-sensors",
      courseTitle: "Nafaqaynta Ciidda iyo Tiknoolajiyadda Dareemayaasha (Soil & IoT)",
      paymentMethod: "E-Dahab",
      amountPaid: 39,
      completedLessonIds: ["l-soil-1", "l-soil-2"],
      enrolledAt: "2026-11-25T11:20:00.000Z",
      quizScore: 2,
      quizTotal: 2,
      quizPassed: true,
      certificateId: "CERT-KHY-2026-0891",
      certificateIssuedAt: "2026-12-02T14:00:00.000Z"
    }
  ]
};

// server/app.ts
dotenv.config();
var IS_VERCEL = Boolean(process.env.VERCEL);
var BUNDLED_DATA_DIR = path.resolve(process.cwd(), "data");
var BUNDLED_DATA_FILE = path.join(BUNDLED_DATA_DIR, "store.json");
var BUNDLED_UPLOADS_DIR = path.join(BUNDLED_DATA_DIR, "uploads");
var DATA_DIR = IS_VERCEL ? path.join(os.tmpdir(), "khayre-institute-data") : BUNDLED_DATA_DIR;
var DATA_FILE = path.join(DATA_DIR, "store.json");
var UPLOADS_DIR = path.join(DATA_DIR, "uploads");
var SESSION_SECRET = (process.env.SESSION_SECRET || "").trim() || crypto.randomBytes(32).toString("hex");
var TOKEN_TTL_MS = 12 * 60 * 60 * 1e3;
var REVOKED_TOKENS = /* @__PURE__ */ new Set();
var memoryStore = null;
var ALLOWED_MIME_EXT = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov"
};
function sanitizeUrl(val) {
  if (typeof val !== "string") return "";
  const trimmed = val.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return trimmed;
    }
  } catch {
    return "";
  }
  return "";
}
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPasswordHash(password, stored) {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}
function safeStringEqual(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}
function verifyAdminCredentials(username, password, store) {
  const envUser = (process.env.ADMIN_USERNAME || "").trim();
  const envPass = (process.env.ADMIN_PASSWORD || "").trim();
  if (envUser && envPass) {
    return safeStringEqual(username.toLowerCase(), envUser.toLowerCase()) && safeStringEqual(password, envPass);
  }
  if (!store.adminAuth?.username || !store.adminAuth?.passwordHash) return false;
  return safeStringEqual(username.toLowerCase(), store.adminAuth.username.toLowerCase()) && verifyPasswordHash(password, store.adminAuth.passwordHash);
}
function isAdminConfigured(store) {
  const envConfigured = Boolean(
    (process.env.ADMIN_USERNAME || "").trim() && (process.env.ADMIN_PASSWORD || "").trim()
  );
  return envConfigured || Boolean(store.adminAuth?.username && store.adminAuth?.passwordHash);
}
function signTokenPayload(encodedPayload) {
  return crypto.createHmac("sha256", SESSION_SECRET).update(encodedPayload).digest("base64url");
}
function issueAdminToken(username) {
  const now = Date.now();
  const payload = {
    u: username,
    iat: now,
    exp: now + TOKEN_TTL_MS
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const sig = signTokenPayload(encoded);
  return `${encoded}.${sig}`;
}
function getSession(token) {
  if (!token || REVOKED_TOKENS.has(token)) return null;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return null;
  const expectedSig = signTokenPayload(encoded);
  const bufSig = Buffer.from(sig);
  const bufExpected = Buffer.from(expectedSig);
  if (bufSig.length !== bufExpected.length || !crypto.timingSafeEqual(bufSig, bufExpected)) {
    return null;
  }
  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    );
    if (!decoded.u || typeof decoded.exp !== "number") return null;
    if (Date.now() > decoded.exp) return null;
    return { username: decoded.u, expiresAt: decoded.exp };
  } catch {
    return null;
  }
}
function extractBearerToken(req) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return void 0;
  return auth.slice(7).trim();
}
function requireAdmin(req, res, next) {
  const session = getSession(extractBearerToken(req));
  if (!session) {
    res.status(401).json({ error: "Fadlan ku gal Username iyo Password-kaaga maamulka." });
    return;
  }
  next();
}
function normalizeStore(parsed) {
  return {
    courses: parsed.courses && parsed.courses.length > 0 ? parsed.courses : INITIAL_STORE_DATA.courses,
    projects: parsed.projects && parsed.projects.length > 0 ? parsed.projects : INITIAL_STORE_DATA.projects,
    consultants: parsed.consultants && parsed.consultants.length > 0 ? parsed.consultants : INITIAL_STORE_DATA.consultants,
    bookings: parsed.bookings ?? INITIAL_STORE_DATA.bookings,
    enrollments: parsed.enrollments ?? INITIAL_STORE_DATA.enrollments,
    pdfResources: parsed.pdfResources && parsed.pdfResources.length > 0 ? parsed.pdfResources : INITIAL_STORE_DATA.pdfResources,
    pdfPurchases: parsed.pdfPurchases ?? [],
    contactMessages: parsed.contactMessages ?? [],
    siteSettings: {
      ...DEFAULT_SITE_SETTINGS,
      ...parsed.siteSettings ?? {}
    },
    adminAuth: parsed.adminAuth
  };
}
function cloneInitialStore() {
  return JSON.parse(JSON.stringify(INITIAL_STORE_DATA));
}
function ensureStore() {
  if (memoryStore) {
    return memoryStore;
  }
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
  } catch {
  }
  const candidatePaths = IS_VERCEL ? [DATA_FILE, BUNDLED_DATA_FILE] : [DATA_FILE];
  for (const filePath of candidatePaths) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, "utf-8");
        const parsed = JSON.parse(raw);
        const merged = normalizeStore(parsed);
        memoryStore = merged;
        if (filePath !== DATA_FILE) {
          try {
            fs.writeFileSync(DATA_FILE, JSON.stringify(merged, null, 2), "utf-8");
          } catch {
          }
        }
        return merged;
      }
    } catch {
    }
  }
  const fallback = cloneInitialStore();
  memoryStore = fallback;
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(fallback, null, 2), "utf-8");
  } catch {
  }
  return fallback;
}
function saveStore(data) {
  memoryStore = data;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch {
  }
}
function buildPublicStore(store) {
  return {
    courses: store.courses,
    projects: store.projects,
    consultants: store.consultants,
    bookedSlots: store.bookings.map((b) => ({
      consultantId: b.consultantId,
      date: b.date,
      timeSlot: b.timeSlot,
      status: b.status
    })),
    pdfResources: store.pdfResources,
    siteSettings: store.siteSettings ?? DEFAULT_SITE_SETTINGS
  };
}
function sanitizeAdminStore(store) {
  const { adminAuth: _removed, ...safe } = store;
  return {
    ...safe,
    siteSettings: safe.siteSettings ?? DEFAULT_SITE_SETTINGS
  };
}
function createApiApp() {
  const app2 = express();
  app2.set("trust proxy", 1);
  ensureStore();
  app2.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });
  app2.use("/uploads", express.static(UPLOADS_DIR, { maxAge: "7d" }));
  if (IS_VERCEL && fs.existsSync(BUNDLED_UPLOADS_DIR)) {
    app2.use("/uploads", express.static(BUNDLED_UPLOADS_DIR, { maxAge: "7d" }));
  }
  app2.post(
    "/api/upload",
    requireAdmin,
    express.raw({
      type: [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "application/pdf",
        "video/mp4",
        "video/webm",
        "video/quicktime"
      ],
      limit: "80mb"
    }),
    (req, res) => {
      const contentType = (req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
      const ext = ALLOWED_MIME_EXT[contentType];
      if (!ext) {
        res.status(400).json({
          error: "Nooca faylka lama oggola. Isticmaal JPG, PNG, WEBP, PDF, ama MP4/WEBM."
        });
        return;
      }
      const body = req.body;
      if (!Buffer.isBuffer(body) || body.length === 0) {
        res.status(400).json({ error: "Faylku waa maran yahay." });
        return;
      }
      let decodedName = String(req.headers["x-filename"] || "file");
      try {
        decodedName = decodeURIComponent(decodedName);
      } catch {
      }
      const baseOnly = path.basename(decodedName, path.extname(decodedName)).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 48) || "asset";
      const safeName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${baseOnly}${ext}`;
      const targetPath = path.resolve(UPLOADS_DIR, safeName);
      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: "Magaca faylku ma saxna." });
        return;
      }
      try {
        if (!fs.existsSync(UPLOADS_DIR)) {
          fs.mkdirSync(UPLOADS_DIR, { recursive: true });
        }
        fs.writeFileSync(targetPath, body);
      } catch {
        res.status(500).json({
          error: "Kaydinta faylka wey fashilantay. Isticmaal link dibadda ah haddii faylku weyn yahay."
        });
        return;
      }
      res.status(201).json({
        url: `/uploads/${safeName}`,
        fileName: path.basename(decodedName).slice(0, 80),
        mimeType: contentType,
        size: body.length
      });
    }
  );
  app2.use(express.json({ limit: "5mb" }));
  app2.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      service: "khayre-agritech-platform",
      env: process.env.NODE_ENV || "development",
      runtime: IS_VERCEL ? "vercel-serverless" : "node-server"
    });
  });
  app2.get("/api/store", (_req, res) => {
    const store = ensureStore();
    res.json(buildPublicStore(store));
  });
  app2.get("/api/admin/status", (req, res) => {
    const store = ensureStore();
    const session = getSession(extractBearerToken(req));
    res.json({
      configured: isAdminConfigured(store),
      authenticated: Boolean(session),
      username: session?.username || null
    });
  });
  app2.post("/api/admin/bootstrap", (req, res) => {
    const store = ensureStore();
    if (isAdminConfigured(store)) {
      res.status(409).json({
        error: "Username iyo Password hore ayaa loo dejiyay. Fadlan ku gal foomka gelitaanka."
      });
      return;
    }
    const { username, password } = req.body;
    const cleanUser = (username || "").trim();
    const cleanPass = (password || "").trim();
    if (cleanUser.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(cleanUser)) {
      res.status(400).json({
        error: "Username-ku waa inuu ahaadaa ugu yaraan 3 xaraf (xarfo, lambar, . ama _)."
      });
      return;
    }
    if (cleanPass.length < 6) {
      res.status(400).json({
        error: "Password-ku waa inuu ahaadaa ugu yaraan 6 xaraf ama lambar."
      });
      return;
    }
    store.adminAuth = {
      username: cleanUser,
      passwordHash: hashPassword(cleanPass),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    saveStore(store);
    const token = issueAdminToken(cleanUser);
    res.status(201).json({
      token,
      username: cleanUser,
      data: sanitizeAdminStore(store)
    });
  });
  app2.post("/api/admin/login", (req, res) => {
    const store = ensureStore();
    if (!isAdminConfigured(store)) {
      res.status(400).json({ error: "Fadlan marka hore samee Username iyo Password." });
      return;
    }
    const { username, password } = req.body;
    const cleanUser = (username || "").trim();
    const cleanPass = (password || "").trim();
    if (!cleanUser || !cleanPass || !verifyAdminCredentials(cleanUser, cleanPass, store)) {
      res.status(401).json({ error: "Username-ka ama Password-ku waa khalad." });
      return;
    }
    const resolvedUsername = store.adminAuth?.username || process.env.ADMIN_USERNAME || cleanUser;
    const token = issueAdminToken(resolvedUsername);
    res.json({
      token,
      username: resolvedUsername,
      data: sanitizeAdminStore(store)
    });
  });
  app2.patch("/api/admin/credentials", requireAdmin, (req, res) => {
    const store = ensureStore();
    if ((process.env.ADMIN_USERNAME || "").trim() && (process.env.ADMIN_PASSWORD || "").trim()) {
      res.status(400).json({
        error: "Aqoonsiga maamulka waxaa hadda laga maamulaa server environment variables."
      });
      return;
    }
    const { currentPassword, newUsername, newPassword } = req.body;
    if (!currentPassword || !store.adminAuth || !verifyPasswordHash(currentPassword, store.adminAuth.passwordHash)) {
      res.status(401).json({ error: "Password-ka hadda jira ma saxna." });
      return;
    }
    const nextUser = (newUsername || store.adminAuth.username).trim();
    if (nextUser.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(nextUser)) {
      res.status(400).json({ error: "Username-ka cusub ma saxna." });
      return;
    }
    const nextPass = (newPassword || "").trim();
    if (nextPass && nextPass.length < 6) {
      res.status(400).json({ error: "Password-ka cusub waa inuu ahaadaa ugu yaraan 6 xaraf." });
      return;
    }
    store.adminAuth = {
      username: nextUser,
      passwordHash: nextPass ? hashPassword(nextPass) : store.adminAuth.passwordHash,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    saveStore(store);
    const token = issueAdminToken(nextUser);
    res.json({ ok: true, username: nextUser, token });
  });
  app2.post("/api/admin/logout", (req, res) => {
    const token = extractBearerToken(req);
    if (token) REVOKED_TOKENS.add(token);
    res.json({ ok: true });
  });
  app2.get("/api/admin/data", requireAdmin, (_req, res) => {
    const store = ensureStore();
    res.json(sanitizeAdminStore(store));
  });
  app2.patch("/api/admin/settings", requireAdmin, (req, res) => {
    const store = ensureStore();
    const body = req.body;
    const current = store.siteSettings ?? DEFAULT_SITE_SETTINGS;
    const nextSettings = {
      heroBannerImage: body.heroBannerImage !== void 0 ? sanitizeUrl(body.heroBannerImage) || DEFAULT_SITE_SETTINGS.heroBannerImage : current.heroBannerImage,
      heroHeadlineSo: body.heroHeadlineSo?.trim() || current.heroHeadlineSo,
      heroHeadlineEn: body.heroHeadlineEn?.trim() || current.heroHeadlineEn,
      heroSubtitleSo: body.heroSubtitleSo?.trim() || current.heroSubtitleSo,
      heroSubtitleEn: body.heroSubtitleEn?.trim() || current.heroSubtitleEn,
      location: body.location?.trim() || current.location,
      phone: body.phone?.trim() || current.phone,
      email: body.email?.trim() || current.email,
      workingHours: body.workingHours?.trim() || current.workingHours
    };
    store.siteSettings = nextSettings;
    saveStore(store);
    res.json(nextSettings);
  });
  app2.post("/api/student/lookup", (req, res) => {
    const store = ensureStore();
    const { identifier } = req.body;
    const q = (identifier || "").trim().toLowerCase();
    if (!q || q.length < 4) {
      res.status(400).json({ error: "Fadlan geli email-kaaga ama lambarka taleefankaaga." });
      return;
    }
    const matches = store.enrollments.filter(
      (e) => e.studentEmail.toLowerCase() === q || e.studentPhone.replace(/\s+/g, "").toLowerCase() === q.replace(/\s+/g, "")
    );
    res.json(matches);
  });
  app2.post("/api/bookings", (req, res) => {
    const store = ensureStore();
    const body = req.body;
    if (!body.consultantId || !body.date || !body.timeSlot || !body.clientName || !body.clientPhone || !body.clientEmail) {
      res.status(400).json({ error: "Fadlan buuxi dhammaan xogta muhiimka ah ee ballanta." });
      return;
    }
    const conflict = store.bookings.find(
      (b) => b.consultantId === body.consultantId && b.date === body.date && b.timeSlot === body.timeSlot && b.status !== "La Baajiyay"
    );
    if (conflict) {
      res.status(409).json({
        error: "Waqtigan la-taliyuhu hore ayuu u ballansan yahay. Fadlan dooro saacad kale."
      });
      return;
    }
    const consultant = store.consultants.find((c) => c.id === body.consultantId);
    const newBooking = {
      id: `bk-${Date.now()}`,
      referenceCode: `KHY-BK-${Math.floor(1e3 + Math.random() * 9e3)}`,
      consultantId: body.consultantId,
      consultantName: consultant?.name || body.consultantName || "Khabiir Khayre",
      date: body.date,
      timeSlot: body.timeSlot,
      format: body.format === "Toos / In-person" ? "Toos / In-person" : "Online / Zoom",
      clientName: body.clientName.trim(),
      clientPhone: body.clientPhone.trim(),
      clientEmail: body.clientEmail.trim(),
      notes: (body.notes || "").trim(),
      paymentMethod: body.paymentMethod || "EVC Plus",
      amount: consultant?.fee ?? body.amount ?? 35,
      status: "La Xaqiijiyay",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.bookings.unshift(newBooking);
    saveStore(store);
    res.status(201).json(newBooking);
  });
  app2.patch("/api/bookings/:id", requireAdmin, (req, res) => {
    const store = ensureStore();
    const idx = store.bookings.findIndex((b) => b.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: "Ballanta lama helin." });
      return;
    }
    const { status } = req.body;
    if (status && ["La Xaqiijiyay", "La Dhammeeyay", "La Baajiyay"].includes(status)) {
      store.bookings[idx].status = status;
      saveStore(store);
    }
    res.json(store.bookings[idx]);
  });
  app2.delete("/api/bookings/:id", requireAdmin, (req, res) => {
    const store = ensureStore();
    store.bookings = store.bookings.filter((b) => b.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });
  app2.post("/api/enrollments", (req, res) => {
    const store = ensureStore();
    const { studentName, studentEmail, studentPhone, courseIds, paymentMethod } = req.body;
    if (!studentName || !studentEmail || !studentPhone || !Array.isArray(courseIds) || courseIds.length === 0) {
      res.status(400).json({ error: "Xogta ardayga ama koorsooyinka la dooranayo waa qabyo." });
      return;
    }
    const created = [];
    for (const cid of courseIds) {
      const course = store.courses.find((c) => c.id === cid);
      if (!course) continue;
      const alreadyEnrolled = store.enrollments.find(
        (e) => e.courseId === cid && e.studentEmail.toLowerCase() === studentEmail.trim().toLowerCase()
      );
      if (alreadyEnrolled) {
        created.push(alreadyEnrolled);
        continue;
      }
      const newEnrollment = {
        id: `enr-${Date.now()}-${Math.floor(Math.random() * 1e3)}`,
        studentName: studentName.trim(),
        studentEmail: studentEmail.trim(),
        studentPhone: studentPhone.trim(),
        courseId: course.id,
        courseTitle: course.title,
        paymentMethod: paymentMethod || "EVC Plus",
        amountPaid: course.price,
        completedLessonIds: [],
        enrolledAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      course.studentsCount += 1;
      store.enrollments.unshift(newEnrollment);
      created.push(newEnrollment);
    }
    saveStore(store);
    res.status(201).json(created);
  });
  app2.patch("/api/enrollments/:id/progress", (req, res) => {
    const store = ensureStore();
    const enrollment = store.enrollments.find((e) => e.id === req.params.id);
    if (!enrollment) {
      res.status(404).json({ error: "Diiwaanka ardayga lama helin." });
      return;
    }
    const { lessonId, completed, quizScore, quizTotal, quizPassed } = req.body;
    if (lessonId) {
      const set = new Set(enrollment.completedLessonIds);
      if (completed === false) {
        set.delete(lessonId);
      } else {
        set.add(lessonId);
      }
      enrollment.completedLessonIds = Array.from(set);
    }
    if (typeof quizScore === "number" && typeof quizTotal === "number") {
      enrollment.quizScore = quizScore;
      enrollment.quizTotal = quizTotal;
      enrollment.quizPassed = Boolean(quizPassed);
    }
    const course = store.courses.find((c) => c.id === enrollment.courseId);
    const allLessonsDone = course && course.lessons.length > 0 && enrollment.completedLessonIds.length >= course.lessons.length;
    const quizOk = !course?.quizzes?.length || Boolean(enrollment.quizPassed);
    if (allLessonsDone && quizOk && !enrollment.certificateId) {
      enrollment.certificateId = `CERT-KHY-${(/* @__PURE__ */ new Date()).getFullYear()}-${Math.floor(1e3 + Math.random() * 9e3)}`;
      enrollment.certificateIssuedAt = (/* @__PURE__ */ new Date()).toISOString();
    }
    saveStore(store);
    res.json(enrollment);
  });
  app2.patch("/api/admin/enrollments/:id", requireAdmin, (req, res) => {
    const store = ensureStore();
    const enrollment = store.enrollments.find((e) => e.id === req.params.id);
    if (!enrollment) {
      res.status(404).json({ error: "Diiwaanka ardayga lama helin." });
      return;
    }
    const { action, completedLessonIds } = req.body;
    const course = store.courses.find((c) => c.id === enrollment.courseId);
    if (Array.isArray(completedLessonIds)) {
      enrollment.completedLessonIds = completedLessonIds;
    }
    if (action === "complete_all" && course) {
      enrollment.completedLessonIds = course.lessons.map((l) => l.id);
      if (course.quizzes && course.quizzes.length > 0) {
        enrollment.quizScore = course.quizzes.length;
        enrollment.quizTotal = course.quizzes.length;
        enrollment.quizPassed = true;
      }
    }
    if (action === "issue_certificate" || action === "complete_all") {
      if (!enrollment.certificateId) {
        enrollment.certificateId = `CERT-KHY-${(/* @__PURE__ */ new Date()).getFullYear()}-${Math.floor(1e3 + Math.random() * 9e3)}`;
      }
      enrollment.certificateIssuedAt = enrollment.certificateIssuedAt || (/* @__PURE__ */ new Date()).toISOString();
    } else if (action === "revoke_certificate") {
      delete enrollment.certificateId;
      delete enrollment.certificateIssuedAt;
    }
    saveStore(store);
    res.json(enrollment);
  });
  app2.post("/api/pdf-purchases", (req, res) => {
    const store = ensureStore();
    const { resourceId, buyerName, buyerEmail, buyerPhone, paymentMethod } = req.body;
    if (!resourceId || !buyerName || !buyerEmail || !buyerPhone) {
      res.status(400).json({ error: "Fadlan buuxi xogtaada si aad u soo dejiso buugga PDF-ka." });
      return;
    }
    const resource = store.pdfResources.find((r) => r.id === resourceId);
    if (!resource) {
      res.status(404).json({ error: "Buugga PDF-ka lama helin." });
      return;
    }
    const purchase = {
      id: `pdf-ord-${Date.now()}`,
      resourceId: resource.id,
      resourceTitle: resource.title,
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim(),
      buyerPhone: buyerPhone.trim(),
      paymentMethod: paymentMethod || "EVC Plus",
      amountPaid: resource.price,
      purchasedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.pdfPurchases.unshift(purchase);
    saveStore(store);
    res.status(201).json(purchase);
  });
  app2.post("/api/messages", (req, res) => {
    const store = ensureStore();
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      res.status(400).json({ error: "Fadlan buuxi magaca, email-ka, iyo fariinta." });
      return;
    }
    const msg = {
      id: `msg-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.contactMessages.unshift(msg);
    saveStore(store);
    res.status(201).json(msg);
  });
  app2.delete("/api/messages/:id", requireAdmin, (req, res) => {
    const store = ensureStore();
    store.contactMessages = store.contactMessages.filter((m) => m.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });
  app2.post("/api/courses", requireAdmin, (req, res) => {
    const store = ensureStore();
    const body = req.body;
    if (!body.title || !body.category || !body.instructor || body.price === void 0) {
      res.status(400).json({ error: "Fadlan buuxi cinwaanka, qaybta, macallinka, iyo qiimaha." });
      return;
    }
    const newCourse = {
      id: `course-${Date.now()}`,
      title: body.title.trim(),
      category: body.category.trim(),
      level: body.level === "Advanced" ? "Advanced" : "Beginner",
      instructor: body.instructor.trim(),
      duration: body.duration?.trim() || `${body.lessons?.length || 1} Cashar`,
      price: Math.max(0, Number(body.price) || 0),
      rating: 5,
      studentsCount: 0,
      image: body.image !== void 0 ? sanitizeUrl(body.image) : "/src/assets/images/course_soil_hydrology_1796791165685.jpg",
      previewVideoUrl: sanitizeUrl(body.previewVideoUrl),
      previewRemoved: Boolean(body.previewRemoved),
      description: body.description?.trim() || "Koorso casri ah oo loogu talagalay horumarinta xirfadda beeraha iyo tiknoolajiyadda.",
      outcomes: body.outcomes && body.outcomes.length > 0 ? body.outcomes : ["Fahamka aasaasiga ah ee tiknoolajiyadda beeraha"],
      lessons: body.lessons && body.lessons.length > 0 ? body.lessons.map((l, idx) => ({
        ...l,
        id: l.id || `l-${Date.now()}-${idx}`,
        videoUrl: sanitizeUrl(l.videoUrl),
        resourceUrl: sanitizeUrl(l.resourceUrl)
      })) : [
        {
          id: `l-${Date.now()}-1`,
          moduleTitle: "Module 1: Hordhac",
          title: "Hordhaca Koorsada iyo Qalabka",
          duration: "15:00",
          isPreview: true,
          summary: "Sharaxaad kooban oo ku saabsan waxa aad koorsadan ku baran doonto.",
          keyTakeaways: ["Qorshaha barashada", "Diyaarinta qalabka"],
          pdfTitle: "Buugga Ardayga (PDF)"
        }
      ],
      quizzes: Array.isArray(body.quizzes) ? body.quizzes : [],
      reviews: [],
      featured: Boolean(body.featured)
    };
    store.courses.unshift(newCourse);
    saveStore(store);
    res.status(201).json(newCourse);
  });
  app2.patch("/api/courses/:id", requireAdmin, (req, res) => {
    const store = ensureStore();
    const idx = store.courses.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: "Koorsada lama helin." });
      return;
    }
    const existing = store.courses[idx];
    const body = req.body;
    const updated = {
      ...existing,
      ...body,
      id: existing.id,
      title: body.title?.trim() || existing.title,
      category: body.category?.trim() || existing.category,
      instructor: body.instructor?.trim() || existing.instructor,
      duration: body.duration?.trim() || existing.duration,
      price: body.price !== void 0 ? Math.max(0, Number(body.price)) : existing.price,
      image: body.image !== void 0 ? sanitizeUrl(body.image) : existing.image,
      previewVideoUrl: body.previewVideoUrl !== void 0 ? sanitizeUrl(body.previewVideoUrl) : existing.previewVideoUrl,
      previewRemoved: body.previewRemoved !== void 0 ? Boolean(body.previewRemoved) : existing.previewRemoved,
      lessons: Array.isArray(body.lessons) ? body.lessons.map((l, i) => ({
        ...l,
        id: l.id || `l-${Date.now()}-${i}`,
        videoUrl: sanitizeUrl(l.videoUrl),
        resourceUrl: sanitizeUrl(l.resourceUrl)
      })) : existing.lessons,
      quizzes: Array.isArray(body.quizzes) ? body.quizzes : existing.quizzes
    };
    store.courses[idx] = updated;
    saveStore(store);
    res.json(updated);
  });
  app2.delete("/api/courses/:id", requireAdmin, (req, res) => {
    const store = ensureStore();
    store.courses = store.courses.filter((c) => c.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });
  app2.post("/api/pdfs", requireAdmin, (req, res) => {
    const store = ensureStore();
    const body = req.body;
    if (!body.title || body.price === void 0) {
      res.status(400).json({ error: "Fadlan buuxi cinwaanka buugga PDF-ka iyo qiimaha." });
      return;
    }
    const newPdf = {
      id: `pdf-${Date.now()}`,
      title: body.title.trim(),
      subtitle: body.subtitle?.trim() || "Hage Farsamo \xB7 Khayre Institute",
      category: body.category?.trim() || "Agri-Guide",
      pages: Math.max(1, Number(body.pages) || 24),
      price: Math.max(0, Number(body.price) || 0),
      image: body.image !== void 0 ? sanitizeUrl(body.image) : "",
      fileUrl: sanitizeUrl(body.fileUrl),
      fileName: body.fileName?.trim() || "",
      previewVideoUrl: sanitizeUrl(body.previewVideoUrl),
      description: body.description?.trim() || "Buug farsamo oo PDF ah oo loogu talagalay beeralayda iyo ardayda Khayre Institute.",
      highlights: body.highlights && body.highlights.length > 0 ? body.highlights : ["Tilmaamo wax-ku-ool ah oo beeraha", "Xisaabaad iyo shaxda tacabka"]
    };
    store.pdfResources.unshift(newPdf);
    saveStore(store);
    res.status(201).json(newPdf);
  });
  app2.patch("/api/pdfs/:id", requireAdmin, (req, res) => {
    const store = ensureStore();
    const idx = store.pdfResources.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: "Buugga PDF-ka lama helin." });
      return;
    }
    const existing = store.pdfResources[idx];
    const body = req.body;
    const updated = {
      ...existing,
      ...body,
      id: existing.id,
      title: body.title?.trim() || existing.title,
      subtitle: body.subtitle !== void 0 ? body.subtitle.trim() : existing.subtitle,
      category: body.category?.trim() || existing.category,
      pages: body.pages !== void 0 ? Math.max(1, Number(body.pages)) : existing.pages,
      price: body.price !== void 0 ? Math.max(0, Number(body.price)) : existing.price,
      image: body.image !== void 0 ? sanitizeUrl(body.image) : existing.image,
      fileUrl: body.fileUrl !== void 0 ? sanitizeUrl(body.fileUrl) : existing.fileUrl,
      previewVideoUrl: body.previewVideoUrl !== void 0 ? sanitizeUrl(body.previewVideoUrl) : existing.previewVideoUrl
    };
    store.pdfResources[idx] = updated;
    saveStore(store);
    res.json(updated);
  });
  app2.delete("/api/pdfs/:id", requireAdmin, (req, res) => {
    const store = ensureStore();
    store.pdfResources = store.pdfResources.filter((p) => p.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });
  app2.post("/api/consultants", requireAdmin, (req, res) => {
    const store = ensureStore();
    const body = req.body;
    if (!body.name || !body.specialty) {
      res.status(400).json({ error: "Fadlan buuxi magaca la-taliyaha iyo takhasuskiisa." });
      return;
    }
    const newConsultant = {
      id: `cons-${Date.now()}`,
      name: body.name.trim(),
      specialty: body.specialty.trim(),
      experienceYears: Math.max(1, Number(body.experienceYears) || 5),
      fee: Math.max(0, Number(body.fee) || 35),
      location: body.location?.trim() || "Garowe, Puntland, Somalia (Toos / Online)",
      image: body.image !== void 0 ? sanitizeUrl(body.image) : "/src/assets/images/consultant_eng_axmed_1796791165882.jpg",
      bio: body.bio?.trim() || "Khabiir beeraha ah oo bixiya la-talin xirfadeysan oo online ah iyo mid toos ah.",
      availableDays: body.availableDays && body.availableDays.length > 0 ? body.availableDays : ["Sabti", "Axad", "Isniin", "Arbaco"]
    };
    store.consultants.unshift(newConsultant);
    saveStore(store);
    res.status(201).json(newConsultant);
  });
  app2.patch("/api/consultants/:id", requireAdmin, (req, res) => {
    const store = ensureStore();
    const idx = store.consultants.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: "La-taliyaha lama helin." });
      return;
    }
    const existing = store.consultants[idx];
    const body = req.body;
    const updated = {
      ...existing,
      ...body,
      id: existing.id,
      name: body.name?.trim() || existing.name,
      specialty: body.specialty?.trim() || existing.specialty,
      experienceYears: body.experienceYears !== void 0 ? Math.max(1, Number(body.experienceYears)) : existing.experienceYears,
      fee: body.fee !== void 0 ? Math.max(0, Number(body.fee)) : existing.fee,
      image: body.image !== void 0 ? sanitizeUrl(body.image) : existing.image
    };
    store.consultants[idx] = updated;
    saveStore(store);
    res.json(updated);
  });
  app2.delete("/api/consultants/:id", requireAdmin, (req, res) => {
    const store = ensureStore();
    store.consultants = store.consultants.filter((c) => c.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });
  app2.post("/api/projects", requireAdmin, (req, res) => {
    const store = ensureStore();
    const body = req.body;
    if (!body.title || !body.category || !body.location || !body.year) {
      res.status(400).json({ error: "Fadlan buuxi cinwaanka, qaybta, goobta, iyo sanadka mashruuca." });
      return;
    }
    const img = sanitizeUrl(body.image) || "/src/assets/images/project_drip_irrigation_1796791165578.jpg";
    const newProject = {
      id: `proj-${Date.now()}`,
      title: body.title.trim(),
      category: body.category.trim(),
      location: body.location.trim(),
      year: body.year.trim(),
      impactMetric: body.impactMetric?.trim() || "+80% Wax-soo-saar",
      image: img,
      galleryImages: [img],
      summary: body.summary?.trim() || "Mashruuc cusub oo laga fuliyay horumarinta beeraha.",
      challenges: body.challenges?.trim() || "Caqabadaha waraabka iyo tayada ciidda.",
      solution: body.solution?.trim() || "Adeegsiga tiknoolajiyadda casriga ah ee Khayre Institute.",
      results: body.results && body.results.length > 0 ? body.results : ["Kordhinta wax-soo-saarka beeralayda", "Kaydinta biyaha iyo tamarta"],
      featured: Boolean(body.featured)
    };
    store.projects.unshift(newProject);
    saveStore(store);
    res.status(201).json(newProject);
  });
  app2.patch("/api/projects/:id", requireAdmin, (req, res) => {
    const store = ensureStore();
    const idx = store.projects.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: "Mashruuca lama helin." });
      return;
    }
    const existing = store.projects[idx];
    const body = req.body;
    const img = body.image !== void 0 ? sanitizeUrl(body.image) || existing.image : existing.image;
    const updated = {
      ...existing,
      ...body,
      id: existing.id,
      title: body.title?.trim() || existing.title,
      category: body.category?.trim() || existing.category,
      location: body.location?.trim() || existing.location,
      year: body.year?.trim() || existing.year,
      impactMetric: body.impactMetric?.trim() || existing.impactMetric,
      image: img,
      galleryImages: [img, ...existing.galleryImages.slice(1)],
      summary: body.summary?.trim() || existing.summary,
      challenges: body.challenges?.trim() || existing.challenges,
      solution: body.solution?.trim() || existing.solution,
      results: Array.isArray(body.results) && body.results.length > 0 ? body.results : existing.results
    };
    store.projects[idx] = updated;
    saveStore(store);
    res.json(updated);
  });
  app2.delete("/api/projects/:id", requireAdmin, (req, res) => {
    const store = ensureStore();
    store.projects = store.projects.filter((p) => p.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });
  app2.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });
  app2.use((err, _req, res, _next) => {
    if (err?.type === "entity.too.large" || err?.status === 413) {
      res.status(413).json({
        error: "Cabirka xogta ama faylku waa weyn yahay. Fadlan soo koob ama isticmaal link dibadda ah."
      });
      return;
    }
    if (err instanceof SyntaxError) {
      res.status(400).json({ error: "Xogta la soo diray qaabkeedu ma saxna." });
      return;
    }
    res.status(err?.status || 500).json({
      error: "Cilad farsamo ayaa ka dhacday server-ka."
    });
  });
  return app2;
}

// server/vercel.ts
var app = createApiApp();
function handler(req, res) {
  return app(req, res);
}
export {
  handler as default
};

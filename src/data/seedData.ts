import type { SiteSettings, StoreData } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_modern_agritech_1796791165698.jpg';
export const HERO_BANNER_IMAGE = '/src/assets/images/hero_banner_landscape_1796793147394.jpg';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroBannerImage: '/src/assets/images/hero_banner_landscape_1796793147394.jpg',
  heroHeadlineSo: 'Baro Beeraha. Dhis Ganacsi. Kori Mustaqbalkaaga.',
  heroHeadlineEn: 'Learn Farming. Build Business. Grow Your Future.',
  heroSubtitleSo:
    'Barashada Beeraha iyo Dhisidda Ganacsi Beeraha ah — hel koorsooyin casri ah, buugaag PDF ah, iyo la-talin khubaro beeraha ah.',
  heroSubtitleEn:
    'Practical agri-technology courses, downloadable PDF manuals, and specialist farm advisory in Garowe, Puntland.',
  location: 'Garowe, Puntland, Somalia',
  phone: '906775440',
  email: 'info@khayreinstitute.so',
  workingHours: 'Mon – Sat: 8:00 AM – 6:00 PM',
};

export const INITIAL_STORE_DATA: StoreData = {
  siteSettings: DEFAULT_SITE_SETTINGS,
  courses: [
    {
      id: 'course-drip-irrigation',
      title: 'Naqshadeynta iyo Rakibidda Waraabka Dhibicda (Drip Irrigation)',
      category: 'Nidaamka Waraabka',
      level: 'Beginner',
      instructor: 'Eng. Axmed Cabdullaahi Khayre',
      duration: '6 Toddobaad · 18 Cashar',
      price: 49,
      rating: 4.9,
      studentsCount: 342,
      image: '/src/assets/images/project_drip_irrigation_1796791165578.jpg',
      featured: true,
      description:
        'Koorso dhammaystiran oo baraysa sida loo cabbiro cadaadiska biyaha, loogu xisaabiyo baahida dalagga, loona rakibo nidaamka waraabka dhibicda ee kaydiya ilaa 65% biyaha beeraha.',
      outcomes: [
        'Cabbiridda ciidda iyo qulqulka biyaha beerta (Flow Rate & Pressure)',
        'Xulashada tuubooyinka, shaandhooyinka (Filters), iyo bamka tamarta qorraxda',
        'Isku-darka nafaqaynta biyaha dhexmara (Fertigation Engineering)',
        'Dayactirka joogtada ah iyo ka hortagga xirmidda dhibicda',
      ],
      lessons: [
        {
          id: 'l-drip-1',
          title: 'Hordhac: Muhiimadda Waraabka Casriga ah ee Soomaaliya',
          duration: '14:20',
          isPreview: true,
          summary:
            'Falanqeyn ku saabsan sida waraabka dhibicdu u beddelo wax-soo-saarka gobollada kuleylaha iyo kaydinta biyaha wabiyada iyo ceelasha.',
          keyTakeaways: [
            'Farqiga u dhexeeya waraabka daadka (Flood) iyo dhibicda (Drip)',
            'Xisaabinta kharashka iyo soo-celinta maalgashiga (ROI 8 bilood)',
            'Doorashada dalagyada ku habboon nidaamka dhibicda',
          ],
          pdfTitle: 'Buugga Hordhaca Waraabka Dhibicda (PDF)',
        },
        {
          id: 'l-drip-2',
          title: 'Xisaabinta Cadaadiska Biyaha iyo Cabirka Tuubooyinka',
          duration: '22:45',
          summary:
            'Baro qaacidooyinka injineernimo ee loo adeegsado Mainline, Sub-main, iyo Laterals si biyo siman u gaaraan geed kasta.',
          keyTakeaways: [
            'Cadaadiska bar iyo kPa ee nidaamka beeraha',
            'Xulashada Emitter spacing (20cm vs 30cm vs 50cm)',
            'Ka hortagga lumista cadaadiska dhulka jiirka leh',
          ],
          pdfTitle: 'Jadwalka Cabirka Tuubooyinka (PDF)',
        },
        {
          id: 'l-drip-3',
          title: 'Ku Xiridda Bamka Tamarta Qorraxda iyo Shaandhooyinka',
          duration: '26:10',
          summary:
            'Habka saxda ah ee loogu xiro Disc Filter, Sand Media Filter, iyo nidaamka Solar Pumping si loo ilaaliyo cimriga tuubooyinka.',
          keyTakeaways: [
            'Noocyada shaandhooyinka biyaha webiga iyo kuwa ceelasha',
            'Xisaabinta awoodda Solar Panels (kW) ee beerta',
            'Nadiifinta toddobaadlaha ah (Backwashing)',
          ],
          pdfTitle: 'Tilmaamaha Solar Pumping & Filtration (PDF)',
        },
      ],
      reviews: [
        {
          id: 'rev-1',
          author: 'Cabdiraxmaan Maxamed',
          role: 'Beeralay Ganacsi · Afgooye',
          rating: 5,
          comment:
            'Kadib koorsadan waxaan beertayda 4-ta hiktar ah u beddelay waraabka dhibicda. Biyihii aan isticmaali jiray 60% ayay hoos u dheceen, yaanyaduna laba jibaar ayay u badatay.',
          date: '14 Nofeembar 2026',
        },
      ],
      quizzes: [
        {
          id: 'q-drip-1',
          question: 'Waa maxay boqolleyda biyaha uu kaydiyo nidaamka waraabka dhibicda marka loo eego waraabka daadka?',
          options: ['10% – 15%', '50% – 65%', '5% oo kaliya', '99%'],
          correctIndex: 1,
          explanation: 'Waraabka dhibicdu wuxuu toos biyaha u gaarsiiyaa xididdada geedka, taas oo badbaadisa ilaa 65% biyaha.',
        },
        {
          id: 'q-drip-2',
          question: 'Shaandhada (Filter) noocee ah ayaa ugu muhiimsan ka hortagga xirmidda dhibicyada marka la isticmaalo biyo webi?',
          options: ['Sand Media & Disc Filter', 'Maro caadi ah', 'Tuubo bir ah', 'Biopump kaliya'],
          correctIndex: 0,
          explanation: 'Sand Media iyo Disc Filter waxay qabtaan dhoobada iyo algae-ka biyaha webiga.',
        },
      ],
    },
    {
      id: 'course-greenhouse-mgmt',
      title: 'Maamulka Greenhouses-ka Casriga ah iyo Dalagyada Qiimaha Sare',
      category: 'Greenhouses',
      level: 'Advanced',
      instructor: 'Dr. Xaliimo Warsame Cali',
      duration: '8 Toddobaad · 24 Cashar',
      price: 65,
      rating: 4.8,
      studentsCount: 215,
      image: '/src/assets/images/project_greenhouse_complex_1796791165574.jpg',
      featured: true,
      description:
        'Baro dhismaha iyo maamulka aqallada dhirta lagu xanaaneeyo (Greenhouses) ee cimilada diirran, xakamaynta kuleylka, qoyaanka, iyo tacabka yaanyada, basbaaska, iyo khudaarta suuqa sare.',
      outcomes: [
        'Naqshadeynta hawo-mareenka (Natural Ventilation) iyo shabagyada qorrax-celinta',
        'Maamulka qoyaanka, heerkulka, iyo ka hortagga cayayaanka gudaha',
        'Qorsheynta tacabka sanadka oo dhan (Crop Rotation & Trellising)',
        'Suuq-geynta iyo xisaabaadka faa’iidada Greenhouse-ka',
      ],
      lessons: [
        {
          id: 'l-gh-1',
          title: 'Xulashada Goobta iyo Naqshadda Greenhouse-ka Cimilada Kulul',
          duration: '18:30',
          isPreview: true,
          summary:
            'Sidee loo jiheeyaa Greenhouse-ka si dabayshu u dhex marto una yaraato kuleylka xad-dhaafka ah.',
          keyTakeaways: [
            'Jihaynta Waqooyi-Koonfur vs Bari-Galbeed',
            'Dhererka saqafka iyo Shade Net (30% - 50%)',
            'Xulashada biraha iyo UV-treated Polythene',
          ],
          pdfTitle: 'Naqshadda Dhismaha Greenhouse (PDF)',
        },
        {
          id: 'l-gh-2',
          title: 'Bacriminta iyo Nidaamka Coco-peat & Hydroponic Basics',
          duration: '24:15',
          summary:
            'Baro sida loogu beero meel aan ciid qabin ama ciid la nadiifiyay iyadoo la ilaalinayo pH iyo EC.',
          keyTakeaways: [
            'Cabbirka pH (5.5 - 6.5) iyo EC ee dalagyada',
            'Diyaarinta sariiraha (Raised Beds) iyo nadiifinta ciidda',
            'Jadwalka waraabka maalinlaha ah ee gudaha',
          ],
          pdfTitle: 'Buugga pH & EC Control (PDF)',
        },
        {
          id: 'l-gh-3',
          title: 'Xakamaynta Cayayaanka iyo Cudurrada (IPM)',
          duration: '21:00',
          summary:
            'Hababka bayoolojiga ah iyo kuwa farsamo ee looga hortago Whitefly, Tuta absoluta, iyo fangaska.',
          keyTakeaways: [
            'Shabagyada Insect-proof iyo albaabada labanlaaban',
            'Dabinnada midabada (Yellow/Blue Sticky Traps)',
            'Habka badbaadada leh ee buufinta dhirta',
          ],
          pdfTitle: 'Hagaha IPM ee Greenhouses (PDF)',
        },
      ],
      reviews: [
        {
          id: 'rev-2',
          author: 'Fartuun Xasan Nuur',
          role: 'Maamule Beeraha · Baydhabo',
          rating: 5,
          comment:
            'Sharaxaadda ku saabsan hawo-siinta iyo xakamaynta Tuta absoluta waxay badbaadisay dalaggii xagaagan oo dhan.',
          date: '02 Diseembar 2026',
        },
      ],
      quizzes: [
        {
          id: 'q-gh-1',
          question: 'Heerkee ah pH ee ugu habboon dalagyada yaanyada iyo basbaaska gudaha Greenhouse-ka?',
          options: ['pH 3.0 – 3.5', 'pH 5.5 – 6.5', 'pH 8.5 – 9.2', 'pH 1.5'],
          correctIndex: 1,
          explanation: 'Inta u dhexeysa pH 5.5 iyo 6.5 ayay xididdadu si buuxda u nuugaan nafaqooyinka NPK.',
        },
      ],
    },
    {
      id: 'course-soil-sensors',
      title: 'Nafaqaynta Ciidda iyo Tiknoolajiyadda Dareemayaasha (Soil & IoT)',
      category: 'Beero-falashada Casriga ah',
      level: 'Beginner',
      instructor: 'Dr. Xaliimo Warsame Cali',
      duration: '5 Toddobaad · 15 Cashar',
      price: 39,
      rating: 4.9,
      studentsCount: 289,
      image: '/src/assets/images/course_soil_hydrology_1796791165685.jpg',
      featured: true,
      description:
        'Baro baaritaanka shaybaarka ciidda, fahamka NPK iyo macdanta yar-yar, iyo adeegsiga qalabka cabbira qoyaanka iyo nafaqada ciidda si loo kordhiyo tayada dalagga.',
      outcomes: [
        'Qaabka saxda ah ee looga qaado muunadda ciidda (Soil Sampling)',
        'Akhrinta natiijooyinka NPK, pH, iyo cusbooyinka ciidda (Salinity)',
        'Adeegsiga qalabka Soil Moisture & EC Sensors',
        'Samaynta bacrinta dabiiciga ah (Compost & Biochar)',
      ],
      lessons: [
        {
          id: 'l-soil-1',
          title: 'Fahamka Qaab-dhismeedka Ciidda iyo Nafaqooyinka Muhiimka ah',
          duration: '16:40',
          isPreview: true,
          summary:
            'Kala saarista ciidda dhoobada ah, ciid-cadka, iyo ciidda madow iyo saamaynta ay ku leeyihiin xididdada.',
          keyTakeaways: [
            '17-ka curiye ee dhirta u baahan tahay',
            'Calaamadaha lagu garto yaraanshaha Nitrogen, Phosphorus, Potassium',
            'Cabbirka saxda ah ee qoyaanka ciidda',
          ],
          pdfTitle: 'Buugga Baaritaanka Ciidda (PDF)',
        },
        {
          id: 'l-soil-2',
          title: 'Isticmaalka Qalabka Dareemayaasha (Digital Sensors)',
          duration: '19:50',
          summary:
            'Sida loo rakibo loona akhriyo xogta qoyaanka iyo heerkulka ciidda ee xilliga dhabta ah.',
          keyTakeaways: [
            'Meesha la geliyo dareemayaasha (Root Zone Depth)',
            'Go’aan qaadashada waraabka iyadoo la eegayo xogta',
            'Daryeelka iyo hubinta saxnaanta qalabka (Calibration)',
          ],
          pdfTitle: 'Tilmaamaha Soil IoT Sensors (PDF)',
        },
      ],
      reviews: [
        {
          id: 'rev-3',
          author: 'Maxamuud Geeddi',
          role: 'Arday Qalin-jabiyay · Jowhar',
          rating: 5,
          comment:
            'Koorso aad u fudud oo xog cilmiyeed ku dhisan. Hadda waxaan awoodaa inaan u akhriyo natiijada ciidda beeralayda deegaankayga.',
          date: '20 Nofeembar 2026',
        },
      ],
    },
    {
      id: 'course-solar-agritech',
      title: 'Tamarta Qorraxda ee Beeraha iyo Kaydinta Qaboojiyaha (Solar Cold Chain)',
      category: 'Tamarta Beeraha',
      level: 'Advanced',
      instructor: 'Eng. Sharmaarke Ciise',
      duration: '4 Toddobaad · 12 Cashar',
      price: 45,
      rating: 4.7,
      studentsCount: 164,
      image: '/src/assets/images/hero_modern_agritech_1796791165698.jpg',
      featured: false,
      description:
        'Yaree khasaaraha dalagga kadib goosashada (Post-harvest losses) adigoo baranaya naqshadeynta bamamka qorraxda iyo qaboojiyeyaasha beeraha ku shaqeeya cadceedda.',
      outcomes: [
        'Xisaabinta baahida tamarta ee bamka biyaha iyo qaboojiyaha',
        'Maamulka silsiladda qabow ee khudaarta iyo miraha',
        'Ilaalinta baytariyada iyo inverter-rada xaaladaha beeraha',
      ],
      lessons: [
        {
          id: 'l-sol-1',
          title: 'Xisaabinta Awoodda Qorraxda ee Waraabka Beeraha',
          duration: '17:15',
          isPreview: true,
          summary:
            'Sidee loo xushaa Solar Array ku habboon ceel 60 mitir ah ama wabi u dhow beerta.',
          keyTakeaways: [
            'Total Dynamic Head (TDH) iyo Flow rate',
            'AC vs DC Submersible Solar Pumps',
            'Ilaalinta xirmada qorraxda iyo nadiifinta',
          ],
          pdfTitle: 'Xisaabiyaha Solar Pump (PDF)',
        },
      ],
      reviews: [],
    },
  ],
  projects: [
    {
      id: 'proj-afgooye-drip',
      title: 'Nidaamka Waraabka Dhibicda & Tamarta Qorraxda ee Shabeelle',
      category: 'Nidaamka Waraabka (Drip Irrigation)',
      location: 'Afgooye, Shabeellaha Hoose',
      year: '2026',
      impactMetric: '62% Biyo-kaydin · +115% Wax-soo-saar',
      image: '/src/assets/images/project_drip_irrigation_1796791165578.jpg',
      galleryImages: [
        '/src/assets/images/project_drip_irrigation_1796791165578.jpg',
        '/src/assets/images/hero_modern_agritech_1796791165698.jpg',
      ],
      featured: true,
      summary:
        'Hirgelinta mashruuc 18-hiktar ah oo loogu talagalay iskaashatada beeralayda Afgooye, iyadoo laga guuray waraabkii daadka ee biyaha luminayay loona gudbay waraabka dhibicda ee ku shaqeeya tamarta qorraxda.',
      challenges:
        'Beeralayda waxaa haystay kharashka shidaalka matoorada oo aad u sarreeya, biyo lumis badan xilliyada jiilaalka, iyo ciidda oo cusboobaysay waraabka aan xakamaysnayn awgiis.',
      solution:
        'Kooxda injineerada Khayre Institute waxay rakibeen 3 bam oo tamarta qorraxda ku shaqeeya (15 kW midkiiba), shaandhooyinka ciidda ee labanlaaban, iyo 42,000 mitir oo tuubooyinka waraabka dhibicda ah oo leh nidaamka Fertigation.',
      results: [
        '62% hoos u dhac ku yimid biyaha la isticmaalo xilli-beereedkiiba',
        '$1,850 oo kharash shidaal ah oo bishii u baaqday iskaashatada',
        'Wax-soo-saarka basbaaska iyo yaanyada oo kordhay 115% 6 bilood gudahood',
        '34 beeralay ah oo la siiyay tababar joogto ah oo dayactirka ah',
      ],
    },
    {
      id: 'proj-balcad-greenhouse',
      title: 'Xarunta Greenhouses-ka Ganacsiga ee Balcad',
      category: 'Greenhouses',
      location: 'Balcad, Shabeellaha Dhexe',
      year: '2026',
      impactMetric: '8 Aqal-dhireed · 48 Tan/Sanadkii',
      image: '/src/assets/images/project_greenhouse_complex_1796791165574.jpg',
      galleryImages: [
        '/src/assets/images/project_greenhouse_complex_1796791165574.jpg',
        '/src/assets/images/course_soil_hydrology_1796791165685.jpg',
      ],
      featured: true,
      summary:
        'Dhisidda iyo hawlgalinta 8 Greenhouse oo cabbirkiisu yahay 8m x 30m midkiiba, loona qorsheeyay soo saarista khudaar tayo sare leh sanadka oo dhan iyadoon la eegin cimilada dibadda.',
      challenges:
        'Kuleylka sare ee xagaaga iyo cayayaanka Tuta absoluta ayaa curyaamin jiray wax-soo-saarka yaanyada iyo khudaarta jilicsan ee suuqa Muqdisho.',
      solution:
        'Waxaa la dhisay Greenhouses leh saqaf sare oo hawo-mareen dabiici ah leh, shabagyada Insect-proof 50-mesh ah, iyo sariiro kor loo qaaday (Raised beds) oo nafaqada si sax ah loogu cabbiro.',
      results: [
        'Soo saarista 48 tan oo khudaar nadiif ah sanadkii (yaanyo, basbaas, iyo saladh)',
        '90% yaraanshaha cayayaanka iyadoo la dhimay adeegsiga sunta kiimikada',
        '16 dhalinyaro ah oo shaqo joogto ah iyo xirfad farsamo ka helay mashruuca',
      ],
    },
    {
      id: 'proj-baydhabo-soil',
      title: 'Mashruuca Nafaqaynta Ciidda iyo Dareemayaasha Cimilada',
      category: 'Beero-falashada Casriga ah',
      location: 'Baydhabo, Koonfur Galbeed',
      year: '2025',
      impactMetric: '250 Beeralay · +78% Dalagga Galleyga',
      image: '/src/assets/images/course_soil_hydrology_1796791165685.jpg',
      galleryImages: [
        '/src/assets/images/course_soil_hydrology_1796791165685.jpg',
        '/src/assets/images/hero_modern_agritech_1796791165698.jpg',
      ],
      featured: true,
      summary:
        'Barnaamij lagu baarayay tayada ciidda 45 beerood oo waaweyn, iyadoo la adeegsanayo dareemayaasha qoyaanka ciidda iyo qorshe bacrimin oo ku salaysan xogta shaybaarka.',
      challenges:
        'Tacabka roobka ku xiran oo hoos u dhacayay nabaad-guurka ciidda iyo macdanta oo yaraatay awgood, iyadoo beeralaydu isticmaalayeen bacrin aan ku habboonayn nooca ciiddooda.',
      solution:
        'Waxaa la sameeyay khariidadda nafaqada ciidda gobolka, waxaa la rakibay 12 xarumood oo cabbira qoyaanka ciidda (Soil Moisture Sensors), waxaana la baray soo saarista Compost tayo sare leh.',
      results: [
        '78% koror ah oo laga gaaray dalagga galleyga iyo digirta xilligii Deyrta',
        '35% kaydin ah oo ku timid kharashka bacriminta kadib baaritaanka saxda ah',
        '250 beeralay ah oo helay talooyinka maalinlaha ah ee qoyaanka ciidda',
      ],
    },
    {
      id: 'proj-hargeysa-solar',
      title: 'Beerta Tijaabada ee Tamarta Qorraxda iyo Kaydinta Qabow',
      category: 'Tamarta Qorraxda Beeraha',
      location: 'Gabiley & Hargeysa',
      year: '2025',
      impactMetric: '100% Solar · 80% Yaraanshaha Khasaaraha',
      image: '/src/assets/images/hero_modern_agritech_1796791165698.jpg',
      galleryImages: [
        '/src/assets/images/hero_modern_agritech_1796791165698.jpg',
        '/src/assets/images/project_drip_irrigation_1796791165578.jpg',
      ],
      featured: false,
      summary:
        'Xarun isku dhafan oo soo saarta khudaarta degdegga u xumaata isla markaana leh qol qaboojiye (Solar Cold Room) oo khudaarta cusub ku haya ilaa 14 maalmood.',
      challenges:
        'Beeralayda waxay lumin jireen ku dhawaad 40% khudaartooda kahor inta aysan suuqa gaarin kulaylka iyo gaadiidka awgood.',
      solution:
        'Rakibidda qaboojiye ku shaqeeya tamarta qorraxda oo qaada 10 tan iyo nidaam waraab oo otomaatig ah.',
      results: [
        'Khasaaraha kadib goosashada wuxuu hoos ugu dhacay 8%',
        'Dakhliga beeralayda gobolka wuxuu kordhay 54%',
      ],
    },
  ],
  pdfResources: [
    {
      id: 'pdf-farming-guide',
      title: 'Farming Guide (PDF)',
      subtitle: 'Hagaha Guud ee Beero-falashada Casriga ah',
      category: 'Agri-Basics',
      pages: 48,
      price: 10,
      image: '/src/assets/images/course_soil_hydrology_1796791165685.jpg',
      description:
        'Buug dhammaystiran oo ka kooban diyaarinta ciidda, xulashada abuurka tayada leh, iyo maaraynta biyaha ee beeraha kuleylaha.',
      highlights: [
        'Jadwalka abuurka iyo fogaanta geedaha (Spacing charts)',
        'Tilmaamaha bacrinta dabiiciga ah iyo NPK',
        'Xakamaynta cudurrada caanka ah ee khudaarta',
      ],
    },
    {
      id: 'pdf-greenhouse-manual',
      title: 'Greenhouse Manual (PDF)',
      subtitle: 'Buugga Dhismaha & Maamulka Aqalka Dhirta',
      category: 'Greenhouses',
      pages: 64,
      price: 15,
      image: '/src/assets/images/project_greenhouse_complex_1796791165574.jpg',
      description:
        'Naqshado farsamo, cabbirka biraha, maamulka kuleylka iyo hawo-siinta, iyo jadwalka waraabka gudaha Greenhouse-ka.',
      highlights: [
        'Shaxda qalabka dhismaha (Bill of Quantities)',
        'Heerkulka & qoyaanka ugu habboon yaanyada iyo basbaaska',
        'Xakamaynta cayayaanka IPM ee gudaha',
      ],
    },
    {
      id: 'pdf-business-plan',
      title: 'Business Plan Template',
      subtitle: 'Qorshaha Ganacsiga & Maalgashiga Beeraha',
      category: 'Agri-Business',
      pages: 32,
      price: 20,
      image: '/src/assets/images/hero_modern_agritech_1796791165698.jpg',
      description:
        'Qaab diyaarsan oo aad ku xisaabin karto kharashka bilowga beerta, dakhliga la filayo, iyo soo-celinta maalgashiga (ROI) ee bangiyada ama maalgashadayaasha.',
      highlights: [
        'Xisaabaadka kharashka bilowga (CAPEX & OPEX)',
        'Qiyaasta dakhliga 3-da sano ee ugu horreysa',
        'Qaabka soo jeedinta maalgashadayaasha',
      ],
    },
    {
      id: 'pdf-crop-calendar',
      title: 'Crop Calendar (PDF)',
      subtitle: 'Jadwalka Tacabka Xilliyada Gu’ iyo Deyr',
      category: 'Seasonal Planning',
      pages: 24,
      price: 10,
      image: '/src/assets/images/project_drip_irrigation_1796791165578.jpg',
      description:
        'Jadwal sanadeed ku hagaya xilliyada ugu habboon ee la beero dalagyada waaweyn, muddada bislaanshaha, iyo xilliga goosashada.',
      highlights: [
        'Kalandarka 12-ka bilood ee dalagyada Soomaaliya',
        'Muddada biyaha ugu muhiimsan geed kasta',
        'Isku-beddelka dalagyada (Crop Rotation Matrix)',
      ],
    },
  ],
  pdfPurchases: [],
  contactMessages: [],
  consultants: [
    {
      id: 'cons-axmed',
      name: 'Eng. Axmed Cabdullaahi Khayre',
      specialty: 'Waraabka Casriga ah & Tamarta Qorraxda',
      experienceYears: 14,
      fee: 35,
      location: 'Garowe, Puntland, Somalia (Toos / Online)',
      image: '/src/assets/images/consultant_eng_axmed_1796791165882.jpg',
      bio: 'Injineer sare oo ku takhasusay naqshadeynta nidaamyada waraabka dhibicda (Drip Irrigation), biyo-xireennada yaryar, iyo ku xiridda tamarta qorraxda ee beeraha waaweyn.',
      availableDays: ['Sabti', 'Axad', 'Isniin', 'Arbaco'],
    },
    {
      id: 'cons-xaliimo',
      name: 'Dr. Xaliimo Warsame Cali',
      specialty: 'Nafaqaynta Ciidda & Maamulka Greenhouses',
      experienceYears: 11,
      fee: 40,
      location: 'Garowe, Puntland, Somalia & Online (Zoom)',
      image: '/src/assets/images/consultant_dr_xaliimo_1796791166246.jpg',
      bio: 'Khabiir haysta shahaadada PhD ee cilmiga ciidda (Soil Science), hoggaamisa shaybaarka baaritaanka ciidda, bacriminta saxda ah, iyo xakamaynta cudurrada dhirta.',
      availableDays: ['Axad', 'Talaado', 'Arbaco', 'Khamiis'],
    },
    {
      id: 'cons-sharmaarke',
      name: 'Eng. Sharmaarke Ciise Maxamed',
      specialty: 'Xanaanada Dhirta & Qorshaynta Beero Ganacsi',
      experienceYears: 9,
      fee: 30,
      location: 'Garowe, Puntland & Online (Zoom)',
      bio: 'La-taliye ku takhasusay diyaarinta qorshaha maalgashiga beeraha (Agri-Business Feasibility), xulashada abuurka tayada leh, iyo maaraynta dalagga.',
      availableDays: ['Sabti', 'Isniin', 'Talaado', 'Khamiis'],
    },
  ],
  bookings: [
    {
      id: 'bk-101',
      referenceCode: 'KHY-BK-4821',
      consultantId: 'cons-axmed',
      consultantName: 'Eng. Axmed Cabdullaahi Khayre',
      date: '2026-12-12',
      timeSlot: '09:00',
      format: 'Toos / In-person',
      clientName: 'Saciid Cabdi Warsame',
      clientPhone: '+252 61 542 8910',
      clientEmail: 'saciid.beeralay@example.com',
      notes: 'Waxaan rabaa qiimaynta nidaamka waraabka dhibicda ee beer 6 hiktar ah oo ku taalla Balcad.',
      paymentMethod: 'EVC Plus',
      amount: 35,
      status: 'La Xaqiijiyay',
      createdAt: '2026-12-08T10:30:00.000Z',
    },
    {
      id: 'bk-102',
      referenceCode: 'KHY-BK-4822',
      consultantId: 'cons-xaliimo',
      consultantName: 'Dr. Xaliimo Warsame Cali',
      date: '2026-12-13',
      timeSlot: '11:00',
      format: 'Online / Zoom',
      clientName: 'Hodan Cabdiraxmaan Jaamac',
      clientPhone: '+252 63 441 2201',
      clientEmail: 'hodan.agro@example.com',
      notes: 'La-talin ku saabsan baaritaanka ciidda iyo pH-ga Greenhouse cusub oo Hargeysa laga dhisayo.',
      paymentMethod: 'Zaad',
      amount: 40,
      status: 'La Xaqiijiyay',
      createdAt: '2026-12-08T14:15:00.000Z',
    },
  ],
  enrollments: [
    {
      id: 'enr-101',
      studentName: 'Cabdiraxmaan Maxamed Yuusuf',
      studentEmail: 'cabdiraxmaan@example.com',
      studentPhone: '+252 61 778 3311',
      courseId: 'course-drip-irrigation',
      courseTitle: 'Naqshadeynta iyo Rakibidda Waraabka Dhibicda (Drip Irrigation)',
      paymentMethod: 'EVC Plus',
      amountPaid: 49,
      completedLessonIds: ['l-drip-1', 'l-drip-2'],
      enrolledAt: '2026-12-01T09:00:00.000Z',
    },
    {
      id: 'enr-102',
      studentName: 'Fartuun Xasan Nuur',
      studentEmail: 'fartuun.agro@example.com',
      studentPhone: '+252 61 901 4452',
      courseId: 'course-soil-sensors',
      courseTitle: 'Nafaqaynta Ciidda iyo Tiknoolajiyadda Dareemayaasha (Soil & IoT)',
      paymentMethod: 'E-Dahab',
      amountPaid: 39,
      completedLessonIds: ['l-soil-1', 'l-soil-2'],
      enrolledAt: '2026-11-25T11:20:00.000Z',
      quizScore: 2,
      quizTotal: 2,
      quizPassed: true,
      certificateId: 'CERT-KHY-2026-0891',
      certificateIssuedAt: '2026-12-02T14:00:00.000Z',
    },
  ],
};

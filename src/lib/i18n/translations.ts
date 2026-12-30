import type { ProductCondition, StockStatus } from "@/types/database";

export type Locale = "en" | "am" | "om";

export const LOCALES: Array<{ code: Locale; short: string; label: string }> = [
  { code: "en", short: "EN", label: "English" },
  { code: "am", short: "አማ", label: "አማርኛ" },
  { code: "om", short: "OM", label: "Afaan Oromoo" },
];

export interface CategoryTranslation {
  name: string;
  shortName: string;
  description: string;
}

export interface TranslationDict {
  announcement: {
    badge: string;
    text: string;
    configure: string;
  };
  nav: {
    catalog: string;
    categories: string;
    brandNew: string;
    dubaiUsed: string;
    gaming: string;
    store: string;
    searchPlaceholder: string;
    searchFullPlaceholder: string;
    searchPopular: string;
    searchNoResults: string;
    searchTryHint: string;
    searchViewAll: string;
    categoriesFooterHint: string;
    languageLabel: string;
    compare: string;
    wishlist: string;
    admin: string;
    home: string;
    viewAll: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleHighlight: string;
    subtitle: string;
    exploreCta: string;
    whatsappCta: string;
    statAvailable: string;
    statBrandNew: string;
    statDubaiUsed: string;
    featuredTag: string;
    demoTag: string;
    matchmakerJump: string;
  };
  sections: {
    categoryEyebrow: string;
    categoryTitle: string;
    browseFull: string;
    featuredEyebrow: string;
    featuredTitle: string;
    featuredSub: string;
    viewFeatured: string;
    tierEyebrow: string;
    tierTitle: string;
    tierSub: string;
    brandNewBadge: string;
    brandNewTitle: string;
    brandNewSub: string;
    shopBrandNew: string;
    dubaiUsedBadge: string;
    dubaiUsedTitle: string;
    dubaiUsedSub: string;
    exploreDubaiUsed: string;
    listingsInCatalog: string;
    gamingEyebrow: string;
    gamingTitle: string;
    gamingSub: string;
    viewGaming: string;
    gpuFilterBadge: string;
    gpuFilterTitle: string;
    gpuFilterCta: string;
    officeEyebrow: string;
    officeTitle: string;
    exploreOffice: string;
    dealsEyebrow: string;
    dealsTitle: string;
    dealsSub: string;
    sortLowest: string;
    whyEyebrow: string;
    whyTitle: string;
    pillars: Array<{ title: string; desc: string }>;
    ctaEyebrow: string;
    ctaTitle: string;
    ctaSub: string;
    storeDetails: string;
    locationLabel: string;
    addressPending: string;
    hoursLabel: string;
    hoursPending: string;
    flowLabel: string;
    flowText: string;
  };
  matchmaker: {
    eyebrow: string;
    title: string;
    subtitle: string;
    step1: string;
    step2: string;
    step3: string;
    goals: {
      business: string;
      student: string;
      gaming: string;
      creative: string;
      office: string;
    };
    budgets: {
      any: string;
      under70: string;
      mid: string;
      pro: string;
    };
    conditions: {
      any: string;
      brand_new: string;
      dubai_used: string;
    };
    matchesTitle: string;
    matchScore: string;
    bestFit: string;
    inquireMatch: string;
    viewDetails: string;
    reset: string;
    noMatches: string;
    consultAll: string;
    reasons: {
      businessBuild: string;
      officeWorkstation: string;
      portableProd: string;
      campusReady: string;
      durableChassis: string;
      fastUpgrade: string;
      highRefresh: string;
      rtxGpu: string;
      colorCapable: string;
      highRam: string;
      deskEssential: string;
      under70Fit: string;
      midFit: string;
      proTier: string;
      brandNew: string;
      dubaiValue: string;
    };
  };
  categories: Record<string, CategoryTranslation>;
  common: {
    brandNew: string;
    dubaiUsed: string;
    refurbished: string;
    available: string;
    reserved: string;
    sold: string;
    outOfStock: string;
    soldArchive: string;
    negotiable: string;
    negotiableStore: string;
    fixedPrice: string;
    save: string;
    demo: string;
    demoSample: string;
    inquire: string;
    inquireWa: string;
    chatWa: string;
    checkStock: string;
    negotiate: string;
    askSimilar: string;
    items: string;
    item: string;
    view: string;
    details: string;
    allProducts: string;
    clear: string;
    clearAll: string;
    close: string;
    add: string;
    cityCountry: string;
  };
  whatsapp: {
    previewTitle: string;
    previewSub: string;
    placeholderTitle: string;
    placeholderBody: string;
    configureLink: string;
    generatedLabel: string;
    copy: string;
    copied: string;
    recordHint: string;
    namePlaceholder: string;
    phonePlaceholder: string;
    notePlaceholder: string;
    saveBtn: string;
    savedMsg: string;
    inquiriesLink: string;
  };
  catalog: {
    categoryEyebrow: string;
    marketplaceEyebrow: string;
    exploreTitle: string;
    exploreSub: string;
    showing: string;
    productSingular: string;
    productPlural: string;
    searchPlaceholder: string;
    filtersBtn: string;
    filtersTitle: string;
    filterModalTitle: string;
    active: string;
    showResults: string;
    sortNewest: string;
    sortPopular: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    condition: string;
    all: string;
    category: string;
    allCategories: string;
    availableOnly: string;
    priceRange: string;
    min: string;
    max: string;
    brand: string;
    allBrands: string;
    processor: string;
    anyProcessor: string;
    ram: string;
    storage: string;
    graphics: string;
    anyGraphics: string;
    clearFilters: string;
    emptyTitle: string;
    emptySub: string;
    resetFilters: string;
  };
  product: {
    notFoundTitle: string;
    notFoundSub: string;
    backCatalog: string;
    unitsListed: string;
    negotiableNote: string;
    fixedNote: string;
    warrantyTitle: string;
    warrantyMissing: string;
    saveWishlist: string;
    savedWishlist: string;
    addCompare: string;
    inCompare: string;
    comparing: string;
    compare: string;
    preownedTitle: string;
    preownedSub: string;
    inspectionVerified: string;
    inspectionPending: string;
    cosmetic: string;
    functional: string;
    battery: string;
    defects: string;
    notVerified: string;
    includedAccessories: string;
    notesLabel: string;
    specsTitle: string;
    specsSub: string;
    notSpecified: string;
    overviewTitle: string;
    questionsTitle: string;
    questionsSub: string;
    relatedTitle: string;
    recentTitle: string;
  };
  comparePage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    clearAll: string;
    addProduct: string;
    emptyTitle: string;
    emptySub: string;
    browseCatalog: string;
    specHeader: string;
    negotiableRow: string;
    yesWa: string;
    fixedRow: string;
    differsHint: string;
    compareTrayBtn: string;
  };
  wishlistPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptySub: string;
    exploreCta: string;
  };
  contactPage: {
    eyebrow: string;
    titlePrefix: string;
    subtitle: string;
    storeInfoTitle: string;
    addressLabel: string;
    addressPending: string;
    hoursLabel: string;
    hoursPending: string;
    phonesLabel: string;
    notConfigured: string;
    emailLabel: string;
    openMaps: string;
    waBadge: string;
    waTitle: string;
    waSub: string;
    waUnconfigured: string;
    adminSettings: string;
    startConsultation: string;
    browseFirst: string;
  };
  footer: {
    description: string;
    ctaLabel: string;
    demoNotice: string;
    hardwareCategories: string;
    explore: string;
    allProducts: string;
    brandNewUnits: string;
    dubaiUsedSelection: string;
    compareModels: string;
    savedWishlist: string;
    storeContact: string;
    showroom: string;
    addressPending: string;
    hoursPending: string;
    openMaps: string;
    ownerDashboard: string;
    pricesNote: string;
  };
  notFound: {
    code: string;
    title: string;
    subtitle: string;
    home: string;
    browse: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationDict> = {
  en: {
    announcement: {
      badge: "Demo Preview",
      text: "Sample products, specs, and ETB prices are displayed for business-owner review. Live inventory and official WhatsApp contact can be configured in Admin Settings.",
      configure: "Configure",
    },
    nav: {
      catalog: "Catalog",
      categories: "Categories",
      brandNew: "Brand New",
      dubaiUsed: "Dubai Used",
      gaming: "Gaming",
      store: "Store",
      searchPlaceholder: "Search...",
      searchFullPlaceholder: "Search laptops, HP EliteBook, RTX 4070, 4K monitor, SSD...",
      searchPopular: "Popular Categories",
      searchNoResults: "No matching products found for",
      searchTryHint: "Try searching by brand (HP, Dell, Lenovo, Apple) or spec (i7, 16GB, SSD).",
      searchViewAll: "View all results for",
      categoriesFooterHint: "Filter by brand, condition, RAM & storage",
      languageLabel: "Language",
      compare: "Compare Products",
      wishlist: "Saved Wishlist",
      admin: "Admin Dashboard",
      home: "Home",
      viewAll: "View all products",
    },
    hero: {
      eyebrow: "Addis Ababa, Ethiopia · Curated Computing",
      titleLine1: "Hardware built for",
      titleHighlight: "serious work.",
      subtitle:
        "Explore brand-new flagships, inspected Dubai-used business laptops, gaming systems, workstations, monitors, and printers — priced transparently in ETB with direct WhatsApp consultation.",
      exploreCta: "Explore Catalog",
      whatsappCta: "Inquire on WhatsApp",
      statAvailable: "Listed Available",
      statBrandNew: "Brand New",
      statDubaiUsed: "Dubai Used",
      featuredTag: "Featured Listing",
      demoTag: "Demo",
      matchmakerJump: "Find My Machine",
    },
    sections: {
      categoryEyebrow: "Hardware Directory",
      categoryTitle: "Shop by category",
      browseFull: "Browse full catalog",
      featuredEyebrow: "Curated Highlights",
      featuredTitle: "Featured machines",
      featuredSub:
        "Sample flagship listings demonstrating how specs, condition grades, and ETB pricing appear to your customers.",
      viewFeatured: "View all featured",
      tierEyebrow: "Transparent Condition Classification",
      tierTitle: "Two clear tiers. Zero guesswork.",
      tierSub:
        "We never mix used imports with factory-sealed machines. Every product is explicitly tagged with its condition, accessories, and inspection status.",
      brandNewBadge: "Brand New Collection",
      brandNewTitle: "Factory-sealed precision",
      brandNewSub:
        "Unactivated current-generation laptops, creative workstations, 4K monitors, and peripherals.",
      shopBrandNew: "Shop Brand New",
      dubaiUsedBadge: "Dubai-Used Collection",
      dubaiUsedTitle: "Enterprise value, transparently logged",
      dubaiUsedSub:
        "HP EliteBook, Lenovo ThinkPad, and Dell Latitude business ultrabooks with dedicated fields for cosmetic grade, battery status, and included charger notes.",
      exploreDubaiUsed: "Explore Dubai Used",
      listingsInCatalog: "listings in catalog",
      gamingEyebrow: "Gaming & Creative Power",
      gamingTitle: "Flagship Performance. Verified Before You Buy.",
      gamingSub:
        "Dedicated RTX graphics, high-refresh panels, and sustained cooling for gaming, 3D modeling, and heavy creative builds.",
      viewGaming: "View Gaming Lineup",
      gpuFilterBadge: "GPU Filter",
      gpuFilterTitle: "Compare RTX workstations side by side",
      gpuFilterCta: "Filter by graphics",
      officeEyebrow: "Workstation Ecosystem",
      officeTitle: "Desktops, displays & office gear",
      exploreOffice: "Explore office setups",
      dealsEyebrow: "Verified Price Adjustments",
      dealsTitle: "Current offers",
      dealsSub:
        "Displayed savings reflect genuine listed original vs. current prices (demonstration values in preview mode).",
      sortLowest: "Sort by lowest price",
      whyEyebrow: "Built for Confidence",
      whyTitle: "Why customers choose Qubee Electronics",
      pillars: [
        {
          title: "Condition Transparency",
          desc: "Every listing clearly distinguishes Brand New from Dubai Used, with structured fields for cosmetic and functional notes.",
        },
        {
          title: "Verified Spec Structure",
          desc: "Tailored technical specifications by hardware category so you never have to guess RAM, panel type, or storage interface.",
        },
        {
          title: "Direct WhatsApp Desk",
          desc: "Ask about live stock, negotiate pricing, or request extra photos directly with a real specialist before visiting the shop.",
        },
        {
          title: "Side-by-Side Comparison",
          desc: "Shortlist up to four machines, save favorites privately in your browser, and compare exact specifications instantly.",
        },
      ],
      ctaEyebrow: "Visit or Message Us",
      ctaTitle: "Ready to confirm stock or inspect a machine in person?",
      ctaSub:
        "Send a prefilled inquiry with the exact model and reference ID. Our team confirms availability, answers technical questions, and prepares your unit for pickup in Addis Ababa.",
      storeDetails: "Store Details",
      locationLabel: "Location",
      addressPending: "Address pending setup in Admin Settings",
      hoursLabel: "Hours",
      hoursPending: "Official store hours configurable in Admin Settings",
      flowLabel: "Purchasing Flow",
      flowText: "Browse specs → Message on WhatsApp → Confirm stock & inspect → Purchase in store.",
    },
    matchmaker: {
      eyebrow: "Interactive Hardware Finder",
      title: "Find your ideal machine in 3 taps.",
      subtitle:
        "Not sure which processor or model fits your needs? Choose your goal, budget in ETB, and preferred condition — our live catalog matches the strongest options instantly.",
      step1: "1. What will you use it for?",
      step2: "2. Target budget (ETB)",
      step3: "3. Condition preference",
      goals: {
        business: "Business & Office",
        student: "University & Coding",
        gaming: "Gaming & 3D",
        creative: "Design & Video",
        office: "Monitor / Printer / Desk",
      },
      budgets: {
        any: "Any Budget",
        under70: "Under 70k ETB",
        mid: "70k – 150k ETB",
        pro: "150k+ ETB",
      },
      conditions: {
        any: "Either",
        brand_new: "Brand New",
        dubai_used: "Dubai Used",
      },
      matchesTitle: "Top catalog matches",
      matchScore: "match",
      bestFit: "Best Fit",
      inquireMatch: "Ask on WhatsApp",
      viewDetails: "Specs",
      reset: "Reset choices",
      noMatches: "No exact match in this tier — try expanding your budget or switching condition to Either.",
      consultAll: "Send my setup criteria to WhatsApp",
      reasons: {
        businessBuild: "Business-class build",
        officeWorkstation: "Office workstation",
        portableProd: "Portable productivity",
        campusReady: "Campus-ready portability",
        durableChassis: "Durable daily chassis",
        fastUpgrade: "Fast upgrade option",
        highRefresh: "High-refresh gaming",
        rtxGpu: "Dedicated RTX GPU",
        colorCapable: "Color & render capable",
        highRam: "High memory headroom",
        deskEssential: "Desk setup essential",
        under70Fit: "Within 70k budget",
        midFit: "Sweet-spot ETB range",
        proTier: "Flagship performance tier",
        brandNew: "Brand New",
        dubaiValue: "Dubai Used value",
      },
    },
    categories: {
      "business-laptops": {
        name: "Business Laptops",
        shortName: "Business",
        description: "Enterprise-grade ultrabooks engineered for reliability, crisp keyboards, and all-day work across Addis Ababa.",
      },
      "student-laptops": {
        name: "Student Laptops",
        shortName: "Student",
        description: "Balanced, portable laptops suited for university coursework, programming, research, and daily mobility.",
      },
      "gaming-laptops": {
        name: "Gaming Laptops",
        shortName: "Gaming",
        description: "Dedicated RTX graphics, high-refresh displays, and thermal engineering for gaming and 3D creative workloads.",
      },
      "desktop-computers": {
        name: "Desktop Computers",
        shortName: "Desktops",
        description: "Office towers, compact workstations, and upgradable desktop systems built for sustained performance.",
      },
      monitors: {
        name: "Monitors",
        shortName: "Monitors",
        description: "IPS productivity displays, sharp QHD/4K panels, and ultra-thin bezel monitors for dual-screen workflows.",
      },
      printers: {
        name: "Printers",
        shortName: "Printers",
        description: "Dependable monochrome and multifunction office laser printers with economical toner availability.",
      },
      "storage-devices": {
        name: "Storage Devices",
        shortName: "Storage",
        description: "NVMe M.2 internal SSDs, portable external drives, and high-capacity backups for laptops and workstations.",
      },
      "chargers-accessories": {
        name: "Chargers & Accessories",
        shortName: "Chargers & Gear",
        description: "USB-C GaN adapters, laptop power bricks, multi-port hubs, keyboards, mice, and ergonomic stands.",
      },
      "computer-components": {
        name: "Computer Components",
        shortName: "Components",
        description: "Upgrade memory modules, cooling hardware, replacement power supplies, and workstation expansion parts.",
      },
    },
    common: {
      brandNew: "Brand New",
      dubaiUsed: "Dubai Used",
      refurbished: "Refurbished",
      available: "Available",
      reserved: "Reserved",
      sold: "Sold",
      outOfStock: "Out of Stock",
      soldArchive: "Sold — Archive Record",
      negotiable: "Negotiable",
      negotiableStore: "Negotiable in store / WA",
      fixedPrice: "Listed price",
      save: "Save",
      demo: "Demo",
      demoSample: "Demo Sample",
      inquire: "Inquire",
      inquireWa: "Inquire on WhatsApp",
      chatWa: "Chat on WhatsApp",
      checkStock: "Check Stock",
      negotiate: "Negotiate",
      askSimilar: "Ask About Similar Models",
      items: "items",
      item: "item",
      view: "View",
      details: "Details",
      allProducts: "All Products",
      clear: "Clear",
      clearAll: "Clear all",
      close: "Close",
      add: "Add",
      cityCountry: "Addis Ababa, Ethiopia",
    },
    whatsapp: {
      previewTitle: "WhatsApp Inquiry Preview",
      previewSub: "The official WhatsApp number has not been configured yet. You can copy the prefilled message or record this inquiry for staff review.",
      placeholderTitle: "Configuration Placeholder Active",
      placeholderBody: "To prevent broken links, direct WhatsApp launch is paused until the store owner enters a verified number in",
      configureLink: "Admin → Business Settings",
      generatedLabel: "Generated Message",
      copy: "Copy",
      copied: "Copied",
      recordHint: "Record this inquiry in the dashboard queue:",
      namePlaceholder: "Your name (optional)",
      phonePlaceholder: "Phone / Telegram (optional)",
      notePlaceholder: "Add a note or preferred price (optional)",
      saveBtn: "Save Inquiry",
      savedMsg: "Your inquiry has been logged to",
      inquiriesLink: "Admin → Inquiries",
    },
    catalog: {
      categoryEyebrow: "Category Collection",
      marketplaceEyebrow: "Product Marketplace",
      exploreTitle: "Explore all hardware",
      exploreSub: "Filter brand-new and Dubai-used laptops, gaming rigs, workstations, monitors, printers, SSDs, and accessories.",
      showing: "Showing",
      productSingular: "product",
      productPlural: "products",
      searchPlaceholder: "Search by model, brand, spec, or ID...",
      filtersBtn: "Filters",
      filtersTitle: "Filters",
      filterModalTitle: "Filter Products",
      active: "active",
      showResults: "Show Results",
      sortNewest: "Sort: Newest",
      sortPopular: "Sort: Popular",
      sortPriceAsc: "Price: Low to High",
      sortPriceDesc: "Price: High to Low",
      condition: "Condition",
      all: "All",
      category: "Category",
      allCategories: "All Categories",
      availableOnly: "Available units only",
      priceRange: "Price Range (ETB)",
      min: "Min",
      max: "Max",
      brand: "Brand",
      allBrands: "All Brands",
      processor: "Processor",
      anyProcessor: "Any Processor",
      ram: "Memory (RAM)",
      storage: "Storage",
      graphics: "Graphics",
      anyGraphics: "Any Graphics",
      clearFilters: "Clear all filters",
      emptyTitle: "No matching products found",
      emptySub: "Try relaxing your processor, RAM, price range, or condition filters to view more available units.",
      resetFilters: "Reset Filters",
    },
    product: {
      notFoundTitle: "Product not found",
      notFoundSub: "This listing may have been removed or the URL may be outdated.",
      backCatalog: "Back to Catalog",
      unitsListed: "units listed",
      negotiableNote: "Price is negotiable — confirm final offer via WhatsApp or in store.",
      fixedNote: "Listed fixed price — confirm live stock before visiting.",
      warrantyTitle: "Warranty Information",
      warrantyMissing: "Warranty terms are not listed for this demo entry — confirm coverage directly with the store before purchasing.",
      saveWishlist: "Save to Wishlist",
      savedWishlist: "Saved in Wishlist",
      addCompare: "Add to Compare",
      inCompare: "In Comparison",
      comparing: "Comparing",
      compare: "Compare",
      preownedTitle: "Pre-Owned Condition Profile",
      preownedSub: "Transparent breakdown for used and refurbished electronics.",
      inspectionVerified: "Store Inspection Logged",
      inspectionPending: "Pending Physical Inspection",
      cosmetic: "Cosmetic Condition",
      functional: "Functional Condition",
      battery: "Battery Condition",
      defects: "Known Defects / Limitations",
      notVerified: "Not yet verified",
      includedAccessories: "Included Accessories",
      notesLabel: "Notes:",
      specsTitle: "Technical Specifications",
      specsSub: "Fields tailored for this hardware type. Missing values indicate data not yet confirmed.",
      notSpecified: "Not specified — confirm in store",
      overviewTitle: "Overview",
      questionsTitle: "Questions about this unit?",
      questionsSub: "Message Qubee Electronics with this reference ID for exact availability, extra photos, or price discussion.",
      relatedTitle: "Related hardware",
      recentTitle: "Recently viewed",
    },
    comparePage: {
      eyebrow: "Side-by-Side Specs",
      title: "Compare products",
      subtitle: "Differences across selected models are softly highlighted so you can evaluate real trade-offs.",
      clearAll: "Clear All",
      addProduct: "Add Product",
      emptyTitle: "Your comparison tray is empty",
      emptySub: "Tap the scale icon on up to 4 products in the catalog to inspect their specifications side by side.",
      browseCatalog: "Browse Catalog",
      specHeader: "Specification",
      negotiableRow: "Negotiable",
      yesWa: "Yes — inquire on WA",
      fixedRow: "Listed fixed price",
      differsHint: "Differs across models",
      compareTrayBtn: "Compare",
    },
    wishlistPage: {
      eyebrow: "Saved Locally",
      title: "Your wishlist",
      subtitle: "Shortlisted hardware saved privately in this browser — no account required.",
      emptyTitle: "No saved products yet",
      emptySub: "Tap the heart icon on any laptop, monitor, printer, or accessory to keep it here for later.",
      exploreCta: "Explore Catalog",
    },
    contactPage: {
      eyebrow: "Showroom & Direct Desk",
      titlePrefix: "Connect with",
      subtitle: "Message our team on WhatsApp to check live stock, negotiate pricing, confirm laptop condition details, or arrange an in-person inspection.",
      storeInfoTitle: "Store Information",
      addressLabel: "Address",
      addressPending: "Configure street address in Admin Settings",
      hoursLabel: "Business Hours",
      hoursPending: "Configure official hours in Admin Settings",
      phonesLabel: "Phone Numbers",
      notConfigured: "Not yet configured",
      emailLabel: "Email",
      openMaps: "Open Showroom in Google Maps",
      waBadge: "WhatsApp First Commerce",
      waTitle: "Fastest way to reach us",
      waSub: "No complicated checkout queues. Tell us what model, budget, or workload you need and we will confirm current inventory and pricing directly.",
      waUnconfigured: "WhatsApp number is currently unconfigured. Set it in",
      adminSettings: "Admin Settings",
      startConsultation: "Start WhatsApp Consultation",
      browseFirst: "Browse Inventory First",
    },
    footer: {
      description:
        "Qubee Electronics is a specialist computer and electronics retailer in Addis Ababa, Ethiopia, offering brand-new laptops, Dubai-used business machines, gaming systems, workstations, monitors, printers, storage, and accessories with direct WhatsApp consultation.",
      ctaLabel: "Start a WhatsApp Inquiry",
      demoNotice:
        "Notice: Demonstration inventory and placeholder business details are shown until verified store records are configured.",
      hardwareCategories: "Hardware Categories",
      explore: "Explore",
      allProducts: "All Products",
      brandNewUnits: "Brand-New Units",
      dubaiUsedSelection: "Dubai-Used Selection",
      compareModels: "Compare Models",
      savedWishlist: "Saved Wishlist",
      storeContact: "Store & Contact",
      showroom: "Showroom",
      addressPending: "Address pending setup",
      hoursPending: "Hours configurable in Admin Settings",
      openMaps: "Open in Google Maps",
      ownerDashboard: "Owner Dashboard",
      pricesNote: "All prices displayed in Ethiopian Birr (ETB).",
    },
    notFound: {
      code: "404 · Page Not Found",
      title: "We could not find that page",
      subtitle: "The product or category link you followed may have moved. Browse the active Qubee Electronics catalog instead.",
      home: "Home",
      browse: "Browse Catalog",
    },
  },
  am: {
    announcement: {
      badge: "የሙከራ እይታ",
      text: "የምርት ዝርዝሮችና የብር (ETB) ዋጋዎች ለማሳያ የቀረቡ ናቸው። እውነተኛ ክምችት እና የዋትስአፕ ቁጥር በአስተዳዳሪ ቅንብሮች ውስጥ ይሞሉ።",
      configure: "አስተካክል",
    },
    nav: {
      catalog: "ምርቶች",
      categories: "ምድቦች",
      brandNew: "አዲስ",
      dubaiUsed: "ዱባይ ዩዝድ",
      gaming: "ጌሚንግ",
      store: "መደብር",
      searchPlaceholder: "ፈልግ...",
      searchFullPlaceholder: "ላፕቶፕ፣ HP EliteBook፣ RTX 4070፣ 4K ሞኒተር፣ SSD ይፈልጉ...",
      searchPopular: "ተወዳጅ ምድቦች",
      searchNoResults: "ምንም ተዛማጅ ምርት አልተገኘም ለ",
      searchTryHint: "በብራንድ (HP, Dell, Lenovo, Apple) ወይም በዝርዝር (i7, 16GB, SSD) ይፈልጉ።",
      searchViewAll: "ሁሉንም ውጤቶች ይመልከቱ ለ",
      categoriesFooterHint: "በብራንድ፣ ሁኔታ፣ RAM እና ማከማቻ ያጣሩ",
      languageLabel: "ቋንቋ",
      compare: "ምርቶችን አወዳድር",
      wishlist: "የተቀመጡ ምርቶች",
      admin: "አስተዳዳሪ",
      home: "መነሻ",
      viewAll: "ሁሉንም ምርቶች ይመልከቱ",
    },
    hero: {
      eyebrow: "አዲስ አበባ፣ ኢትዮጵያ · የተመረጡ ኮምፒውተሮች",
      titleLine1: "ለከፍተኛ ስራ የተዘጋጁ",
      titleHighlight: "ዘመናዊ ኮምፒውተሮች።",
      subtitle:
        "አዲስ ላፕቶፖች፣ የተመረመሩ ዱባይ ዩዝድ የቢሮ ላፕቶፖች፣ ጌሚንግ ኮምፒውተሮች፣ ሞኒተሮች እና ፕሪንተሮች — በግልፅ የብር ዋጋ እና ቀጥታ በዋትስአፕ ምክክር።",
      exploreCta: "ምርቶችን ይመልከቱ",
      whatsappCta: "በዋትስአፕ ይጠይቁ",
      statAvailable: "ዝግጁ ምርቶች",
      statBrandNew: "አዲስ",
      statDubaiUsed: "ዱባይ ዩዝድ",
      featuredTag: "ተመራጭ ምርት",
      demoTag: "ሙከራ",
      matchmakerJump: "ምርጥ ምርጫ ያግኙ",
    },
    sections: {
      categoryEyebrow: "የምርት ምድቦች",
      categoryTitle: "በምድብ ይፈልጉ",
      browseFull: "ሁሉንም ምርቶች ይክፈቱ",
      featuredEyebrow: "የተመረጡ ምርቶች",
      featuredTitle: "ተመራጭ ኮምፒውተሮች",
      featuredSub:
        "የቴክኒክ ዝርዝሮች፣ የምርት ሁኔታ እና የብር (ETB) ዋጋ ለደንበኞች እንዴት እንደሚቀርቡ የሚያሳዩ ምሳሌዎች።",
      viewFeatured: "ሁሉንም ተመራጮች ይመልከቱ",
      tierEyebrow: "ግልፅ የምርት ሁኔታ ምደባ",
      tierTitle: "ሁለት ግልፅ ደረጃዎች። ምንም ግራ መጋባት የለም።",
      tierSub:
        "ዱባይ ዩዝድ እና አዲስ ምርቶችን በፍፁም አንቀላቅልም። እያንዳንዱ ምርት ሁኔታው በግልፅ ተለይቶ ይታያል።",
      brandNewBadge: "አዲስ ምርቶች",
      brandNewTitle: "አዲስ እና ያልተከፈተ ጥራት",
      brandNewSub: "አዲስ ላፕቶፖች፣ 4K ሞኒተሮች እና ለስራ ዝግጁ የሆኑ ዘመናዊ መሳሪያዎች።",
      shopBrandNew: "አዲስ ምርቶችን ይመልከቱ",
      dubaiUsedBadge: "ዱባይ ዩዝድ ምርቶች",
      dubaiUsedTitle: "የቢሮ ደረጃ ዱባይ ዩዝድ ላፕቶፖች",
      dubaiUsedSub: "HP EliteBook፣ Lenovo ThinkPad እና Dell Latitude — ከውጫዊ ሁኔታ እና የባትሪ መረጃ ጋር።",
      exploreDubaiUsed: "ዱባይ ዩዝድ ይመልከቱ",
      listingsInCatalog: "ምርቶች በዝርዝሩ ውስጥ",
      gamingEyebrow: "ጌሚንግ እና ከፍተኛ አቅም",
      gamingTitle: "ከፍተኛ ብቃት። ከመግዛትዎ በፊት የተረጋገጠ።",
      gamingSub: "ለጌሚንግ፣ 3D ዲዛይን እና ቪዲዮ ኤዲቲንግ የሚሆኑ RTX ግራፊክስ ያላቸው ኮምፒውተሮች።",
      viewGaming: "ጌሚንግ ምርቶችን ይመልከቱ",
      gpuFilterBadge: "ግራፊክስ ማጣሪያ",
      gpuFilterTitle: "RTX ኮምፒውተሮችን ጎን ለጎን ያወዳድሩ",
      gpuFilterCta: "በግራፊክስ ያጣሩ",
      officeEyebrow: "የቢሮ እና የስራ መሳሪያዎች",
      officeTitle: "ዴስክቶፕ፣ ሞኒተር እና ፕሪንተር",
      exploreOffice: "የቢሮ እቃዎችን ይመልከቱ",
      dealsEyebrow: "የዋጋ ማስተካከያዎች",
      dealsTitle: "ወቅታዊ ቅናሾች",
      dealsSub: "የሚታዩት ቅናሾች ከቀድሞው እና ከአሁኑ ዋጋ ልዩነት የተሰሉ ናቸው (የሙከራ ዋጋዎች)።",
      sortLowest: "በዝቅተኛ ዋጋ ደርድር",
      whyEyebrow: "ለታማኝነት የተገነባ",
      whyTitle: "ደንበኞች ኩቢ ኤሌክትሮኒክስን የሚመርጡበት ምክንያት",
      pillars: [
        {
          title: "ግልፅ የምርት ሁኔታ",
          desc: "እያንዳንዱ ምርት አዲስ ወይም ዱባይ ዩዝድ መሆኑን ከውጫዊ እና የስራ ሁኔታ መረጃ ጋር በግልፅ ያሳያል።",
        },
        {
          title: "የተረጋገጠ የቴክኒክ ዝርዝር",
          desc: "ለእያንዳንዱ ምድብ የሚስማሙ ዝርዝሮች ስለሚቀርቡ RAM፣ ስክሪን እና ማከማቻ በቀላሉ ያውቃሉ።",
        },
        {
          title: "ቀጥታ የዋትስአፕ አገልግሎት",
          desc: "ምርቱ መኖሩን ለማረጋገጥ፣ ዋጋ ለመደራደር ወይም ተጨማሪ ፎቶ ለመጠየቅ ቀጥታ ያናግሩን።",
        },
        {
          title: "ጎን ለጎን ማወዳደር",
          desc: "እስከ 4 ምርቶችን በማስቀመጥ ዝርዝሮቻቸውን ጎን ለጎን አወዳድረው ምርጡን ይምረጡ።",
        },
      ],
      ctaEyebrow: "ይጎብኙን ወይም ይፃፉልን",
      ctaTitle: "ምርቱ መኖሩን ማረጋገጥ ወይም በአካል ማየት ይፈልጋሉ?",
      ctaSub:
        "የምርቱን ስም እና መለያ ቁጥር የያዘ ዝግጁ መልዕክት በዋትስአፕ ይላኩ። ቡድናችን ፈጣን ምላሽ ይሰጣል።",
      storeDetails: "የመደብር መረጃ",
      locationLabel: "አድራሻ",
      addressPending: "አድራሻው በአስተዳዳሪ ቅንብሮች ውስጥ ይሞላል",
      hoursLabel: "የስራ ሰዓት",
      hoursPending: "የስራ ሰዓቱ በአስተዳዳሪ ቅንብሮች ውስጥ ይሞላል",
      flowLabel: "የግዢ ሂደት",
      flowText: "ዝርዝሩን ይመልከቱ → በዋትስአፕ ይጠይቁ → በአካል ይመርምሩ → ይግዙ።",
    },
    matchmaker: {
      eyebrow: "ዘመናዊ የምርት መምረጫ",
      title: "ለእርስዎ የሚስማማውን ኮምፒውተር በ3 ምርጫ ያግኙ።",
      subtitle:
        "የትኛው ሞዴል እንደሚስማማዎ እርግጠኛ አይደሉም? የስራዎን አይነት፣ በጀት እና የምርት ሁኔታ ይምረጡ — ወዲያውኑ ምርጥ አማራጮችን እናቀርባለን።",
      step1: "1. ለምን አገልግሎት ይፈልጉታል?",
      step2: "2. የበጀት መጠን (ETB)",
      step3: "3. የምርት ሁኔታ",
      goals: {
        business: "ቢሮ እና ንግድ",
        student: "ትምህርት እና ኮዲንግ",
        gaming: "ጌሚንግ እና 3D",
        creative: "ዲዛይን እና ቪዲዮ",
        office: "ሞኒተር / ፕሪንተር / ዴስክ",
      },
      budgets: {
        any: "ማንኛውም በጀት",
        under70: "ከ70 ሺህ ብር በታች",
        mid: "70 ሺህ – 150 ሺህ ብር",
        pro: "ከ150 ሺህ ብር በላይ",
      },
      conditions: {
        any: "ሁለቱም",
        brand_new: "አዲስ",
        dubai_used: "ዱባይ ዩዝድ",
      },
      matchesTitle: "ለእርስዎ የሚስማሙ ምርጥ ምርጫዎች",
      matchScore: "ተስማሚ",
      bestFit: "ምርጥ ምርጫ",
      inquireMatch: "በዋትስአፕ ይጠይቁ",
      viewDetails: "ዝርዝር",
      reset: "ዳግም ምረጥ",
      noMatches: "በዚህ በጀት ትክክለኛ ምርት አልተገኘም — በጀትዎን ወይም የምርት ሁኔታን ያስተካክሉ።",
      consultAll: "ምርጫዬን በዋትስአፕ ላክ",
      reasons: {
        businessBuild: "ለቢሮ ስራ ምቹ",
        officeWorkstation: "የቢሮ ኮምፒውተር",
        portableProd: "ቀላል እና ተንቀሳቃሽ",
        campusReady: "ለትምህርት ምቹ",
        durableChassis: "ጠንካራ አካል",
        fastUpgrade: "ፈጣን ማሻሻያ",
        highRefresh: "ለጌሚንግ ፈጣን ስክሪን",
        rtxGpu: "RTX ግራፊክስ ካርድ",
        colorCapable: "ለዲዛይን እና ቪዲዮ",
        highRam: "ከፍተኛ RAM አቅም",
        deskEssential: "ለስራ ጠረጴዛ አስፈላጊ",
        under70Fit: "ከ70 ሺህ ብር በታች",
        midFit: "ምርጥ የዋጋ ክልል",
        proTier: "ከፍተኛ ደረጃ ብቃት",
        brandNew: "አዲስ",
        dubaiValue: "የዱባይ ዩዝድ ምርጥ ዋጋ",
      },
    },
    categories: {
      "business-laptops": {
        name: "የቢሮ ላፕቶፖች",
        shortName: "ቢሮ",
        description: "ለዕለታዊ የቢሮ ስራ፣ ለጥንካሬ እና ለረጅም ጊዜ አገልግሎት የተሰሩ ላፕቶፖች።",
      },
      "student-laptops": {
        name: "የተማሪ ላፕቶፖች",
        shortName: "ተማሪ",
        description: "ለዩኒቨርሲቲ ትምህርት፣ ለፕሮግራሚንግ እና ለዕለታዊ እንቅስቃሴ ምቹ ላፕቶፖች።",
      },
      "gaming-laptops": {
        name: "ጌሚንግ ላፕቶፖች",
        shortName: "ጌሚንግ",
        description: "RTX ግራፊክስ እና ፈጣን ስክሪን ያላቸው ለጌሚንግና ለ3D ስራ የሚሆኑ ላፕቶፖች።",
      },
      "desktop-computers": {
        name: "ዴስክቶፕ ኮምፒውተሮች",
        shortName: "ዴስክቶፕ",
        description: "ለቢሮ እና ለከፍተኛ ስራ የሚሆኑ በቀላሉ ሊሻሻሉ የሚችሉ ዴስክቶፕ ኮምፒውተሮች።",
      },
      monitors: {
        name: "ሞኒተሮች",
        shortName: "ሞኒተር",
        description: "ጥርት ያሉ IPS እና 4K ሞኒተሮች ለቢሮ፣ ለዲዛይን እና ለሁለት ስክሪን ስራ።",
      },
      printers: {
        name: "ፕሪንተሮች",
        shortName: "ፕሪንተር",
        description: "ለቢሮ አስተማማኝ እና ቆጣቢ የሆኑ ሌዘር እና ሁለገብ ፕሪንተሮች።",
      },
      "storage-devices": {
        name: "ማከማቻ መሳሪያዎች",
        shortName: "ማከማቻ",
        description: "ፈጣን NVMe SSD እና ተንቀሳቃሽ ውጫዊ ሃርድ ድራይቮች።",
      },
      "chargers-accessories": {
        name: "ቻርጀሮች እና መለዋወጫዎች",
        shortName: "ቻርጀር እና እቃዎች",
        description: "USB-C GaN ቻርጀሮች፣ አዳፕተሮች፣ ኪቦርድ፣ ማውስ እና የላፕቶፕ ማቆሚያዎች።",
      },
      "computer-components": {
        name: "የኮምፒውተር ክፍሎች",
        shortName: "ክፍሎች",
        description: "RAM ማሻሻያዎች፣ የማቀዝቀዣ እና የውስጥ መለዋወጫ ክፍሎች።",
      },
    },
    common: {
      brandNew: "አዲስ",
      dubaiUsed: "ዱባይ ዩዝድ",
      refurbished: "ታድሶ የቀረበ",
      available: "አለ / ዝግጁ",
      reserved: "ተይዟል",
      sold: "ተሽጧል",
      outOfStock: "አልቋል",
      soldArchive: "ተሽጧል — መዝገብ",
      negotiable: "ድርድር አለው",
      negotiableStore: "በመደብር / ዋትስአፕ ይደራደሩ",
      fixedPrice: "የተገለፀ ዋጋ",
      save: "ቅናሽ",
      demo: "ሙከራ",
      demoSample: "የሙከራ ናሙና",
      inquire: "ጠይቅ",
      inquireWa: "በዋትስአፕ ይጠይቁ",
      chatWa: "በዋትስአፕ ያናግሩን",
      checkStock: "መኖሩን ያረጋግጡ",
      negotiate: "ዋጋ ይደራደሩ",
      askSimilar: "ተመሳሳይ ምርቶችን ይጠይቁ",
      items: "ምርቶች",
      item: "ምርት",
      view: "ይመልከቱ",
      details: "ዝርዝር",
      allProducts: "ሁሉም ምርቶች",
      clear: "አጽዳ",
      clearAll: "ሁሉንም አጽዳ",
      close: "ዝጋ",
      add: "ጨምር",
      cityCountry: "አዲስ አበባ፣ ኢትዮጵያ",
    },
    whatsapp: {
      previewTitle: "የዋትስአፕ መልዕክት ቅድመ እይታ",
      previewSub: "ይፋዊው የዋትስአፕ ቁጥር ገና አልተሞላም። ዝግጁውን መልዕክት ኮፒ ማድረግ ወይም ለቡድናችን መላክ ይችላሉ።",
      placeholderTitle: "የዋትስአፕ ቁጥር አልተሞላም",
      placeholderBody: "የተበላሹ ሊንኮችን ለማስቀረት የመደብሩ ባለቤት ቁጥሩን እስኪሞላ ድረስ ቀጥታ መክፈት ቆሟል በ",
      configureLink: "አስተዳዳሪ → የንግድ ቅንብሮች",
      generatedLabel: "የተዘጋጀ መልዕክት",
      copy: "ኮፒ",
      copied: "ኮፒ ሆኗል",
      recordHint: "ይህን ጥያቄ በአስተዳዳሪ ዝርዝር ውስጥ ይመዝግቡ:",
      namePlaceholder: "ስምዎ (አማራጭ)",
      phonePlaceholder: "ስልክ / ቴሌግራም (አማራጭ)",
      notePlaceholder: "ማስታወሻ ወይም የሚፈልጉት ዋጋ (አማራጭ)",
      saveBtn: "ጥያቄውን አስቀምጥ",
      savedMsg: "ጥያቄዎ ተመዝግቧል በ",
      inquiriesLink: "አስተዳዳሪ → ጥያቄዎች",
    },
    catalog: {
      categoryEyebrow: "የምድብ ስብስብ",
      marketplaceEyebrow: "የምርት ገበያ",
      exploreTitle: "ሁሉንም ምርቶች ይመልከቱ",
      exploreSub: "አዲስ እና ዱባይ ዩዝድ ላፕቶፖች፣ ጌሚንግ ኮምፒውተሮች፣ ሞኒተሮች፣ ፕሪንተሮች እና መለዋወጫዎችን ያጣሩ።",
      showing: "እየታዩ ያሉ",
      productSingular: "ምርት",
      productPlural: "ምርቶች",
      searchPlaceholder: "በሞዴል፣ ብራንድ፣ ዝርዝር ወይም መለያ ይፈልጉ...",
      filtersBtn: "ማጣሪያ",
      filtersTitle: "ማጣሪያዎች",
      filterModalTitle: "ምርቶችን ያጣሩ",
      active: "ንቁ",
      showResults: "ውጤቶችን አሳይ",
      sortNewest: "ደርድር: አዲስ",
      sortPopular: "ደርድር: ተወዳጅ",
      sortPriceAsc: "ዋጋ: ከዝቅተኛ ወደ ከፍተኛ",
      sortPriceDesc: "ዋጋ: ከከፍተኛ ወደ ዝቅተኛ",
      condition: "የምርት ሁኔታ",
      all: "ሁሉም",
      category: "ምድብ",
      allCategories: "ሁሉም ምድቦች",
      availableOnly: "ዝግጁ ምርቶች ብቻ",
      priceRange: "የዋጋ ክልል (ETB)",
      min: "ዝቅተኛ",
      max: "ከፍተኛ",
      brand: "ብራንድ",
      allBrands: "ሁሉም ብራንዶች",
      processor: "ፕሮሰሰር",
      anyProcessor: "ማንኛውም ፕሮሰሰር",
      ram: "RAM ማህደረ ትውስታ",
      storage: "ማከማቻ",
      graphics: "ግራፊክስ",
      anyGraphics: "ማንኛውም ግራፊክስ",
      clearFilters: "ሁሉንም ማጣሪያዎች አጽዳ",
      emptyTitle: "ምንም ተዛማጅ ምርት አልተገኘም",
      emptySub: "ተጨማሪ ምርቶችን ለማየት ማጣሪያዎን ያስተካክሉ።",
      resetFilters: "ማጣሪያዎችን ዳግም አስጀምር",
    },
    product: {
      notFoundTitle: "ምርቱ አልተገኘም",
      notFoundSub: "ይህ ምርት ተወግዶ ወይም ሊንኩ ተቀይሮ ሊሆን ይችላል።",
      backCatalog: "ወደ ምርቶች ተመለስ",
      unitsListed: "ክፍሎች ተመዝግበዋል",
      negotiableNote: "ዋጋው ድርድር አለው — የመጨረሻ ዋጋ በዋትስአፕ ወይም በመደብር ያረጋግጡ።",
      fixedNote: "የተገለፀ ቋሚ ዋጋ — ከመምጣትዎ በፊት መኖሩን ያረጋግጡ።",
      warrantyTitle: "የዋስትና መረጃ",
      warrantyMissing: "ለዚህ የሙከራ ምርት ዋስትና አልተገለፀም — ከመግዛትዎ በፊት ከመደብሩ ያረጋግጡ።",
      saveWishlist: "ወደ ተመራጮች አስቀምጥ",
      savedWishlist: "በተመራጮች ተቀምጧል",
      addCompare: "ለማወዳደር ጨምር",
      inCompare: "በማወዳደር ላይ",
      comparing: "በማወዳደር ላይ",
      compare: "አወዳድር",
      preownedTitle: "የተጠቀመበት ምርት ሁኔታ መግለጫ",
      preownedSub: "ለዱባይ ዩዝድ እና ለታደሱ ምርቶች ግልፅ መረጃ።",
      inspectionVerified: "የመደብር ምርመራ ተረጋግጧል",
      inspectionPending: "የአካል ምርመራ በመጠባበቅ ላይ",
      cosmetic: "ውጫዊ ሁኔታ",
      functional: "የስራ ሁኔታ",
      battery: "የባትሪ ሁኔታ",
      defects: "የታወቁ እንከኖች",
      notVerified: "ገና አልተረጋገጠም",
      includedAccessories: "የተካተቱ መለዋወጫዎች",
      notesLabel: "ማስታወሻ:",
      specsTitle: "የቴክኒክ ዝርዝሮች",
      specsSub: "ለዚህ ምርት የተዘጋጁ ዝርዝሮች። ያልተገለፁ መረጃዎች በመደብር ይረጋገጣሉ።",
      notSpecified: "አልተገለፀም — በመደብር ያረጋግጡ",
      overviewTitle: "አጠቃላይ መግለጫ",
      questionsTitle: "ስለዚህ ምርት ጥያቄ አለዎት?",
      questionsSub: "ይህን መለያ ቁጥር በመጠቀም ስለ መኖሩ፣ ተጨማሪ ፎቶዎች ወይም ዋጋ በዋትስአፕ ይጠይቁ።",
      relatedTitle: "ተዛማጅ ምርቶች",
      recentTitle: "በቅርብ የታዩ",
    },
    comparePage: {
      eyebrow: "ጎን ለጎን ንፅፅር",
      title: "ምርቶችን ያወዳድሩ",
      subtitle: "በምርቶቹ መካከል ያሉ ልዩነቶች በቀላሉ እንዲታዩ ተደርገዋል።",
      clearAll: "ሁሉንም አጽዳ",
      addProduct: "ምርት ጨምር",
      emptyTitle: "የማወዳደሪያ ዝርዝርዎ ባዶ ነው",
      emptySub: "ዝርዝራቸውን ጎን ለጎን ለማወዳደር እስከ 4 ምርቶች ላይ ያለውን የሚዛን ምልክት ይጫኑ።",
      browseCatalog: "ምርቶችን ይመልከቱ",
      specHeader: "ዝርዝር",
      negotiableRow: "ድርድር",
      yesWa: "አዎ — በዋትስአፕ ይጠይቁ",
      fixedRow: "ቋሚ ዋጋ",
      differsHint: "በምርቶቹ መካከል ይለያያል",
      compareTrayBtn: "አወዳድር",
    },
    wishlistPage: {
      eyebrow: "በብራውዘር የተቀመጠ",
      title: "የእርስዎ ተመራጮች",
      subtitle: "ያስቀመጧቸው ምርቶች ያለ አካውንት በዚህ ብራውዘር ውስጥ ይቀመጣሉ።",
      emptyTitle: "ገና የተቀመጠ ምርት የለም",
      emptySub: "ለበኋላ ለማስቀመጥ በምርቱ ላይ ያለውን የልብ ምልክት ይጫኑ።",
      exploreCta: "ምርቶችን ይመልከቱ",
    },
    contactPage: {
      eyebrow: "መደብር እና ቀጥታ አገልግሎት",
      titlePrefix: "ያግኙን —",
      subtitle: "ምርቱ መኖሩን ለማረጋገጥ፣ ዋጋ ለመደራደር ወይም በአካል ለማየት በዋትስአፕ ይፃፉልን።",
      storeInfoTitle: "የመደብር መረጃ",
      addressLabel: "አድራሻ",
      addressPending: "አድራሻውን በአስተዳዳሪ ቅንብሮች ውስጥ ያስገቡ",
      hoursLabel: "የስራ ሰዓት",
      hoursPending: "የስራ ሰዓቱን በአስተዳዳሪ ቅንብሮች ውስጥ ያስገቡ",
      phonesLabel: "ስልክ ቁጥሮች",
      notConfigured: "ገና አልተሞላም",
      emailLabel: "ኢሜይል",
      openMaps: "በGoogle Maps ይክፈቱ",
      waBadge: "ፈጣን የዋትስአፕ ግንኙነት",
      waTitle: "በፍጥነት የሚያገኙን መንገድ",
      waSub: "የሚፈልጉትን ሞዴል ወይም በጀት ይንገሩን — ያሉንን አማራጮችና ዋጋ በፍጥነት እናሳውቃለን።",
      waUnconfigured: "የዋትስአፕ ቁጥር ገና አልተሞላም። በ",
      adminSettings: "አስተዳዳሪ ቅንብሮች",
      startConsultation: "በዋትስአፕ ውይይት ጀምር",
      browseFirst: "መጀመሪያ ምርቶችን ይመልከቱ",
    },
    footer: {
      description:
        "ኩቢ ኤሌክትሮኒክስ በአዲስ አበባ፣ ኢትዮጵያ የሚገኝ የኮምፒውተር እና ኤሌክትሮኒክስ መደብር ሲሆን አዲስ ላፕቶፖች፣ ዱባይ ዩዝድ ላፕቶፖች፣ ጌሚንግ ኮምፒውተሮች፣ ሞኒተሮች፣ ፕሪንተሮች እና መለዋወጫዎችን በቀጥታ የዋትስአፕ ምክክር ያቀርባል።",
      ctaLabel: "በዋትስአፕ ይጠይቁ",
      demoNotice:
        "ማሳሰቢያ፡ እውነተኛ የመደብር መረጃ እስኪገባ ድረስ የሙከራ ምርቶችና ጊዜያዊ አድራሻ ይታያሉ።",
      hardwareCategories: "የምርት ምድቦች",
      explore: "ያስሱ",
      allProducts: "ሁሉም ምርቶች",
      brandNewUnits: "አዲስ ምርቶች",
      dubaiUsedSelection: "ዱባይ ዩዝድ ምርቶች",
      compareModels: "ምርቶችን አወዳድር",
      savedWishlist: "የተቀመጡ ምርቶች",
      storeContact: "መደብር እና አድራሻ",
      showroom: "መደብር",
      addressPending: "አድራሻ ገና አልተሞላም",
      hoursPending: "የስራ ሰዓት በአስተዳዳሪ ቅንብሮች ውስጥ ይሞላል",
      openMaps: "በGoogle Maps ይክፈቱ",
      ownerDashboard: "የአስተዳዳሪ ገጽ",
      pricesNote: "ሁሉም ዋጋዎች በኢትዮጵያ ብር (ETB) ተገልፀዋል።",
    },
    notFound: {
      code: "404 · ገጹ አልተገኘም",
      title: "ይህን ገጽ ማግኘት አልቻልንም",
      subtitle: "የተከተሉት ሊንክ ተቀይሮ ሊሆን ይችላል። ወደ ኩቢ ኤሌክትሮኒክስ ምርቶች ይመለሱ።",
      home: "መነሻ",
      browse: "ምርቶችን ይመልከቱ",
    },
  },
  om: {
    announcement: {
      badge: "Agarsiisa Yaalii",
      text: "Meeshaalee fi gatiin ETB fakkeenyaaf dhiyaataniru. Kuusaa dhugaa fi lakkoofsi WhatsApp sirreeffama bulchiinsaa keessatti guutamu.",
      configure: "Sirreessi",
    },
    nav: {
      catalog: "Meeshaalee",
      categories: "Ramaddii",
      brandNew: "Haaraa",
      dubaiUsed: "Dubai Used",
      gaming: "Geemiingii",
      store: "Suuqii",
      searchPlaceholder: "Barbaadi...",
      searchFullPlaceholder: "Laaptooppii, HP EliteBook, RTX 4070, moonitara 4K, SSD barbaadi...",
      searchPopular: "Ramaddii Beekamoo",
      searchNoResults: "Meeshaan walsimu hin argamne:",
      searchTryHint: "Biraandii (HP, Dell, Lenovo, Apple) ykn ibsa (i7, 16GB, SSD) tiin barbaadi.",
      searchViewAll: "Bu'aa hunda ilaali:",
      categoriesFooterHint: "Biraandii, haala, RAM fi kuusaa tiin calali",
      languageLabel: "Afaan",
      compare: "Meeshaalee Madaali",
      wishlist: "Kan Olkaa'aman",
      admin: "Bulchiinsa",
      home: "Fuula Jalqabaa",
      viewAll: "Meeshaalee hunda ilaali",
    },
    hero: {
      eyebrow: "Finfinnee, Itoophiyaa · Kompiitara Filatamaa",
      titleLine1: "Hojii cimaaf kan qophaa'e",
      titleHighlight: "meeshaa teeknooloojii.",
      subtitle:
        "Laaptooppii haaraa, laaptooppii hojii Dubai Used qorataman, kompiitara geemiingii, moonitara fi priintara — gatii ETB ifa ta'ee fi marii WhatsApp kallattii waliin.",
      exploreCta: "Meeshaalee Ilaali",
      whatsappCta: "WhatsApp irratti Gaafadhu",
      statAvailable: "Kan Jiran",
      statBrandNew: "Haaraa",
      statDubaiUsed: "Dubai Used",
      featuredTag: "Filatamaa",
      demoTag: "Yaalii",
      matchmakerJump: "Kompiitara Koo Argadhu",
    },
    sections: {
      categoryEyebrow: "Ramaddii Meeshaalee",
      categoryTitle: "Ramaddiidhaan barbaadi",
      browseFull: "Galaana guutuu ilaali",
      featuredEyebrow: "Filannoo Addaa",
      featuredTitle: "Meeshaalee filatamoo",
      featuredSub:
        "Fakkeenya meeshaalee haala, qulqullinaa fi gatii ETB ifaan maamiltootatti agarsiisan.",
      viewFeatured: "Filatamoo hunda ilaali",
      tierEyebrow: "Ramaddii Haala Meeshaa Ifaa",
      tierTitle: "Sadarkaa lama ifa ta'an. Shakkii malee.",
      tierSub:
        "Meeshaalee Dubai Used fi haaraa gonkumaa walitti hin maknu. Tokkoon tokkoon isaanii haala isaanii ifaan agarsiisu.",
      brandNewBadge: "Tuuta Haaraa",
      brandNewTitle: "Qulqullina haaraa hin banamne",
      brandNewSub:
        "Laaptooppii haaraa, moonitara 4K fi meeshaalee hojii ammayyaa.",
      shopBrandNew: "Haaraa Ilaali",
      dubaiUsedBadge: "Tuuta Dubai Used",
      dubaiUsedTitle: "Laaptooppii hojii qulqullina ol'aanaa",
      dubaiUsedSub:
        "HP EliteBook, Lenovo ThinkPad fi Dell Latitude — ragaa qaamaa fi baatirii waliin.",
      exploreDubaiUsed: "Dubai Used Ilaali",
      listingsInCatalog: "meeshaalee tarree keessatti",
      gamingEyebrow: "Geemiingii & Hojii Cimaa",
      gamingTitle: "Humna Ol'aanaa. Bituun Dura Mirkanaa'e.",
      gamingSub: "Meeshaalee RTX graafiksii fi iskirinii saffisaa geemiingii fi dizaayinii 3D tiif.",
      viewGaming: "Geemiingii Ilaali",
      gpuFilterBadge: "Calallii GPU",
      gpuFilterTitle: "Kompiitaroota RTX cinaa cinaan madaali",
      gpuFilterCta: "Graafiksiin calali",
      officeEyebrow: "Meeshaalee Waajjiraa",
      officeTitle: "Desktooppii, moonitara fi priintara",
      exploreOffice: "Meeshaalee waajjiraa ilaali",
      dealsEyebrow: "Gatii Hir'ifame",
      dealsTitle: "Carraa ammaa",
      dealsSub: "Hir'inni mul'atu gatii duraa fi ammaa irraa shallagame (gatii yaalii).",
      sortLowest: "Gatii xiqqaa irraa tarreessi",
      whyEyebrow: "Amantaa irratti Ijaarame",
      whyTitle: "Maaliif Qubee Electronics filatu?",
      pillars: [
        {
          title: "Ifa Ta'uu Haala Meeshaa",
          desc: "Meeshaan hundi haaraa ykn Dubai Used ta'uu isaa ragaa qaamaa fi hojii waliin ifaan agarsiisa.",
        },
        {
          title: "Ibsa Teeknikaa Qindaa'e",
          desc: "Ramaddii hundaaf ibsa barbaachisu qofa dhiyeessuun RAM, iskirinii fi kuusaa salphaatti akka hubattu taasisa.",
        },
        {
          title: "Tajaajila WhatsApp Kallattii",
          desc: "Jiraachuu isaa mirkaneessuuf, gatii mari'achuuf ykn suuraa dabalataa gaafachuuf kallattiin nu quunnamaa.",
        },
        {
          title: "Cinaa Cinaan Madaaluu",
          desc: "Meeshaalee hanga 4 olkaa'uun ibsa isaanii cinaa cinaan madaali.",
        },
      ],
      ctaEyebrow: "Nu Daawwadhaa ykn Nu Qunnamaa",
      ctaTitle: "Meeshaan jiraachuu isaa mirkaneessuu barbaadduu?",
      ctaSub:
        "Ergaa qophaa'aa maqaa meeshaa fi lakkoofsa eenyummaa qabu WhatsApp irratti ergaa. Gareen keenya battalumatti deebii kenna.",
      storeDetails: "Odeeffannoo Suuqii",
      locationLabel: "Teessoo",
      addressPending: "Teessoon sirreeffama bulchiinsaa keessatti guutama",
      hoursLabel: "Sa'aatii Hojii",
      hoursPending: "Sa'aatiin hojii sirreeffama bulchiinsaa keessatti guutama",
      flowLabel: "Adeemsa Bittaa",
      flowText: "Ibsa ilaali → WhatsApp irratti gaafadhu → Qaamaan ilaali → Biti.",
    },
    matchmaker: {
      eyebrow: "Filannoo Kompiitaraa Ammayyaa",
      title: "Kompiitara siif ta'u tuqaa 3 qofaan argadhu.",
      subtitle:
        "Moodeela kamtu siif ta'a hin mirkaneessinee? Kaayyoo kee, baajata ETB fi haala meeshaa filadhu — filannoowwan gaggaarii battalumatti siif dhiyeessina.",
      step1: "1. Maaliif itti fayyadamta?",
      step2: "2. Baajata kee (ETB)",
      step3: "3. Haala meeshaa",
      goals: {
        business: "Hojii fi Waajjira",
        student: "Barnoota fi Koodingii",
        gaming: "Geemiingii fi 3D",
        creative: "Dizaayinii fi Viidiyoo",
        office: "Moonitara / Priintara",
      },
      budgets: {
        any: "Baajata Kamiyyuu",
        under70: "ETB 70k gadi",
        mid: "ETB 70k – 150k",
        pro: "ETB 150k ol",
      },
      conditions: {
        any: "Lamaanuu",
        brand_new: "Haaraa",
        dubai_used: "Dubai Used",
      },
      matchesTitle: "Filannoowwan siif walsiman",
      matchScore: "walsima",
      bestFit: "Filannoo Gaarii",
      inquireMatch: "WhatsApp irratti Gaafadhu",
      viewDetails: "Ibsa",
      reset: "Irra deebi'ii filadhu",
      noMatches: "Baajata kana keessatti filannoon hin argamne — baajata bal'isi ykn haala jijjiiri.",
      consultAll: "Filannoo koo WhatsApp irratti ergi",
      reasons: {
        businessBuild: "Hojii waajjiraaf mijataa",
        officeWorkstation: "Kompiitara waajjiraa",
        portableProd: "Salphaa fi socho'aa",
        campusReady: "Barnootaaf mijataa",
        durableChassis: "Qaama cimaa",
        fastUpgrade: "Fooyya'iinsa saffisaa",
        highRefresh: "Iskirinii geemiingii saffisaa",
        rtxGpu: "Graafiksii RTX",
        colorCapable: "Dizaayinii fi viidiyoof",
        highRam: "RAM ol'aanaa",
        deskEssential: "Meeshaa minjaalaa",
        under70Fit: "ETB 70k gadi",
        midFit: "Gatii giddu galeessaa",
        proTier: "Sadarkaa ol'aanaa",
        brandNew: "Haaraa",
        dubaiValue: "Gatii Dubai Used gaarii",
      },
    },
    categories: {
      "business-laptops": {
        name: "Laaptooppii Hojii",
        shortName: "Hojii",
        description: "Laaptooppii waajjiraa fi hojii guyyaa guyyaaf cimaa fi amanamaa ta'an.",
      },
      "student-laptops": {
        name: "Laaptooppii Barattootaa",
        shortName: "Barataa",
        description: "Barnoota yuunivarsiitii, koodingii fi sochii guyyaa guyyaaf mijatoo.",
      },
      "gaming-laptops": {
        name: "Laaptooppii Geemiingii",
        shortName: "Geemiingii",
        description: "Graafiksii RTX fi iskirinii saffisaa geemiingii fi hojii 3D tiif.",
      },
      "desktop-computers": {
        name: "Kompiitara Desktooppii",
        shortName: "Desktooppii",
        description: "Kompiitara waajjiraa fi hojii itti fufaa salphaatti fooyya'u.",
      },
      monitors: {
        name: "Moonitaroota",
        shortName: "Moonitara",
        description: "Iskirinii qulqulluu IPS fi 4K hojii, dizaayinii fi iskirinii lamaaf.",
      },
      printers: {
        name: "Priintaroota",
        shortName: "Priintara",
        description: "Priintara leezarii waajjiraa amanamaa fi qusataa ta'an.",
      },
      "storage-devices": {
        name: "Meeshaalee Kuusaa",
        shortName: "Kuusaa",
        description: "NVMe SSD saffisaa fi haard diraayivii alaa kuusaa guddaa qaban.",
      },
      "chargers-accessories": {
        name: "Chaarjaroota fi Meeshaalee",
        shortName: "Chaarjara & gear",
        description: "Chaarjara USB-C GaN, adaptoora, kiiboordii, maawusii fi istaandii laaptooppii.",
      },
      "computer-components": {
        name: "Kutaalee Kompiitaraa",
        shortName: "Kutaalee",
        description: "RAM fooyya'iinsaa, qabbaneessaa fi kutaalee keessoo kompiitaraa.",
      },
    },
    common: {
      brandNew: "Haaraa",
      dubaiUsed: "Dubai Used",
      refurbished: "Kan Haaromfame",
      available: "Jira / Qophaa'aa",
      reserved: "Qabameera",
      sold: "Gurgurameera",
      outOfStock: "Dhumeera",
      soldArchive: "Gurgurameera — Galmee",
      negotiable: "Ni mari'atama",
      negotiableStore: "Suuqii / WA irratti mari'adhu",
      fixedPrice: "Gatii dhaabbataa",
      save: "Hir'ina",
      demo: "Yaalii",
      demoSample: "Fakkeenya Yaalii",
      inquire: "Gaafadhu",
      inquireWa: "WhatsApp irratti Gaafadhu",
      chatWa: "WhatsApp irratti Haasa'i",
      checkStock: "Jiraachuu Mirkaneessi",
      negotiate: "Gatii Mari'adhu",
      askSimilar: "Meeshaa Walfakkaataa Gaafadhu",
      items: "meeshaalee",
      item: "meeshaa",
      view: "Ilaali",
      details: "Ibsa",
      allProducts: "Meeshaalee Hunda",
      clear: "Haqi",
      clearAll: "Hunda haqi",
      close: "Cufi",
      add: "Dabali",
      cityCountry: "Finfinnee, Itoophiyaa",
    },
    whatsapp: {
      previewTitle: "Durargii Ergaa WhatsApp",
      previewSub: "Lakkoofsi WhatsApp sirriin amma hin guutamne. Ergaa garagalchuu ykn galmee gaaffii keessatti olkaa'uu dandeessa.",
      placeholderTitle: "Lakkoofsi WhatsApp Hin Guutamne",
      placeholderBody: "Liinkii cabe hambisuuf abbaan suuqii lakkoofsa sirrii hanga guututti kallattiin banuun dhaabbateera:",
      configureLink: "Bulchiinsa → Sirreeffama Daldalaa",
      generatedLabel: "Ergaa Qophaa'e",
      copy: "Garagalchi",
      copied: "Garagalfameera",
      recordHint: "Gaaffii kana tarree bulchiinsaa keessatti galmeessi:",
      namePlaceholder: "Maqaa kee (dirqama miti)",
      phonePlaceholder: "Bilbila / Telegram (dirqama miti)",
      notePlaceholder: "Yaada ykn gatii barbaaddu (dirqama miti)",
      saveBtn: "Gaaffii Olkaa'i",
      savedMsg: "Gaaffiin kee galmaa'eera:",
      inquiriesLink: "Bulchiinsa → Gaaffilee",
    },
    catalog: {
      categoryEyebrow: "Tuuta Ramaddii",
      marketplaceEyebrow: "Gabaa Meeshaalee",
      exploreTitle: "Meeshaalee hunda daawwadhu",
      exploreSub: "Laaptooppii haaraa fi Dubai Used, geemiingii, moonitara, priintara, SSD fi meeshaalee biroo calali.",
      showing: "Kan mul'atan",
      productSingular: "meeshaa",
      productPlural: "meeshaalee",
      searchPlaceholder: "Moodeela, biraandii, ibsa ykn ID tiin barbaadi...",
      filtersBtn: "Calallii",
      filtersTitle: "Calallii",
      filterModalTitle: "Meeshaalee Calali",
      active: "hojjetaa",
      showResults: "Bu'aa Agarsiisi",
      sortNewest: "Tarreessi: Haaraa",
      sortPopular: "Tarreessi: Beekamoo",
      sortPriceAsc: "Gatii: Xiqqaa irraa gara Guddaa",
      sortPriceDesc: "Gatii: Guddaa irraa gara Xiqqaa",
      condition: "Haala Meeshaa",
      all: "Hunda",
      category: "Ramaddii",
      allCategories: "Ramaddii Hunda",
      availableOnly: "Kan jiran qofa",
      priceRange: "Daangaa Gatii (ETB)",
      min: "Xiqqaa",
      max: "Guddaa",
      brand: "Biraandii",
      allBrands: "Biraandii Hunda",
      processor: "Piroosesara",
      anyProcessor: "Piroosesara Kamiyyuu",
      ram: "RAM",
      storage: "Kuusaa",
      graphics: "Graafiksii",
      anyGraphics: "Graafiksii Kamiyyuu",
      clearFilters: "Calallii hunda haqi",
      emptyTitle: "Meeshaan walsimu hin argamne",
      emptySub: "Meeshaalee dabalataa arguuf calallii kee bal'isi.",
      resetFilters: "Calallii Irra Deebi'i",
    },
    product: {
      notFoundTitle: "Meeshaan hin argamne",
      notFoundSub: "Liinkiin kun jijjiiramuu ykn meeshaan haqamuu danda'a.",
      backCatalog: "Gara Meeshaaleetti Deebi'i",
      unitsListed: "lakkoofsa jiru",
      negotiableNote: "Gatiin ni mari'atama — gatii dhumaa WhatsApp ykn suuqii irratti mirkaneessi.",
      fixedNote: "Gatii dhaabbataa — osoo hin dhufin jiraachuu mirkaneessi.",
      warrantyTitle: "Odeeffannoo Waarentii",
      warrantyMissing: "Meeshaa yaalii kanaaf waarentiin hin ibsamne — bituun dura suuqii gaafadhu.",
      saveWishlist: "Olkaa'i",
      savedWishlist: "Olkaa'ameera",
      addCompare: "Madaallii irratti Dabali",
      inCompare: "Madaallii keessa jira",
      comparing: "Madaalamaa jira",
      compare: "Madaali",
      preownedTitle: "Ibsa Haala Meeshaa Duraan Fayyadamee",
      preownedSub: "Odeeffannoo ifaa meeshaalee Dubai Used fi haaromfamaniif.",
      inspectionVerified: "Qorannaan Suuqii Mirkanaa'eera",
      inspectionPending: "Qorannaa Qaamaa Eegaa jira",
      cosmetic: "Haala Qaamaa",
      functional: "Haala Hojii",
      battery: "Haala Baatirii",
      defects: "Rakkoo Beekamaa",
      notVerified: "Amma hin mirkanoofne",
      includedAccessories: "Meeshaalee Dabalataa",
      notesLabel: "Yaadannoo:",
      specsTitle: "Ibsa Teeknikaa",
      specsSub: "Ibsa meeshaa kanaaf qophaa'e. Odeeffannoon hin guutamne suuqii keessatti mirkanaa'a.",
      notSpecified: "Hin ibsamne — suuqii keessatti mirkaneessi",
      overviewTitle: "Ibsa Waliigalaa",
      questionsTitle: "Gaaffii qabduu?",
      questionsSub: "Lakkoofsa eenyummaa kana fayyadamuun WhatsApp irratti nu gaafadhaa.",
      relatedTitle: "Meeshaalee walfakkaatan",
      recentTitle: "Dhiheenya kan ilaalaman",
    },
    comparePage: {
      eyebrow: "Cinaa Cinaan Madaaluu",
      title: "Meeshaalee madaali",
      subtitle: "Garaagarummaan meeshaalee gidduu jiru salphaatti akka mul'atu taasifameera.",
      clearAll: "Hunda Haqi",
      addProduct: "Meeshaa Dabali",
      emptyTitle: "Tarreen madaallii kee duwwaadha",
      emptySub: "Meeshaalee hanga 4 madaaluuf mallattoo madaallii tuqi.",
      browseCatalog: "Meeshaalee Ilaali",
      specHeader: "Ibsa",
      negotiableRow: "Marii Gatii",
      yesWa: "Eeyyee — WA irratti gaafadhu",
      fixedRow: "Gatii dhaabbataa",
      differsHint: "Moodeelota gidduutti adda",
      compareTrayBtn: "Madaali",
    },
    wishlistPage: {
      eyebrow: "Browser Keessatti Olkaa'ame",
      title: "Kan olkaa'aman",
      subtitle: "Akkaawuntii malee browser kana keessatti siif olkaa'amu.",
      emptyTitle: "Meeshaan olkaa'ame hin jiru",
      emptySub: "Booda ilaaluuf mallattoo onnee meeshaa irratti tuqi.",
      exploreCta: "Meeshaalee Ilaali",
    },
    contactPage: {
      eyebrow: "Suuqii fi Tajaajila Kallattii",
      titlePrefix: "Nu Qunnamaa —",
      subtitle: "Jiraachuu mirkaneessuuf, gatii mari'achuuf ykn qaamaan ilaaluuf WhatsApp irratti nuuf barreessaa.",
      storeInfoTitle: "Odeeffannoo Suuqii",
      addressLabel: "Teessoo",
      addressPending: "Teessoo sirreeffama bulchiinsaa keessatti guuti",
      hoursLabel: "Sa'aatii Hojii",
      hoursPending: "Sa'aatii hojii sirreeffama bulchiinsaa keessatti guuti",
      phonesLabel: "Lakkoofsa Bilbilaa",
      notConfigured: "Amma hin guutamne",
      emailLabel: "Imeeyilii",
      openMaps: "Google Maps irratti Bani",
      waBadge: "Qunnamtii WhatsApp Saffisaa",
      waTitle: "Karaa saffisaa nu argachuuf",
      waSub: "Moodeela ykn baajata barbaaddu nutti himi — filannoowwan jiran battalumatti siif ergina.",
      waUnconfigured: "Lakkoofsi WhatsApp amma hin guutamne. Sirreessi:",
      adminSettings: "Sirreeffama Bulchiinsaa",
      startConsultation: "Marii WhatsApp Jalqabi",
      browseFirst: "Dura Meeshaalee Ilaali",
    },
    footer: {
      description:
        "Qubee Electronics suuqii kompiitaraa fi elektirooniksii Finfinnee, Itoophiyaa keessatti argamu yoo ta'u, laaptooppii haaraa, Dubai Used, geemiingii, moonitara, priintara fi meeshaalee biroo marii WhatsApp waliin dhiyeessa.",
      ctaLabel: "WhatsApp irratti Gaafadhu",
      demoNotice:
        "Hubachiisa: Ragaan suuqii dhugaa hanga guutamutti meeshaalee yaalii fi teessoo yeroo mul'atu.",
      hardwareCategories: "Ramaddii Meeshaalee",
      explore: "Daawwadhu",
      allProducts: "Meeshaalee Hunda",
      brandNewUnits: "Meeshaalee Haaraa",
      dubaiUsedSelection: "Filannoo Dubai Used",
      compareModels: "Meeshaalee Madaali",
      savedWishlist: "Kan Olkaa'aman",
      storeContact: "Suuqii & Teessoo",
      showroom: "Suuqii",
      addressPending: "Teessoon hin guutamne",
      hoursPending: "Sa'aatiin hojii sirreeffama bulchiinsaa keessatti guutama",
      openMaps: "Google Maps irratti Bani",
      ownerDashboard: "Bulchiinsa Abbaa Suuqii",
      pricesNote: "Gatiin hundi Birrii Itoophiyaatiin (ETB) dhiyaata.",
    },
    notFound: {
      code: "404 · Fuulli Hin Argamne",
      title: "Fuula kana argachuu hin dandeenye",
      subtitle: "Liinkiin hordofte jijjiiramuu danda'a. Gara meeshaalee Qubee Electronics deebi'i.",
      home: "Fuula Jalqabaa",
      browse: "Meeshaalee Ilaali",
    },
  },
};

export function getTranslatedCondition(
  t: TranslationDict,
  condition: ProductCondition
): string {
  if (condition === "brand_new") return t.common.brandNew;
  if (condition === "dubai_used") return t.common.dubaiUsed;
  return t.common.refurbished;
}

export function getTranslatedStock(
  t: TranslationDict,
  status: StockStatus
): string {
  if (status === "available") return t.common.available;
  if (status === "reserved") return t.common.reserved;
  if (status === "sold") return t.common.sold;
  return t.common.outOfStock;
}

export function getTranslatedCategory(
  t: TranslationDict,
  slug: string,
  fallback: { name: string; short_name: string; description: string }
): CategoryTranslation {
  return (
    t.categories[slug] || {
      name: fallback.name,
      shortName: fallback.short_name,
      description: fallback.description,
    }
  );
}

export interface DKTProduct {
  id: string;
  name: string;
  category: string;
  gender: "male" | "female" | "both";
  description: string;
  uses: string[];
  whereToGet: string[];
  priceRange: string;
  availability: string;
  image?: string;
}

export interface DKTSupportLine {
  region: string;
  location?: string;
  phone: string;
  email?: string;
}

export const dktSupportLines: DKTSupportLine[] = [
  {
    region: "Head Office",
    location: "Dr Amilcar Cabral Close, Airport, Accra",
    phone: "0302772799",
    email: "info@dktawa.org"
  },
  {
    region: "Volta Region",
    phone: "0501516799"
  },
  {
    region: "Upper West Region",
    phone: "0501516867"
  },
  {
    region: "Western North Region",
    phone: "0501516913"
  },
  {
    region: "Bono Region",
    phone: "0501516883"
  },
  {
    region: "Northern Sector",
    phone: "0501336328"
  },
  {
    region: "Bono East Region",
    phone: "0505156874"
  },
  {
    region: "Eastern Region",
    phone: "0501336311"
  },
  {
    region: "Accra West / Central",
    phone: "0501336326"
  },
  {
    region: "Western Region",
    phone: "0501336327"
  },
  {
    region: "Ashanti Region",
    phone: "0501336329"
  },
  {
    region: "Northern / Upper West / Upper East",
    phone: "0501336308"
  },
  {
    region: "Accra West",
    phone: "0501336304"
  },
  {
    region: "Eastern / Volta",
    phone: "0501336306"
  },
  {
    region: "Accra East",
    phone: "0501336327"
  },
  {
    region: "Central / Western",
    phone: "0501336310"
  }
];

export const dktProducts: DKTProduct[] = [
  // --- EMERGENCY PILLS (Female) ---
  {
    id: "lydia-postpil",
    name: "Lydia Postpil",
    category: "emergencyPills",
    gender: "female",
    description: "Levonorgestrel emergency contraceptive pill available in Ghana as either one 1.5 mg tablet or two 0.75 mg tablets (same 1.5 mg total), taken as soon as possible within 72 hours (3 days) of unprotected sex. Does not protect against STIs.",
    uses: ["Emergency pregnancy prevention within 72 hours", "Unprotected intercourse backup", "Contraceptive failure backup"],
    whereToGet: ["Lydia Partner Pharmacies", "Lydia Partner Clinics", "Pharmacies nationwide"],
    priceRange: "GH₵ 10-20",
    availability: "Available in 9 of 10 pharmacies in Ghana"
  },

  // --- DAILY CONTRACEPTIVE PILLS (Female) ---
  {
    id: "lydia-ocp",
    name: "Lydia Oral Daily Contraceptive Pill (with Iron)",
    category: "dailyPills",
    gender: "female",
    description: "28-pill daily oral contraceptive pack (21 active pills + 7 iron pills). Provider assessment needed before starting; does not protect against STIs.",
    uses: ["Daily pregnancy prevention", "Cycle regulation", "Menstrual pain relief"],
    whereToGet: ["Lydia Partner Pharmacies", "Lydia Partner Clinics", "Pharmacies countrywide"],
    priceRange: "GH₵ 8-18 per pack",
    availability: "Continuously available"
  },
  {
    id: "lydia-daphne",
    name: "Lydia Daphne (Prescription Only)",
    category: "dailyPills",
    gender: "female",
    description: "Prescription-only 21-tablet combined oral contraceptive with anti-androgen effect. A healthcare provider must assess suitability before use; does not protect against STIs.",
    uses: ["Prescription contraception", "Doctor-supervised hormonal care"],
    whereToGet: ["Lydia Partner Pharmacies (with prescription)", "Lydia Partner Clinics", "Family planning clinics"],
    priceRange: "GH₵ 10-25 per pack",
    availability: "Prescription required"
  },

  // --- INTRAUTERINE CONTRACEPTIVE DEVICES (IUCD/IUD) (Female) ---
  {
    id: "lydia-safeload-iud",
    name: "Lydia Safeload TCu 380A",
    category: "iud",
    gender: "female",
    description: "T-shaped, non-hormonal copper IUD placed and removed by a trained provider, offering up to 10 years of reversible protection. Does not protect against STIs.",
    uses: ["Long-term non-hormonal contraception", "Up to 10-year pregnancy prevention", "Reversible birth control"],
    whereToGet: ["Lydia Partner Clinics", "Family planning clinics", "Hospitals"],
    priceRange: "GH₵ 30-60",
    availability: "Available at trained clinics"
  },
  {
    id: "lydia-sleek-iud",
    name: "Lydia Sleek Cu 375",
    category: "iud",
    gender: "female",
    description: "U-shaped, non-hormonal copper IUD placed and removed by a trained provider, offering up to 5 years of reversible protection. Does not protect against STIs.",
    uses: ["Long-term non-hormonal contraception", "Up to 5-year pregnancy prevention", "Reversible birth control"],
    whereToGet: ["Lydia Partner Clinics", "Family planning clinics", "Hospitals"],
    priceRange: "GH₵ 30-60",
    availability: "Available at trained clinics"
  },

  // --- CONTRACEPTIVE INJECTABLES (Female) ---
  {
    id: "femject",
    name: "Femject",
    category: "injectables",
    gender: "female",
    description: "3-month progestin-only injectable contraceptive given by a trained provider. Does not protect against STIs.",
    uses: ["3-month pregnancy prevention", "Estrogen-free discreet birth control", "Suitable while breastfeeding (provider advised)"],
    whereToGet: ["Lydia Partner Clinics", "Health centers", "Family planning clinics"],
    priceRange: "GH₵ 15-30 per injection",
    availability: "Available at health facilities"
  },
  {
    id: "dmpa-sc-sayana-press",
    name: "DMPA-SC (Sayana Press)",
    category: "injectables",
    gender: "female",
    description: "3-month injectable given under the skin in a prefilled injector. Self-injection is only after training by a provider; does not protect against STIs.",
    uses: ["3-month pregnancy prevention", "Discreet quarterly contraception", "Helps with irregular or heavy periods"],
    whereToGet: ["Lydia Partner Clinics", "Family planning clinics", "Health centers"],
    priceRange: "GH₵ 15-30 per injection",
    availability: "Available at trained facilities"
  },
  {
    id: "lydia-fem-3-injections",
    name: "Lydia Fem 3",
    category: "injectables",
    gender: "female",
    description: "3-month combined hormonal contraceptive injection given by a health professional. Does not protect against STIs.",
    uses: ["3-month pregnancy prevention", "Discreet birth control", "Minimal maintenance contraception"],
    whereToGet: ["Lydia Partner Clinics", "Health centers", "Family planning clinics"],
    priceRange: "GH₵ 15-30 per injection",
    availability: "Available at health facilities"
  },

  // --- IMPLANTS (Female) ---
  {
    id: "implanon-nxt",
    name: "Implanon NXT",
    category: "implants",
    gender: "female",
    description: "Single-rod subdermal implant placed and removed by a trained provider, providing up to 3 years of reversible protection. Does not protect against STIs.",
    uses: ["Long-acting reversible contraception", "Up to 3-year pregnancy prevention", "Low maintenance birth control"],
    whereToGet: ["Lydia Partner Clinics", "Implant-trained clinics", "Hospitals"],
    priceRange: "GH₵ 120-250",
    availability: "Available at trained service points"
  },
  {
    id: "jadelle",
    name: "Jadelle",
    category: "implants",
    gender: "female",
    description: "Two-rod subdermal implant placed and removed by a trained provider, providing up to 5 years of reversible protection. Does not protect against STIs.",
    uses: ["Long-acting reversible contraception", "Up to 5-year pregnancy prevention", "No daily action needed"],
    whereToGet: ["Lydia Partner Clinics", "Implant-trained clinics", "Hospitals"],
    priceRange: "GH₵ 120-250",
    availability: "Available at trained service points"
  },
  {
    id: "levoplant",
    name: "Levoplant",
    category: "implants",
    gender: "female",
    description: "Two-rod subdermal contraceptive implant placed and removed by a trained provider, offering 3 years of reversible protection. Does not protect against STIs.",
    uses: ["Long-acting reversible contraception", "3-year pregnancy prevention", "Low maintenance birth control"],
    whereToGet: ["Lydia Partner Clinics", "Implant-trained clinics", "Hospitals"],
    priceRange: "GH₵ 120-250",
    availability: "Available at trained service points"
  },

  // --- CONDOMS (Male) ---
  {
    id: "fiesta-extra-thin",
    name: "Fiesta Extra Thin Condom",
    category: "condoms",
    gender: "male",
    description: "Very thin natural rubber latex condoms designed for a closest-to-bare feel (3 pack). Protects against pregnancy and STIs including HIV.",
    uses: ["Pregnancy prevention", "STI protection", "Closest-to-bare feel"],
    whereToGet: ["Lydia Partner Pharmacies", "Pharmacies nationwide", "Supermarkets"],
    priceRange: "GH₵ 3-7 per pack",
    availability: "Widely available"
  },
  {
    id: "fiesta-all-night",
    name: "Fiesta All Night Condom",
    category: "condoms",
    gender: "male",
    description: "Smooth natural rubber latex condoms with 8.5% benzocaine delay gel for longer-lasting intimacy (3 pack). Protects against pregnancy and STIs.",
    uses: ["Pregnancy prevention", "STI protection", "Extended endurance"],
    whereToGet: ["Lydia Partner Pharmacies", "Pharmacies", "Supermarkets"],
    priceRange: "GH₵ 4-8 per pack",
    availability: "Widely available"
  },
  {
    id: "fiesta-dotted",
    name: "Fiesta Dotted Condom",
    category: "condoms",
    gender: "male",
    description: "Textured latex condoms with 500+ raised dots for heightened sensation (3 pack). Protects against pregnancy and STIs.",
    uses: ["Pregnancy prevention", "STI protection", "Textured stimulation"],
    whereToGet: ["Lydia Partner Pharmacies", "Pharmacies", "Supermarkets"],
    priceRange: "GH₵ 3-7 per pack",
    availability: "Widely available"
  },
  {
    id: "fiesta-classic",
    name: "Fiesta Classic (Extra Lube) Condom",
    category: "condoms",
    gender: "male",
    description: "Extremely well lubricated smooth latex condoms for extra comfort and confidence (3 pack). Protects against pregnancy and STIs.",
    uses: ["Pregnancy prevention", "STI protection", "Extra comfort & dryness relief"],
    whereToGet: ["Lydia Partner Pharmacies", "Pharmacies nationwide", "Supermarkets"],
    priceRange: "GH₵ 2-6 per pack",
    availability: "Widely available"
  },
  {
    id: "fiesta-strawberry",
    name: "Fiesta Strawberry Condom",
    category: "condoms",
    gender: "male",
    description: "Red, ribbed, strawberry-scented and flavoured lubricated condoms suitable for oral and genital sex (3 pack).",
    uses: ["Pregnancy prevention", "STI protection", "Flavoured & textured intimacy"],
    whereToGet: ["Lydia Partner Pharmacies", "Pharmacies nationwide", "Supermarkets"],
    priceRange: "GH₵ 3-7 per pack",
    availability: "Widely available"
  },
  {
    id: "fiesta-fruity",
    name: "Fiesta Fruity (3-in-1) Condom",
    category: "condoms",
    gender: "male",
    description: "Dark purple tutti-frutti scented and flavoured condoms, contoured, ribbed, and dotted, suitable for oral sex (3 pack).",
    uses: ["Pregnancy prevention", "STI protection", "Maximum texture & flavour"],
    whereToGet: ["Lydia Partner Pharmacies", "Pharmacies", "Supermarkets"],
    priceRange: "GH₵ 3-7 per pack",
    availability: "Widely available"
  },
  {
    id: "kiss-classic",
    name: "Kiss Classic Condom",
    category: "condoms",
    gender: "male",
    description: "Smooth, transparent, lightly lubricated latex condoms for clean, reliable everyday protection (3 pack).",
    uses: ["Pregnancy prevention", "STI protection", "Accessible safe sex"],
    whereToGet: ["Lydia Partner Pharmacies", "Pharmacies countrywide", "Community shops"],
    priceRange: "GH₵ 2-5 per pack",
    availability: "Widely available nationwide"
  },
  {
    id: "kiss-strawberry",
    name: "Kiss Strawberry Condom",
    category: "condoms",
    gender: "male",
    description: "Red, strawberry-scented lubricated latex condoms for comfortable protection (3 pack).",
    uses: ["Pregnancy prevention", "STI protection", "Scented intimacy"],
    whereToGet: ["Lydia Partner Pharmacies", "Pharmacies countrywide", "Supermarkets"],
    priceRange: "GH₵ 2-5 per pack",
    availability: "Widely available"
  },

  // --- SEX GELS (Both/Couples) ---
  {
    id: "fiesta-strawberry-gel",
    name: "Fiesta Strawberry Gel",
    category: "sexGels",
    gender: "both",
    description: "40 ml strawberry-scented, water-based, latex-safe personal lubricant for reduced friction and comfort.",
    uses: ["Enhanced intimacy comfort", "Condom compatibility", "Reduced friction and dryness"],
    whereToGet: ["Lydia Partner Pharmacies", "Pharmacies nationwide", "Supermarkets"],
    priceRange: "GH₵ 15-30",
    availability: "Widely available"
  },
  {
    id: "kiss-strawberry-gel",
    name: "Kiss Strawberry Gel",
    category: "sexGels",
    gender: "both",
    description: "More affordable water-based strawberry gel lubricant designed for smooth, comfortable intimacy with latex condoms.",
    uses: ["Enhanced intimacy comfort", "Affordable lubrication", "Condom compatibility"],
    whereToGet: ["Lydia Partner Pharmacies", "Pharmacies nationwide", "Community health outlets"],
    priceRange: "GH₵ 10-25",
    availability: "Widely available"
  }
];

export function getDKTProducts(category?: string, gender?: string): DKTProduct[] {
  return dktProducts.filter(product => {
    const matchesCategory = !category || category === "all" || product.category === category;
    const matchesGender = !gender || gender === "all" || product.gender === gender || product.gender === "both";
    return matchesCategory && matchesGender;
  });
}

export function getDKTCategories(): string[] {
  return Array.from(new Set(dktProducts.map(p => p.category)));
}

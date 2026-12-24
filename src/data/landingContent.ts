import type { iReagent } from "../types/Reagent";

// Wording for the search landing pages: equipment types, reagent groups and brands.
// Products are matched by category/brand (see landing.ts), so items added in the admin panel appear by themselves.
// Model figures belong in the product files, not here, so the two never disagree.

export type Faq = { q: string; a: string };
export type Section = { title: string; text?: string; points?: string[] };

export type EquipmentType = {
  slug: string;
  /** Singular, used in product titles: "Spin 640 Plus Biochemistry Analyzer" */
  singular: string;
  plural: string;
  /** Values of `category` in content/equipment that belong here */
  categories: string[];
  lead: string;
  sections: Section[];
  faqs: Faq[];
  /** Slugs of reagent groups to link to */
  reagentGroups?: string[];
};

export const equipmentTypes: EquipmentType[] = [
  {
    slug: "biochemistry-analyzer",
    singular: "Biochemistry Analyzer",
    plural: "Biochemistry analyzers",
    categories: ["Clinical Biochemistry Automated", "Clinical Biochemistry Semi-Auto"],
    lead: "Fully automatic and semi-automatic clinical chemistry analyzers for hospitals, diagnostic centres and clinics in Bangladesh, supplied with reagents and technical service.",
    sections: [
      {
        title: "How to choose a biochemistry analyzer",
        text: "A biochemistry analyzer measures substances such as glucose, creatinine, liver enzymes and lipids in serum, plasma or urine. The right size depends on your busiest hour, not your monthly total.",
        points: [
          "Workload: count the tests you run at peak time and leave room to grow.",
          "Automation: semi-automatic models suit small test volumes; fully automatic models pipette, mix, incubate and read on their own.",
          "Electrolytes: an optional ISE module adds sodium, potassium and chloride to the same run.",
          "Reagents: dedicated bottles save preparation time, so check the reagent list for each model.",
          "Reporting: a LIS connection and barcode reader reduce manual entry and mix-ups.",
        ],
      },
      {
        title: "Fully automatic or semi-automatic?",
        text: "With a semi-automatic analyzer, a technician prepares each sample and reagent mixture and the instrument reads the result. It costs less to buy but takes more staff time. A fully automatic analyzer handles many patients at once and gives more consistent pipetting, which matters as daily volume rises.",
      },
    ],
    faqs: [
      { q: "What is the price of a biochemistry analyzer in Bangladesh?", a: "It depends mainly on whether the analyzer is semi-automatic or fully automatic, its hourly throughput, and options such as an ISE module. Send us your test menu and daily patient numbers and we will quote for a suitable model." },
      { q: "Do you also supply the reagents?", a: "Yes. We supply Spinreact clinical chemistry reagents, controls and calibrators, including dedicated lines for the Spin series." },
      { q: "Which tests can a biochemistry analyzer run?", a: "Common tests include glucose, urea, creatinine, uric acid, bilirubin, ALT, AST, ALP, cholesterol, triglycerides, HDL, LDL, calcium and total protein. The exact menu depends on the model and its reagents." },
    ],
    reagentGroups: ["clinical-chemistry", "immunoturbidimetry"],
  },
  {
    slug: "semi-auto-biochemistry-analyzer",
    singular: "Semi-Auto Biochemistry Analyzer",
    plural: "Semi-auto biochemistry analyzers",
    categories: ["Clinical Biochemistry Semi-Auto"],
    lead: "Compact semi-automatic chemistry analyzers for clinics, small diagnostic centres and laboratories that need a dependable backup instrument.",
    sections: [
      {
        title: "When a semi-auto analyzer is the right choice",
        text: "In a semi-automatic analyzer, the technician pipettes and incubates the sample with the reagent, then the instrument draws it into a flow cell and calculates the result.",
        points: [
          "You run a modest number of chemistry tests each day.",
          "You are opening a new laboratory and want a lower starting cost.",
          "You need a backup for a fully automatic analyzer.",
          "You want an instrument for teaching or occasional special tests.",
        ],
      },
      {
        title: "What to compare",
        points: [
          "Flow cell volume, which affects how much reagent each test uses.",
          "Temperature control for enzyme tests.",
          "The filters or wavelengths your test menu needs.",
          "Test modes: end point, kinetic and fixed time.",
          "Extra functions such as coagulation or turbidimetry.",
        ],
      },
    ],
    faqs: [
      { q: "What is the price of a semi-auto biochemistry analyzer in Bangladesh?", a: "Price varies with the model, its optical system and included accessories such as an incubator. Contact us with your test list for a current quotation." },
      { q: "Can I move to a fully automatic analyzer later?", a: "Yes. Many laboratories keep the semi-automatic unit as a backup when their workload grows. We can advise on when the change makes sense." },
    ],
    reagentGroups: ["clinical-chemistry"],
  },
  {
    slug: "hematology-analyzer",
    singular: "Hematology Analyzer",
    plural: "Hematology analyzers",
    categories: ["Hematology"],
    lead: "3-part and 5-part differential hematology analyzers for complete blood count (CBC) testing, with matching reagents and local service in Bangladesh.",
    sections: [
      {
        title: "3-part or 5-part differential?",
        text: "Both types report red cells, white cells, platelets and hemoglobin. The difference is how far they separate the white cells.",
        points: [
          "3-part analyzers group white cells into lymphocytes, mid-sized cells and granulocytes. They suit routine CBC screening.",
          "5-part analyzers separate neutrophils, lymphocytes, monocytes, eosinophils and basophils, giving more detail for hospitals and referral laboratories.",
        ],
      },
      {
        title: "What to check before you buy",
        points: [
          "Samples per hour at your busiest time.",
          "Manual loading or an autoloader.",
          "Sample volume, especially for children and capillary samples.",
          "The number of reagents and the cost of each CBC.",
          "LIS connection and stored results.",
        ],
      },
    ],
    faqs: [
      { q: "What is the price of a hematology analyzer in Bangladesh?", a: "A 3-part analyzer generally costs less than a 5-part analyzer, and an autoloader adds to the price. Tell us how many CBCs you run each day and we will send a quotation." },
      { q: "Which reagents does a hematology analyzer need?", a: "Analyzers use a diluent, a lyse and cleaning solutions, and some 5-part models also need a sheath or other reagents. We supply dedicated reagents for the Spincell series." },
    ],
    reagentGroups: ["hematology"],
  },
  {
    slug: "immunoassay-analyzer",
    singular: "Immunoassay Analyzer",
    plural: "Immunoassay analyzers",
    categories: ["Immunology"],
    lead: "Chemiluminescence (CLIA) and fluorescence (FIA) immunoassay analyzers for thyroid, cardiac, fertility and tumour marker testing in Bangladesh.",
    sections: [
      {
        title: "CLIA or FIA?",
        points: [
          "CLIA (chemiluminescence immunoassay) measures light from a chemical reaction. It suits laboratories that need a wide menu and sensitive quantitative results.",
          "FIA (fluorescence immunoassay) reads a single-use test. It is compact and simple, which suits clinics, emergency rooms and small laboratories.",
        ],
      },
      {
        title: "Questions to answer first",
        points: [
          "Which tests do your doctors request most: thyroid, cardiac, fertility or infection?",
          "Do you run samples in batches or one at a time?",
          "Do you need an open system that accepts different assay types?",
          "How quickly do you need the first result?",
        ],
      },
    ],
    faqs: [
      { q: "What is the price of a CLIA analyzer in Bangladesh?", a: "Price depends on automation, throughput and sample capacity. Compact semi-automated readers cost less than fully automated systems. Contact us for a quotation based on your test menu." },
      { q: "Can these analyzers run thyroid tests?", a: "The CLi-1600 and FLI-100 both have TSH, T3 and T4 tests in our catalogue. For the open Hemogen systems, ask our team which assays are suitable." },
    ],
    reagentGroups: ["thyroid", "cardiac-markers", "tumor-markers", "fertility-hormones", "hepatitis"],
  },
  {
    slug: "electrolyte-analyzer",
    singular: "Electrolyte Analyzer",
    plural: "Electrolyte analyzers",
    categories: ["Electrolyte"],
    lead: "Ion-selective electrode (ISE) analyzers for sodium, potassium, chloride, calcium and pH, for hospitals, ICUs and diagnostic centres in Bangladesh.",
    sections: [
      {
        title: "How to choose an electrolyte analyzer",
        text: "Electrolyte results often guide urgent treatment, so speed and steady performance matter as much as price.",
        points: [
          "Parameters: choose the electrode combination you will report, such as Na/K/Cl or Na/K/Ca/pH.",
          "Sample type: check support for whole blood, serum, plasma and urine.",
          "Workload: an auto loader saves staff time when samples arrive in batches.",
          "Running cost: compare electrode life, reagent packs and daily calibration.",
          "Dialysis centres: look for a dedicated dialysis fluid mode.",
        ],
      },
    ],
    faqs: [
      { q: "What is the price of an electrolyte analyzer in Bangladesh?", a: "Price depends on the electrode combination and whether you need an auto loader. Tell us which parameters you report and we will quote for the right configuration." },
      { q: "Do I need one if my chemistry analyzer has an ISE module?", a: "Not always. A separate analyzer is useful for urgent samples, for whole blood testing and as a backup when the main analyzer is busy." },
    ],
  },
  {
    slug: "coagulation-analyzer",
    singular: "Coagulation Analyzer",
    plural: "Coagulation analyzers",
    categories: ["Coagulation"],
    lead: "Semi-automatic coagulometers for PT, APTT, fibrinogen and factor testing, with coagulation reagents and controls available in Bangladesh.",
    sections: [
      {
        title: "Single channel or multi-channel?",
        points: [
          "A single-channel coagulometer reads one test at a time and suits a small number of PT and APTT requests.",
          "A multi-channel model reads several samples together, which saves time for surgical, cardiac and maternity hospitals.",
        ],
      },
      {
        title: "What to look for",
        points: [
          "Automatic start, which removes stopwatch timing differences.",
          "Enough incubation positions for your batch size.",
          "INR calculation for patients on warfarin.",
          "An open system, so you can choose suitable reagents.",
        ],
      },
    ],
    faqs: [
      { q: "What is the price of a coagulation analyzer in Bangladesh?", a: "The number of channels is the main factor. Send us your daily PT and APTT numbers and we will recommend a model and quote for it." },
      { q: "Do you supply PT and APTT reagents?", a: "Yes. Our Spinreact range includes PT, APTT and D-dimer reagents with a calibrator and controls. Our team can confirm the right ones for your instrument." },
    ],
    reagentGroups: ["coagulation"],
  },
  {
    slug: "hba1c-analyzer",
    singular: "HbA1c Analyzer",
    plural: "HbA1c analyzers",
    categories: ["HPLC (HbA1c)"],
    lead: "HPLC analyzers for HbA1c testing, used to diagnose diabetes and follow long-term glucose control, with columns, eluents and controls supplied in Bangladesh.",
    sections: [
      {
        title: "Why laboratories choose HPLC for HbA1c",
        text: "High-performance liquid chromatography separates hemoglobin into its fractions and measures HbA1c directly. HbA1c reflects average blood glucose over roughly the past two to three months.",
        points: [
          "It shows a chromatogram, so staff can see unusual hemoglobin fractions.",
          "It uses a small amount of whole blood.",
          "It suits diabetes centres and laboratories with regular HbA1c requests.",
        ],
      },
      {
        title: "Other ways to run HbA1c",
        text: "If you run only a few HbA1c tests, a turbidimetric reagent on your chemistry analyzer or a test on a compact FIA or CLIA reader may be more economical. We supply these options too.",
      },
    ],
    faqs: [
      { q: "What is the price of an HbA1c analyzer in Bangladesh?", a: "Compare the instrument price with the cost per test, including the column, eluents, calibrator and controls. Share your monthly HbA1c count and we will quote for both." },
      { q: "Which consumables does an HPLC analyzer need?", a: "It needs eluents, a chromatographic column, a calibrator and quality control material. All are in our catalogue for the HLC-100." },
    ],
    reagentGroups: ["hba1c"],
  },
  {
    slug: "esr-analyzer",
    singular: "ESR Analyzer",
    plural: "ESR analyzers",
    categories: ["ESR Analyzer"],
    lead: "Automatic ESR analyzers based on the Westergren method, for faster and more consistent erythrocyte sedimentation rate testing in Bangladesh.",
    sections: [
      {
        title: "Why automate ESR testing?",
        points: [
          "Results no longer depend on someone reading the tube at the right minute.",
          "Automatic timing and reading free staff for other work.",
          "Temperature correction helps keep results comparable through hot and cool seasons.",
          "Random access lets you add samples as they arrive.",
        ],
      },
      {
        title: "Separate ESR tube or CBC tube?",
        text: "Some analyzers use a dedicated ESR tube. Others read directly from the EDTA tube already taken for the CBC, which means one less tube for the patient and less collection cost.",
      },
    ],
    faqs: [
      { q: "What is the price of an ESR analyzer in Bangladesh?", a: "Price depends on the number of channels and the tube type. Tell us how many ESR tests you run each day for a quotation." },
      { q: "Which method do these analyzers use?", a: "Both models in our range are based on the Westergren method, with results corrected to 18 °C." },
    ],
  },
  {
    slug: "urine-analyzer",
    singular: "Urine Analyzer",
    plural: "Urine analyzers",
    categories: ["Urine Analyzer"],
    lead: "Urine strip analyzers that read and print routine urine chemistry results, for clinics, hospitals and diagnostic centres in Bangladesh.",
    sections: [
      {
        title: "Benefits over reading strips by eye",
        points: [
          "Every strip is read at the same time and under the same light.",
          "Printed and stored results reduce writing errors.",
          "Staff can process batches faster during morning collection.",
        ],
      },
      {
        title: "What to compare",
        points: [
          "Strips per hour and the strip types the reader accepts.",
          "Calibration and daily cleaning steps.",
          "Built-in printer and result memory.",
          "Strip supply and cost per test.",
        ],
      },
    ],
    faqs: [
      { q: "What is the price of a urine analyzer in Bangladesh?", a: "Price depends on the reader and the strips you plan to use with it. Send us your daily urine test count for a quotation." },
      { q: "Does a urine analyzer replace microscopy?", a: "No. A strip reader measures chemical parameters. Cells, casts and crystals still need microscopic examination." },
    ],
  },
  {
    slug: "laboratory-microscope",
    singular: "Laboratory Microscope",
    plural: "Laboratory microscopes",
    categories: ["Microscopy"],
    lead: "Binocular and trinocular biological microscopes for pathology, hematology, microbiology and teaching laboratories in Bangladesh.",
    sections: [
      {
        title: "Binocular or trinocular?",
        points: [
          "A binocular microscope suits everyday slide reading.",
          "A trinocular microscope adds a port for a camera, useful for teaching, reports and second opinions.",
        ],
      },
      {
        title: "Features that matter for routine work",
        points: [
          "Plan objectives, which keep the whole field in focus.",
          "Köhler LED illumination for even light and little heat.",
          "A 100x oil objective for blood films, malaria parasites and bacteria.",
          "Comfortable viewing height and stage controls for long sessions.",
        ],
      },
    ],
    faqs: [
      { q: "What is the price of a laboratory microscope in Bangladesh?", a: "Price depends on the head, objectives and whether you need a camera. Tell us how you will use it and we will quote for a suitable setup." },
      { q: "Can I add a camera?", a: "Choose a trinocular model if you want a dedicated camera port. Our team can advise on a compatible camera." },
    ],
  },
];

export type ReagentGroup = {
  slug: string;
  /** Used as the page heading, e.g. "Thyroid test reagents" */
  title: string;
  short: string;
  lead: string;
  sections: Section[];
  faqs: Faq[];
  match: (item: iReagent) => boolean;
  /** Slugs of equipment types to link to */
  equipmentTypes: string[];
};

const inCategory = (...names: string[]) => (item: iReagent) => names.includes(item.category);
const inSubcategory = (...names: string[]) => (item: iReagent) => names.includes(item.subcategory ?? "");

export const reagentGroups: ReagentGroup[] = [
  {
    slug: "clinical-chemistry",
    title: "Clinical chemistry reagents",
    short: "Clinical chemistry",
    lead: "Spinreact biochemistry reagents for enzymes, substrates, lipids and electrolytes, with controls and calibrators, supplied across Bangladesh.",
    sections: [
      {
        title: "Tests covered",
        points: [
          "Liver: ALT (GPT), AST (GOT), ALP, gamma-GT, bilirubin and albumin.",
          "Kidney: creatinine, urea and uric acid.",
          "Diabetes and lipids: glucose, cholesterol, triglycerides, HDL and LDL.",
          "Heart and muscle: CK-NAC, CK-MB and LDH.",
          "Minerals: calcium, phosphorus, magnesium, iron and zinc.",
        ],
      },
      { title: "Choosing a method", text: "Several tests come in more than one method. Creatinine, for example, is available as a Jaffé or an enzymatic reagent, and glucose as GOD-POD or hexokinase. Check which method your analyzer is programmed for before ordering." },
    ],
    faqs: [
      { q: "Will these reagents work on my analyzer?", a: "Many are general-purpose reagents, but the test must be programmed for your instrument. Send us your analyzer model and test list and we will check." },
      { q: "Do you have dedicated reagents for the Spin analyzers?", a: "Yes. The Spin 360E, Spin 640 Plus and Spin 800 each have their own reagent list." },
    ],
    match: inCategory("Clinical Chemistry"),
    equipmentTypes: ["biochemistry-analyzer", "semi-auto-biochemistry-analyzer"],
  },
  {
    slug: "immunoturbidimetry",
    title: "Turbidimetry and special protein reagents",
    short: "Turbidimetry & proteins",
    lead: "Spinreact turbidimetric reagents for CRP, RF, ASO, D-dimer, ferritin, HbA1c and serum proteins, with calibrators and controls.",
    sections: [
      { title: "Protein tests on a chemistry analyzer", text: "Turbidimetric reagents measure how cloudy a sample becomes when antibodies bind to the target protein. They let a laboratory run special protein tests on a suitable biochemistry analyzer instead of buying a separate instrument." },
      {
        title: "What the range includes",
        points: [
          "Inflammation and rheumatology: CRP, high-sensitivity CRP, RF and ASO.",
          "Kidney: microalbumin, cystatin C and beta-2-microglobulin.",
          "Serum proteins: complement C3 and C4, IgG, transferrin and haptoglobin.",
          "Stool tests: calprotectin and fecal occult blood (FOB).",
        ],
      },
    ],
    faqs: [
      { q: "Do I need a separate calibrator?", a: "Many of these tests have their own calibrator and control, listed on this page. Ask us to include them when we quote for the reagent." },
      { q: "Which analyzers can run turbidimetric tests?", a: "The analyzer must support turbidimetry and have the right wavelengths. Send us your model and we will confirm." },
    ],
    match: inCategory("Immuno Chemistry"),
    equipmentTypes: ["biochemistry-analyzer"],
  },
  {
    slug: "serology",
    title: "Serology reagents",
    short: "Serology",
    lead: "Spinreact slide and latex agglutination reagents for ASO, RF, CRP, syphilis (RPR) and febrile antigen testing in Bangladesh.",
    sections: [
      {
        title: "What the range includes",
        points: [
          "Rheumatoid tests: ASO, RF and CRP latex, and Waaler Rose.",
          "Syphilis screening: RPR carbon.",
          "Febrile antigens: Salmonella (Widal), Brucella and Proteus (Weil-Felix).",
          "Positive and negative controls.",
        ],
      },
      { title: "Complete kit or reagent only?", text: "A complete kit adds items such as controls to the reagent. Reagent-only packs suit laboratories that already have them. Tell us which you need when you request a quote." },
    ],
    faqs: [
      { q: "Do you supply Widal test reagents?", a: "Yes. We list Salmonella Typhi O and H and Paratyphi A, B and C antigens separately, and a febrile kit made up from the antigen list." },
      { q: "Do these tests need an analyzer?", a: "Slide agglutination tests are read by eye, so they do not need an analyzer. Follow the instructions supplied with each reagent." },
    ],
    match: inCategory("Serology"),
    equipmentTypes: [],
  },
  {
    slug: "blood-grouping",
    title: "Blood grouping reagents",
    short: "Blood grouping",
    lead: "Monoclonal anti-A, anti-B, anti-A+B and anti-D reagents, plus Coombs reagent and bovine albumin, for laboratories and blood banks in Bangladesh.",
    sections: [
      {
        title: "What each reagent is for",
        points: [
          "Anti-A, anti-B and anti-A+B identify the ABO group.",
          "Anti-D identifies the Rh(D) type.",
          "Anti-human globulin (Coombs) helps detect antibodies attached to red cells.",
          "Bovine albumin 22% supports antibody detection techniques.",
        ],
      },
      { title: "Storage and quality control", text: "Keep blood grouping reagents at the temperature shown on the label, check the expiry date and test them with known positive and negative cells as your laboratory procedure requires." },
    ],
    faqs: [
      { q: "What is the price of blood grouping reagents in Bangladesh?", a: "Price depends on the reagent and quantity. Use the quote links on this page or call us with your monthly requirement." },
      { q: "Is the anti-D reagent IgG or IgM?", a: "The Spinreact anti-D in our catalogue is a monoclonal IgG + IgM blend." },
    ],
    match: inCategory("Blood Grouping"),
    equipmentTypes: [],
  },
  {
    slug: "coagulation",
    title: "Coagulation reagents",
    short: "Coagulation",
    lead: "Spinreact PT, APTT and D-dimer reagents with coagulation calibrator and controls, for hospitals and diagnostic centres in Bangladesh.",
    sections: [
      {
        title: "What each test shows",
        points: [
          "PT checks the extrinsic pathway and is used to calculate INR.",
          "APTT checks the intrinsic pathway and is often used with heparin treatment.",
          "D-dimer rises when the body breaks down clots.",
        ],
      },
      { title: "Before you order", text: "PT results are converted to INR using the ISI value of the reagent, so update your instrument whenever the lot changes. Run normal and pathological controls to confirm each new lot." },
    ],
    faqs: [
      { q: "Can I use these reagents on my coagulometer?", a: "Open systems can often use different reagents, but settings must be checked. Tell us your model and our engineers will advise." },
      { q: "Do you supply controls?", a: "Yes. Normal and pathological coagulation controls, a coagulation calibrator, and a separate D-dimer calibrator and control are listed on this page." },
    ],
    match: inCategory("Coagulation"),
    equipmentTypes: ["coagulation-analyzer"],
  },
  {
    slug: "hematology",
    title: "Hematology analyzer reagents",
    short: "Hematology",
    lead: "Diluent, lyse, detergent, sheath and cleaning solutions for Spinreact Spincell 3-part and 5-part hematology analyzers.",
    sections: [
      {
        title: "What each reagent does",
        points: [
          "Diluent dilutes the blood so cells can be counted.",
          "Lyse breaks red cells so white cells and hemoglobin can be measured.",
          "Sheath fluid guides cells in single file past the laser.",
          "Detergent and probe cleaner keep the fluid path clear.",
        ],
      },
      { title: "Use the right line for your model", text: "Spincell 3 and Spincell 5 reagents are separate lines. Using the wrong reagent can give wrong counts, so match the pack to your analyzer." },
    ],
    faqs: [
      { q: "Do you supply CBC reagents for other brands?", a: "Our catalogue lists the Spincell lines. Contact us with your analyzer model and we will tell you if we can help." },
      { q: "How much reagent will I need?", a: "It depends on your daily CBC count, start-ups, shutdowns and cleaning cycles. Share your numbers and we will estimate a monthly order." },
    ],
    match: inCategory("Hematology"),
    equipmentTypes: ["hematology-analyzer"],
  },
  {
    slug: "thyroid",
    title: "Thyroid test reagents",
    short: "Thyroid",
    lead: "TSH, T3, T4, free T3, free T4 and thyroid antibody tests for Biotime CLIA and FIA analyzers, supplied in Bangladesh.",
    sections: [
      {
        title: "Tests in the thyroid range",
        points: [
          "TSH (thyroid-stimulating hormone) is usually the first test requested.",
          "Free T3 (FT3) and free T4 (FT4) measure the active hormone.",
          "Total T3 (TT3) and total T4 (TT4) include protein-bound hormone.",
          "TPOAb, Anti-Tg and Tg support further investigation and follow-up.",
        ],
      },
      { title: "Choose by analyzer", text: "Each test is made for one instrument. CLIA tests run on the CLi-1600 and FIA tests on the FLI-100, and they cannot be swapped. Thyroid antibody tests are listed for the CLi-1600." },
    ],
    faqs: [
      { q: "What is the price of a TSH test kit in Bangladesh?", a: "Price depends on the analyzer and the number of tests you order. Use the quote link beside the test and tell us your monthly volume." },
      { q: "Can I use these kits on another brand of analyzer?", a: "No. They are made for the analyzer named in the list. Tell us your instrument if you need a different option." },
    ],
    match: inSubcategory("Thyroid"),
    equipmentTypes: ["immunoassay-analyzer"],
  },
  {
    slug: "cardiac-markers",
    title: "Cardiac marker reagents",
    short: "Cardiac markers",
    lead: "Troponin, CK-MB, myoglobin, D-dimer, BNP and NT-proBNP tests for Biotime CLIA and FIA analyzers in Bangladesh.",
    sections: [
      {
        title: "Tests in the cardiac range",
        points: [
          "Troponin I and troponin T help assess heart muscle injury.",
          "CK-MB and myoglobin are often reported beside troponin.",
          "BNP and NT-proBNP support the assessment of heart failure.",
          "D-dimer helps when a clot is suspected.",
        ],
      },
      { title: "Single tests or combined panels", text: "The FLI-100 range has combined panels that report several cardiac markers from one test, which is useful in emergency rooms. Single tests give more choice when doctors order only one marker." },
    ],
    faqs: [
      { q: "Which sample types can I use?", a: "It varies by test. The FIA list on this page shows whole blood (WB), serum or plasma beside each test." },
      { q: "What is the price of a troponin test kit in Bangladesh?", a: "Price depends on the analyzer, the test and the quantity. Request a quote from the list on this page with your monthly volume." },
    ],
    match: inSubcategory("Cardiac"),
    equipmentTypes: ["immunoassay-analyzer"],
  },
  {
    slug: "tumor-markers",
    title: "Tumour marker reagents",
    short: "Tumour markers",
    lead: "Total PSA, free PSA, CEA and AFP tests for Biotime CLIA and FIA analyzers, plus gastrin-17 and pepsinogen, supplied in Bangladesh.",
    sections: [
      {
        title: "Common markers in the range",
        points: [
          "Total and free PSA: prostate.",
          "AFP: liver and germ cell tumours.",
          "CEA: colorectal and several other cancers.",
          "Pepsinogen I and II (PGI, PGII) and gastrin-17 (G17): stomach lining health.",
        ],
      },
      { title: "Use with care", text: "Tumour markers can rise for reasons other than cancer. They support diagnosis and follow-up and are not a diagnosis on their own. For follow-up, use the same method each time so results can be compared." },
    ],
    faqs: [
      { q: "Which analyzers run PSA, CEA and AFP?", a: "Both the CLi-1600 and the FLI-100 have total PSA, free PSA, CEA and AFP tests. Choose the kit made for your analyzer." },
      { q: "Do you supply other tumour markers?", a: "The tests we currently list are shown on this page. Contact us if you need another marker and we will check availability." },
    ],
    match: inSubcategory("Tumor"),
    equipmentTypes: ["immunoassay-analyzer"],
  },
  {
    slug: "fertility-hormones",
    title: "Fertility and hormone reagents",
    short: "Fertility & hormones",
    lead: "Beta-hCG, FSH, LH, prolactin, estradiol, progesterone, testosterone and AMH tests for Biotime CLIA and FIA analyzers in Bangladesh.",
    sections: [
      {
        title: "Tests in the range",
        points: [
          "Beta-hCG for pregnancy testing and follow-up.",
          "FSH, LH and estradiol (E2) for ovarian function.",
          "AMH for ovarian reserve.",
          "Prolactin (PRL), progesterone (PROG) and testosterone.",
        ],
      },
      { title: "Planning your menu", text: "Hormone levels change with the menstrual cycle and time of day, so record collection details with the result. A combined FSH, LH and PRL test is available for the FLI-100." },
    ],
    faqs: [
      { q: "Do you supply AMH tests in Bangladesh?", a: "Yes. AMH is listed for both the CLi-1600 and the FLI-100." },
      { q: "Can I run these tests in a small clinic?", a: "Yes. The FLI-100 is a compact reader for lower volumes. Our team can help you compare it with the CLi-1600." },
    ],
    match: inSubcategory("Fertility/Infertility", "Hormone"),
    equipmentTypes: ["immunoassay-analyzer"],
  },
  {
    slug: "hepatitis",
    title: "Hepatitis B and C test reagents",
    short: "Hepatitis B & C",
    lead: "HBsAg and HCV fluorescence immunoassay (FIA) tests for the FLI-100 analyzer, for clinics and diagnostic centres in Bangladesh.",
    sections: [
      {
        title: "Tests in the range",
        points: [
          "HBsAg: hepatitis B surface antigen, used to screen for hepatitis B infection.",
          "HCV: used to screen for hepatitis C.",
        ],
      },
      { title: "Screening and confirmation", text: "Reactive screening results should be repeated and confirmed according to national guidelines before they are reported as positive." },
    ],
    faqs: [
      { q: "Which analyzer runs these tests?", a: "They are made for the FLI-100 fluorescence immunoassay analyzer. The list on this page shows the sample type and reading time for each test." },
      { q: "Do you supply syphilis tests?", a: "Yes. RPR carbon is in our serology range." },
    ],
    match: inSubcategory("Infectious Disease"),
    equipmentTypes: ["immunoassay-analyzer"],
  },
  {
    slug: "inflammation-markers",
    title: "Inflammation and infection marker reagents",
    short: "Inflammation markers",
    lead: "CRP, procalcitonin (PCT), SAA and IL-6 tests for Biotime CLIA and FIA analyzers, for hospitals and clinics in Bangladesh.",
    sections: [
      {
        title: "Tests in the range",
        points: [
          "CRP: a general marker of inflammation.",
          "PCT (procalcitonin): used when serious bacterial infection or sepsis is suspected.",
          "SAA: an early marker that is often read with CRP.",
          "IL-6: rises early in severe inflammation.",
        ],
      },
      { title: "Other ways to run CRP", text: "We also supply CRP as a turbidimetric reagent for chemistry analyzers and as a latex slide test. The best choice depends on your volume and instruments." },
    ],
    faqs: [
      { q: "What is the price of a CRP or PCT test in Bangladesh?", a: "Price depends on the method, analyzer and quantity. Request a quote beside the test you need." },
      { q: "Is there a combined CRP and SAA test?", a: "Yes. A 2 in 1 CRP/SAA test is listed for the FLI-100." },
    ],
    match: inSubcategory("Inflammation", "Infection"),
    equipmentTypes: ["immunoassay-analyzer"],
  },
  {
    slug: "hba1c",
    title: "HbA1c reagents",
    short: "HbA1c",
    lead: "HbA1c reagents, calibrators, controls and HPLC consumables for chemistry, HPLC, CLIA and FIA analyzers in Bangladesh.",
    sections: [
      {
        title: "Four ways to measure HbA1c",
        points: [
          "HPLC on the HLC-100, for laboratories with regular HbA1c requests.",
          "Turbidimetric reagent on a suitable chemistry analyzer.",
          "CLIA on the CLi-1600.",
          "FIA on the FLI-100, for clinics and small volumes.",
        ],
      },
      { title: "Compare the cost per test", text: "Include the calibrator, controls and, for HPLC, the eluents and column. A cheaper kit can cost more per patient if you use only part of it before it expires." },
    ],
    faqs: [
      { q: "What is the price of HbA1c reagent in Bangladesh?", a: "Price depends on the method and your monthly volume. Tell us your analyzer and test count and we will compare the options for you." },
      { q: "Which sample does HbA1c need?", a: "HbA1c is measured from whole blood, normally collected in an EDTA tube. Check the instructions for your method." },
    ],
    match: (item) => item.category === "Hlc-100" || /hba1c|glycated/i.test(item.name),
    equipmentTypes: ["hba1c-analyzer", "biochemistry-analyzer", "immunoassay-analyzer"],
  },
];

/** Extra wording for a brand page. Brands without an entry still get a page from the catalogue. */
export const brandContent: Record<string, { role: string; sections: Section[]; faqs: Faq[] }> = {
  Spinreact: {
    role: "distributor",
    sections: [
      { title: "Spinreact in Bangladesh since 1989", text: "Our partnership with Spinreact began in 1989. We supply its clinical chemistry and hematology analyzers together with the reagents, controls and calibrators they use, so your laboratory has one contact for the instrument and its supplies." },
    ],
    faqs: [
      { q: "Who supplies Spinreact in Bangladesh?", a: "Rajanigandha International has represented Spinreact in Bangladesh since 1989, from its head office at 73 Kakrail, Dhaka." },
      { q: "Which Spinreact reagents do you supply?", a: "Clinical chemistry, turbidimetry, serology, blood grouping, coagulation and hematology reagents, plus dedicated lines for the Spin and Spincell analyzers." },
    ],
  },
  Microlab: {
    role: "distributor",
    sections: [{ title: "Practical instruments for growing laboratories", text: "The Microlab instruments we supply cover semi-automatic biochemistry, coagulation and electrolytes. They suit clinics and diagnostic centres that want essential tests in-house without a large instrument." }],
    faqs: [{ q: "Who supplies Microlab analyzers in Bangladesh?", a: "Rajanigandha International has been a Microlab partner since 2008 and supplies the models listed on this page." }],
  },
  Jokoh: {
    role: "supplier",
    sections: [{ title: "Japanese electrolyte testing", text: "We supply the Jokoh IoNEX electrolyte analyzer, with or without an auto loader, and its calibrators and solutions. A dedicated dialysis fluid mode makes it useful for dialysis centres as well as hospital laboratories." }],
    faqs: [{ q: "Do you supply IoNEX calibrators and solutions?", a: "Yes. Calibrators, washing solution and urine diluent for the IoNEX are in our reagent catalogue." }],
  },
  Edif: {
    role: "supplier",
    sections: [{ title: "Italian clinical chemistry", text: "We supply the Edif Pulsar 250, a fully automatic clinical chemistry analyzer for laboratories moving up from semi-automatic testing or adding a second instrument." }],
    faqs: [{ q: "Is the Pulsar 250 available in Bangladesh?", a: "Yes. Contact us for the current price, delivery time and reagent options." }],
  },
  Biotime: {
    role: "supplier",
    sections: [{ title: "Immunoassay and HbA1c testing", text: "Our Biotime range covers the CLi-1600 chemiluminescence analyzer and the HLC-100 HPLC analyzer for HbA1c, along with test kits for thyroid, cardiac, tumour, fertility and inflammation markers." }],
    faqs: [{ q: "Which analyzers use Biotime reagents?", a: "In our range, the Biotime CLi-1600 and HLC-100 and the Hemogen FLI-100 all use Biotime reagents. Each analyzer has its own reagent list." }, { q: "Do you supply Biotime test kits as well as analyzers?", a: "Yes. The CLIA, FIA and HPLC reagent lists are linked from this page, and each item has a quote link." }],
  },
  Motic: {
    role: "supplier",
    sections: [{ title: "Microscopes for daily laboratory work", text: "We supply the Motic Panthera C2 in binocular and trinocular versions. Choose the trinocular model if you want to add a camera for teaching, reporting or sharing images." }],
    faqs: [{ q: "Which Motic microscopes do you supply?", a: "The Panthera C2 binocular and trinocular models are in our catalogue. Ask us about other Motic models." }],
  },
  Hemogen: {
    role: "supplier",
    sections: [{ title: "Immunoassay analyzers for different workloads", text: "The Hemogen range runs from a portable fluorescence reader to fully automated, open chemiluminescence systems. Compare the models on this page by throughput, sample capacity and assay type." }],
    faqs: [{ q: "Which reagents does the Hemogen FLI-100 use?", a: "The FLI-100 uses Biotime fluorescence immunoassay (FIA) test kits, which we also supply. The full list is linked from this page." }, { q: "What is the difference between the Hemogen i1000 and i2000?", a: "Both are fully automated CLIA analyzers. The i2000 has the higher throughput and also supports ABEI assays. See each product page for full specifications." }],
  },
  "Parsian Teb Zaman": {
    role: "supplier",
    sections: [{ title: "Automatic ESR testing", text: "We supply two Parsian Teb Zaman ESR analyzers. Sedimex is a random-access ESR analyzer, while Sediman reads ESR directly from the CBC tube, so no separate ESR sample is needed." }],
    faqs: [{ q: "Which ESR analyzer should I choose?", a: "Choose Sediman if you want to use the CBC tube. Ask our team to compare channels, tubes and running cost for your daily volume." }],
  },
};

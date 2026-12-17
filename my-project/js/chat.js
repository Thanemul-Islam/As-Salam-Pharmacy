/* As-Salam Pharmacy — website assistant (English / Español / বাংলা)

   A small rule-based assistant: it matches keywords in the visitor's question to a fixed set of answers that come
   straight from this website (hours, refills, insurance, services …). It runs entirely in the browser — no server,
   no AI model, nothing is sent anywhere — so it can only say what is written below. Anything it can't answer, or
   anything medical, is handed to the pharmacists (phone number + call button).

   To change an answer: edit the INTENTS list. Each intent has
     kw   – keywords that trigger it (English, Spanish, Bengali; accents ignored; "word!" = whole word only)
     w    – weight (higher wins; emergencies are 10)
     a    – the reply in each language ({status} is replaced with today's open/closed status)
     acts – buttons shown under the reply (see ACT)
*/
(function () {
  "use strict";

  var PHONE = "(718) 291-0717";
  var PHONE_HREF = "tel:+17182910717";
  var EMAIL = "assalamrxstore@gmail.com";
  var MAPS =
    "https://www.google.com/maps/dir//147-26+Hillside+Ave.,+Jamaica,+NY+11435/@40.7058539,-73.8910078,12z/data=!4m8!4m7!1m0!1m5!1m1!1s0x89c260c36391d265:0xb47c919df1a0b2c8!2m2!1d-73.8086309!2d40.7059049";

  function lang() {
    return (window.I18N && window.I18N.lang()) || "en";
  }
  function pick(o) {
    var v = o[lang()];
    return v === undefined ? o.en : v;
  }

  /* ---------- interface text ---------- */
  var UI = {
    title: { en: "As-Salam Assistant", es: "Asistente de As-Salam", bn: "As-Salam সহকারী" },
    sub: {
      en: "Instant answers · not a substitute for a pharmacist",
      es: "Respuestas al instante · no reemplaza a un farmacéutico",
      bn: "তাৎক্ষণিক উত্তর · ফার্মাসিস্টের বিকল্প নয়",
    },
    launch: { en: "Ask us", es: "Pregúntenos", bn: "জিজ্ঞেস করুন" },
    open: { en: "Open chat assistant", es: "Abrir el asistente", bn: "সহকারী খুলুন" },
    close: { en: "Close chat", es: "Cerrar chat", bn: "চ্যাট বন্ধ করুন" },
    clear: { en: "Start over", es: "Empezar de nuevo", bn: "নতুন করে শুরু করুন" },
    ph: { en: "Type your question…", es: "Escriba su pregunta…", bn: "আপনার প্রশ্ন লিখুন…" },
    send: { en: "Send", es: "Enviar", bn: "পাঠান" },
    foot: {
      en: "Automated assistant. For medical advice call us. Emergency? Dial 911.",
      es: "Asistente automático. Para consejos médicos, llámenos. ¿Emergencia? Marque 911.",
      bn: "স্বয়ংক্রিয় সহকারী। চিকিৎসা পরামর্শের জন্য আমাদের কল করুন। জরুরি? 911-এ কল করুন।",
    },
    welcome: {
      en: "Assalamu alaykum! I'm the As-Salam virtual assistant. I can answer quick questions about our hours, refills, insurance, services and more. For medical advice, please talk to one of our pharmacists.",
      es: "¡Assalamu alaykum! Soy el asistente virtual de As-Salam. Puedo responder preguntas rápidas sobre nuestro horario, resurtidos, seguros, servicios y más. Para consejos médicos, hable con uno de nuestros farmacéuticos.",
      bn: "আসসালামু আলাইকুম! আমি As-Salam-এর ভার্চুয়াল সহকারী। আমাদের খোলার সময়, রিফিল, ইনস্যুরেন্স, সেবা ইত্যাদি নিয়ে দ্রুত প্রশ্নের উত্তর দিতে পারি। চিকিৎসা-সংক্রান্ত পরামর্শের জন্য অনুগ্রহ করে আমাদের ফার্মাসিস্টের সঙ্গে কথা বলুন।",
    },
    fallback: {
      en: "I'm not sure I understood that. I can help with our hours, location, refills, insurance, delivery, services and more — or call us at " + PHONE + " and a team member will help.",
      es: "No estoy seguro de haber entendido. Puedo ayudarle con nuestro horario, ubicación, resurtidos, seguros, entrega, servicios y más, o llámenos al " + PHONE + " y un miembro del equipo le ayudará.",
      bn: "আমি ঠিক বুঝতে পারিনি। খোলার সময়, ঠিকানা, রিফিল, ইনস্যুরেন্স, ডেলিভারি, সেবা ইত্যাদি বিষয়ে সাহায্য করতে পারি — অথবা " + PHONE + " নম্বরে কল করুন, আমাদের একজন সদস্য সাহায্য করবেন।",
    },
  };

  /* ---------- quick questions ---------- */
  var CHIPS = [
    { id: "hours", t: { en: "Opening hours", es: "Horario", bn: "খোলার সময়" } },
    { id: "refill", t: { en: "Refill a prescription", es: "Resurtir una receta", bn: "প্রেসক্রিপশন রিফিল" } },
    { id: "insurance", t: { en: "Insurance", es: "Seguros", bn: "ইনস্যুরেন্স" } },
    { id: "delivery", t: { en: "Delivery", es: "Entrega", bn: "ডেলিভারি" } },
    { id: "services", t: { en: "Our services", es: "Servicios", bn: "আমাদের সেবা" } },
    { id: "pill", t: { en: "Identify a pill", es: "Identificar pastilla", bn: "ট্যাবলেট শনাক্ত" } },
    { id: "location", t: { en: "Where are you?", es: "¿Dónde están?", bn: "আপনারা কোথায়?" } },
  ];

  /* ---------- buttons under replies ---------- */
  var ACT = {
    call: { i: "ri-phone-fill", href: PHONE_HREF, t: { en: "Call " + PHONE, es: "Llamar " + PHONE, bn: "কল করুন " + PHONE } },
    email: { i: "ri-mail-fill", href: "mailto:" + EMAIL, t: { en: "Email us", es: "Escríbanos", bn: "ইমেইল করুন" } },
    map: { i: "ri-map-pin-2-fill", href: MAPS, ext: 1, t: { en: "Get directions", es: "Cómo llegar", bn: "দিকনির্দেশ" } },
    refill: { i: "ri-capsule-fill", href: "refill.html", t: { en: "Request a refill", es: "Solicitar resurtido", bn: "রিফিলের অনুরোধ" } },
    pill: { i: "ri-search-eye-line", href: "pill.html", t: { en: "Pill Identifier", es: "Identificador de pastillas", bn: "ট্যাবলেট শনাক্তকারী" } },
    services: { i: "ri-heart-pulse-line", href: "services.html", t: { en: "All services", es: "Todos los servicios", bn: "সব সেবা" } },
    robot: { i: "ri-robot-2-line", href: "robot.html", t: { en: "Our pharmacy robot", es: "Nuestro robot de farmacia", bn: "আমাদের ফার্মেসি রোবট" } },
    about: { i: "ri-team-line", href: "team.html", t: { en: "Meet the team", es: "Conozca al equipo", bn: "টিমের সঙ্গে পরিচিত হোন" } },
    hours: { i: "ri-time-line", href: "#footer-el", t: { en: "See opening hours", es: "Ver el horario", bn: "খোলার সময় দেখুন" } },
    c911: { i: "ri-alarm-warning-fill", href: "tel:911", t: { en: "Call 911", es: "Llamar al 911", bn: "911-এ কল করুন" } },
    poison: { i: "ri-first-aid-kit-fill", href: "tel:+18002221222", t: { en: "Poison Help 1-800-222-1222", es: "Poison Help 1-800-222-1222", bn: "Poison Help 1-800-222-1222" } },
  };

  /* ---------- the knowledge base ---------- */
  var INTENTS = [
    {
      id: "emergency",
      w: 10,
      kw: ["emergency", "poison", "overdos", "swallowed", "cant breathe", "chest pain", "suicid", "bleeding heavily", "unconscious", "911", "emergencia", "envenen", "sobredosis", "me trague", "no puedo respirar", "dolor de pecho", "জরুরি", "বিষ", "ওভারডোজ", "গিলে ফেল", "শ্বাস নিতে পারছি না"],
      a: {
        en: "If this is an emergency, call 911 right now. If someone may have swallowed something harmful or taken too much of a medicine, call Poison Help at 1-800-222-1222 (free, 24/7).",
        es: "Si es una emergencia, llame al 911 ahora mismo. Si alguien pudo haber ingerido algo dañino o tomado demasiado de un medicamento, llame a Poison Help al 1-800-222-1222 (gratis, las 24 horas).",
        bn: "এটি জরুরি অবস্থা হলে এখনই 911-এ কল করুন। কেউ ক্ষতিকর কিছু খেয়ে ফেললে বা অতিরিক্ত ওষুধ খেলে Poison Help-এ 1-800-222-1222 নম্বরে কল করুন (বিনামূল্যে, ২৪ ঘণ্টা)।",
      },
      acts: ["c911", "poison"],
    },
    {
      id: "medical",
      w: 4,
      kw: ["dose", "dosage", "side effect", "interact", "can i take", "safe to take", "should i take", "how much should", "pregnan", "allerg", "symptom", "diagnos", "mg!", "how many times", "with food", "alcohol", "dosis", "efectos secundarios", "interaccion", "puedo tomar", "embaraz", "alergi", "sintoma", "ডোজ", "পার্শ্বপ্রতিক্রিয়া", "গর্ভ", "অ্যালার্জি", "উপসর্গ", "খেতে পারব"],
      a: {
        en: "I can't give medical advice — that's for our pharmacists. They can help with doses, side effects and interactions. Please call us during opening hours, or ask at the counter.",
        es: "No puedo dar consejos médicos; eso corresponde a nuestros farmacéuticos, quienes pueden ayudarle con dosis, efectos secundarios e interacciones. Llámenos durante el horario de atención o pregunte en el mostrador.",
        bn: "আমি চিকিৎসা-সংক্রান্ত পরামর্শ দিতে পারি না — সেটি আমাদের ফার্মাসিস্টদের কাজ। ডোজ, পার্শ্বপ্রতিক্রিয়া ও ওষুধের পারস্পরিক প্রভাব নিয়ে তারা সাহায্য করতে পারবেন। খোলা থাকার সময় কল করুন, অথবা কাউন্টারে জিজ্ঞেস করুন।",
      },
      acts: ["call"],
    },
    {
      id: "autorefill",
      w: 3,
      kw: ["auto refill", "auto-refill", "autorefill", "auto", "automatic", "automatico", "অটো", "স্বয়ংক্রিয়"],
      a: {
        en: "Our auto-refill program refills your prescriptions automatically when they're due, so you never miss a dose. Choose “Automatic Refill” on the refill form, or ask us at the counter.",
        es: "Con nuestro programa de resurtido automático, resurtimos sus recetas automáticamente cuando corresponde, para que nunca olvide una dosis. Elija “Resurtido automático” en el formulario o pregúntenos en el mostrador.",
        bn: "আমাদের অটো-রিফিল প্রোগ্রামে সময় হলেই আপনার প্রেসক্রিপশন স্বয়ংক্রিয়ভাবে রিফিল হয়, তাই কোনো ডোজ বাদ পড়ে না। রিফিল ফর্মে “অটোমেটিক রিফিল” বেছে নিন, অথবা কাউন্টারে আমাদের জিজ্ঞেস করুন।",
      },
      acts: ["refill"],
    },
    {
      id: "refill",
      w: 2,
      kw: ["refill", "refil", "renew", "re-fill", "resurt", "renovar", "রিফিল", "রিনিউ"],
      a: {
        en: "You can request a refill online in about a minute — you'll need your name, phone number, date of birth and the medications. We'll let you know when it's ready for pickup.",
        es: "Puede solicitar un resurtido en línea en cerca de un minuto: necesitará su nombre, teléfono, fecha de nacimiento y los medicamentos. Le avisaremos cuando esté listo para recoger.",
        bn: "আপনি প্রায় এক মিনিটে অনলাইনে রিফিলের অনুরোধ করতে পারেন — আপনার নাম, ফোন নম্বর, জন্ম তারিখ ও ওষুধের নাম লাগবে। পিকআপের জন্য তৈরি হলে আমরা আপনাকে জানাব।",
      },
      acts: ["refill", "call"],
    },
    {
      id: "transfer",
      w: 2,
      kw: ["transfer", "switch pharmacy", "move my prescription", "change pharmacy", "transferir", "cambiar de farmacia", "ট্রান্সফার", "স্থানান্তর"],
      a: {
        en: "Transferring is easy: call or visit with your current pharmacy's name and details and we'll handle the rest — we'll also coordinate with your doctor if needed.",
        es: "Transferir es fácil: llámenos o visítenos con el nombre y los datos de su farmacia actual y nosotros nos encargamos del resto; si es necesario, también nos coordinamos con su médico.",
        bn: "ট্রান্সফার খুব সহজ: আপনার বর্তমান ফার্মেসির নাম ও তথ্য নিয়ে আমাদের কল করুন বা চলে আসুন, বাকিটা আমরা সামলে নেব — প্রয়োজনে আপনার ডাক্তারের সঙ্গেও যোগাযোগ করব।",
      },
      acts: ["call"],
    },
    {
      id: "insurance",
      w: 2,
      kw: ["insurance", "insured", "accept", "medicaid", "medicare", "caremark", "coverage", "covered", "copay", "plan", "healthfirst", "fidelis", "bcbs", "blue cross", "seguro", "cobertura", "aceptan", "ইনস্যুরেন্স", "বীমা", "মেডিকেড", "মেডিকেয়ার", "কভারেজ"],
      a: {
        en: "We accept Medicaid, Medicare, CVS Caremark (including Metropolus, Affinity, Healthfirst, Fidelis, Blue Cross Blue Shield and more) and most private plans. A Metropolis insurance representative is available some days — call to check if she's in. Please call to confirm your coverage.",
        es: "Aceptamos Medicaid, Medicare, CVS Caremark (incluidos Metropolus, Affinity, Healthfirst, Fidelis, Blue Cross Blue Shield y más) y la mayoría de los planes privados. Contamos con una representante de seguros de Metropolis; llame para saber si está hoy. Llámenos para confirmar su cobertura.",
        bn: "আমরা Medicaid, Medicare, CVS Caremark (Metropolus, Affinity, Healthfirst, Fidelis, Blue Cross Blue Shield ইত্যাদিসহ) এবং বেশিরভাগ প্রাইভেট প্ল্যান গ্রহণ করি। Metropolis-এর একজন ইনস্যুরেন্স প্রতিনিধি আছেন — তিনি আজ আছেন কি না জানতে কল করুন। কভারেজ নিশ্চিত করতে আমাদের কল করুন।",
      },
      acts: ["call"],
    },
    {
      id: "delivery",
      w: 2,
      kw: ["deliver", "drop off", "bring to my", "entrega", "domicilio", "envian", "ডেলিভারি", "পৌঁছে"],
      a: {
        en: "Yes — during opening hours we offer walking-distance delivery for emergencies, and we also provide delivery for after-hours needs. Please call to confirm delivery is available for your location.",
        es: "Sí: durante nuestro horario ofrecemos entrega a corta distancia a pie para emergencias, y también entrega para necesidades fuera de horario. Llámenos para confirmar si hay entrega en su zona.",
        bn: "হ্যাঁ — খোলা থাকার সময় জরুরি প্রয়োজনে আমরা হেঁটে যাওয়ার দূরত্বের মধ্যে ডেলিভারি দিই, আর অফিস সময়ের বাইরের প্রয়োজনেও ডেলিভারির ব্যবস্থা আছে। আপনার এলাকায় পাওয়া যাবে কি না নিশ্চিত হতে কল করুন।",
      },
      acts: ["call"],
    },
    {
      id: "vaccines",
      w: 2,
      kw: ["vaccin", "shot", "umrah", "flu", "immuniz", "vacuna", "inyeccion", "টিকা", "ভ্যাকসিন", "উমরাহ", "ওমরাহ"],
      a: {
        en: "We're working on offering the required vaccinations, including those for Umrah, and keeping you up to date. Please call us to ask what's available right now.",
        es: "Estamos trabajando para ofrecer las vacunas requeridas, incluidas las de Umrah, y mantenerle al día. Llámenos para preguntar qué hay disponible en este momento.",
        bn: "আমরা উমরাহর জন্য প্রয়োজনীয় টিকাসহ সব আবশ্যক টিকা দেওয়ার ব্যবস্থা করছি। এখন কী কী পাওয়া যাচ্ছে তা জানতে অনুগ্রহ করে আমাদের কল করুন।",
      },
      acts: ["call"],
    },
    {
      id: "services",
      w: 2,
      kw: ["services", "what do you offer", "what do you do", "offer", "products", "sell", "servicios", "ofrecen", "productos", "vender", "সেবা", "কী কী", "পণ্য"],
      a: {
        en: "We offer: prescriptions & patient counseling, med synchronization, vaccinations (in progress), halal vitamins, a health & wellness store, Bengali & everyday groceries, OTC Network cards, Placid money transfer, phone bill payments, DMV vision tests, printing, fax, and insurance help.",
        es: "Ofrecemos: recetas y orientación al paciente, sincronización de resurtidos, vacunas (en proceso), vitaminas halal, tienda de salud y bienestar, abarrotes bengalíes y de uso diario, tarjetas OTC Network, envío de dinero con Placid, pago de facturas de teléfono, exámenes de la vista del DMV, impresión, fax y ayuda con seguros.",
        bn: "আমাদের সেবাগুলো: প্রেসক্রিপশন ও রোগী পরামর্শ, মেড সিঙ্ক্রোনাইজেশন, টিকা (প্রক্রিয়াধীন), হালাল ভিটামিন, স্বাস্থ্য ও সুস্থতা স্টোর, বাঙালি ও নিত্যপ্রয়োজনীয় মুদি পণ্য, OTC Network কার্ড, Placid মানি ট্রান্সফার, ফোন বিল পরিশোধ, DMV দৃষ্টি পরীক্ষা, প্রিন্টিং, ফ্যাক্স এবং ইনস্যুরেন্স সহায়তা।",
      },
      acts: ["services"],
    },
    {
      id: "languages",
      w: 2,
      kw: ["language", "speak", "bengali", "bangla", "urdu", "hindi", "spanish", "english", "translator", "idioma", "hablan", "habla", "ভাষা", "কথা বলেন", "উর্দু", "হিন্দি"],
      a: {
        en: "Our team speaks English, Bengali, Urdu and Hindi right at the counter. This website is also available in English, Spanish and Bengali — use the language button at the top.",
        es: "Nuestro equipo habla inglés, bengalí, urdu e hindi directamente en el mostrador. Este sitio web también está disponible en inglés, español y bengalí: use el botón de idioma en la parte superior.",
        bn: "আমাদের টিম কাউন্টারেই ইংরেজি, বাংলা, উর্দু ও হিন্দিতে কথা বলে। এই ওয়েবসাইটও ইংরেজি, স্প্যানিশ ও বাংলায় পাওয়া যায় — উপরের ভাষা বাটনটি ব্যবহার করুন।",
      },
      acts: [],
    },
    {
      id: "pill",
      w: 2,
      kw: ["pill", "identify", "imprint", "capsule", "tablet", "unknown medication", "pastilla", "identificar", "capsula", "tableta", "ট্যাবলেট", "ক্যাপসুল", "শনাক্ত", "চিনব"],
      a: {
        en: "To identify a pill, look at its imprint (letters/numbers), color and shape. Our Pill Identifier page walks you through it — and our pharmacists are happy to double-check any pill. Never take a medication you can't confirm.",
        es: "Para identificar una pastilla, fíjese en su marca grabada (letras/números), color y forma. Nuestra página Identificador de pastillas le guía paso a paso, y nuestros farmacéuticos con gusto verifican cualquier pastilla. Nunca tome un medicamento que no pueda confirmar.",
        bn: "ট্যাবলেট শনাক্ত করতে এর ছাপ (অক্ষর/সংখ্যা), রং ও আকার দেখুন। আমাদের ট্যাবলেট শনাক্তকারী পেজে ধাপে ধাপে দেখানো আছে — আর আমাদের ফার্মাসিস্টরা যেকোনো ট্যাবলেট যাচাই করে দিতে খুশি। নিশ্চিত না হয়ে কোনো ওষুধ খাবেন না।",
      },
      acts: ["pill", "call"],
    },
    {
      id: "robot",
      w: 3,
      kw: ["robot", "parata", "machine", "maquina", "রোবট", "মেশিন"],
      a: {
        en: "We use the Parata Max 2, an automated vial-filling robot. It counts, fills, caps, labels and sorts prescriptions, and a camera images each vial before capping. Our pharmacists still review every prescription, and the robot gives them more time to talk with you.",
        es: "Usamos el Parata Max 2, un robot automático que llena los frascos. Cuenta, llena, tapa, etiqueta y clasifica las recetas, y una cámara toma imágenes de cada frasco antes de taparlo. Nuestros farmacéuticos siguen revisando cada receta y el robot les deja más tiempo para hablar con usted.",
        bn: "আমরা Parata Max 2 ব্যবহার করি — একটি স্বয়ংক্রিয় ভায়াল-ফিলিং রোবট। এটি প্রেসক্রিপশন গোনে, ভরে, ঢাকনা লাগায়, লেবেল দেয় ও সাজায়, আর ঢাকনা লাগানোর আগে ক্যামেরা প্রতিটি ভায়ালের ছবি তোলে। আমাদের ফার্মাসিস্টরা এখনও প্রতিটি প্রেসক্রিপশন দেখেন, আর রোবটের কারণে আপনার সঙ্গে কথা বলার সময় বেশি পান।",
      },
      acts: ["robot", "call"],
    },
    {
      id: "dmv",
      w: 2,
      kw: ["dmv", "vision", "eye test", "eye exam", "license", "driver", "vista", "licencia", "conducir", "দৃষ্টি", "লাইসেন্স", "চোখ"],
      a: {
        en: "Yes — we offer quick, certified DMV vision screenings to help you renew your license without delays. Call to confirm availability.",
        es: "Sí: ofrecemos exámenes de la vista del DMV rápidos y certificados para que renueve su licencia sin demoras. Llame para confirmar disponibilidad.",
        bn: "হ্যাঁ — লাইসেন্স নবায়নে যাতে দেরি না হয়, সেজন্য আমরা দ্রুত ও সনদপ্রাপ্ত DMV দৃষ্টি পরীক্ষা করি। পাওয়া যাবে কি না নিশ্চিত হতে কল করুন।",
      },
      acts: ["call"],
    },
    {
      id: "money",
      w: 3,
      kw: ["money transfer", "send money", "receive money", "placid", "remittance", "wire", "envio de dinero", "enviar dinero", "remesa", "giro", "মানি", "টাকা পাঠ", "রেমিট্যান্স"],
      a: {
        en: "We offer Placid Money Transfer — send and receive money securely, with fast, reliable and cost-effective international transactions.",
        es: "Ofrecemos Placid Money Transfer: envíe y reciba dinero de forma segura, con transacciones internacionales rápidas, confiables y económicas.",
        bn: "আমরা Placid Money Transfer সেবা দিই — নিরাপদে টাকা পাঠান ও গ্রহণ করুন, আন্তর্জাতিক লেনদেন দ্রুত, নির্ভরযোগ্য ও সাশ্রয়ী।",
      },
      acts: ["call"],
    },
    {
      id: "fax",
      w: 2,
      kw: ["fax", "print", "copy", "copies", "scan", "imprimir", "impresion", "fotocopia", "ফ্যাক্স", "প্রিন্ট", "ফটোকপি"],
      a: {
        en: "Fax: send and receive faxes for $1 a page. Printing: fast and affordable for all your printing needs.",
        es: "Fax: envíe y reciba faxes a $1 por página. Impresión: rápida y económica para todas sus necesidades.",
        bn: "ফ্যাক্স: প্রতি পৃষ্ঠা $1-এ ফ্যাক্স পাঠান ও গ্রহণ করুন। প্রিন্টিং: আপনার সব প্রিন্টিং প্রয়োজনের জন্য দ্রুত ও সাশ্রয়ী।",
      },
      acts: ["call"],
    },
    {
      id: "grocery",
      w: 2,
      kw: ["grocery", "groceries", "dairy", "food", "rice", "abarrotes", "comida", "lacteos", "মুদি", "গ্রোসারি", "খাবার", "দুধ"],
      a: {
        en: "Our grocery section has everyday essentials, fresh dairy products and a wide selection of Bengali grocery items — plus health products and household items.",
        es: "Nuestra sección de abarrotes ofrece artículos esenciales, lácteos frescos y una amplia selección de productos bengalíes, además de productos de salud y artículos para el hogar.",
        bn: "আমাদের মুদি বিভাগে নিত্যপ্রয়োজনীয় সামগ্রী, তাজা দুগ্ধজাত পণ্য ও বাঙালি মুদি পণ্যের বিশাল সংগ্রহ আছে — সঙ্গে স্বাস্থ্য পণ্য ও গৃহস্থালি সামগ্রীও।",
      },
      acts: ["services"],
    },
    {
      id: "vitamins",
      w: 2,
      kw: ["vitamin", "supplement", "halal", "vitamina", "suplemento", "ভিটামিন", "হালাল", "সাপ্লিমেন্ট"],
      a: {
        en: "We carry a selection of high-quality Halal-certified vitamins and supplements to support your health while meeting your dietary needs.",
        es: "Contamos con una selección de vitaminas y suplementos de alta calidad con certificación halal para apoyar su salud y respetar sus necesidades alimentarias.",
        bn: "আপনার স্বাস্থ্য সুরক্ষা ও খাদ্যাভ্যাসের চাহিদা পূরণে আমাদের কাছে উচ্চমানের হালাল-সনদপ্রাপ্ত ভিটামিন ও সাপ্লিমেন্ট আছে।",
      },
      acts: ["services"],
    },
    {
      id: "otc",
      w: 2,
      kw: ["otc", "network card", "over the counter", "over-the-counter", "tarjeta", "ওটিসি", "নেটওয়ার্ক কার্ড"],
      a: {
        en: "Yes, we accept OTC Network cards, making it easier to buy eligible over-the-counter medications and health essentials.",
        es: "Sí, aceptamos tarjetas OTC Network, lo que facilita comprar medicamentos de venta libre elegibles y artículos esenciales de salud.",
        bn: "হ্যাঁ, আমরা OTC Network কার্ড গ্রহণ করি, ফলে যোগ্য ওভার-দ্য-কাউন্টার ওষুধ ও স্বাস্থ্য সামগ্রী কেনা সহজ হয়।",
      },
      acts: ["call"],
    },
    {
      id: "phonebill",
      w: 2,
      kw: ["phone bill", "pay bill", "bill pay", "bill", "lycamobile", "lyca", "ultra mobile", "simple mobile", "carrier", "factura", "ফোন বিল", "বিল"],
      a: {
        en: "You can pay your phone bill at our pharmacy — we support multiple carriers, including Lycamobile, Ultra Mobile, Simple Mobile and more.",
        es: "Puede pagar su factura de teléfono en nuestra farmacia; aceptamos varias compañías, incluidas Lycamobile, Ultra Mobile, Simple Mobile y más.",
        bn: "আমাদের ফার্মেসিতে ফোন বিল পরিশোধ করতে পারেন — Lycamobile, Ultra Mobile, Simple Mobile-সহ বিভিন্ন ক্যারিয়ার আমরা সমর্থন করি।",
      },
      acts: ["call"],
    },
    {
      id: "medsync",
      w: 2,
      kw: ["sync", "synchron", "med sync", "sincroniz", "সিঙ্ক"],
      a: {
        en: "Med sync: we synchronize your refills so you receive all your medications at the same time each month — much easier to manage.",
        es: "Sincronización: sincronizamos sus resurtidos para que reciba todos sus medicamentos al mismo tiempo cada mes, mucho más fácil de manejar.",
        bn: "মেড সিঙ্ক: আমরা আপনার রিফিল একসাথে সিঙ্ক করি, যাতে প্রতি মাসে সব ওষুধ একই সময়ে পান — সামলানো অনেক সহজ।",
      },
      acts: ["refill"],
    },
    {
      id: "team",
      w: 2,
      kw: ["pharmacist", "who!", "owner", "staff", "team", "manager", "technician", "ptcb", "certified", "associate", "nahar", "nazmul", "naz!", "asif", "monzur", "thanem", "farmaceutico", "equipo", "dueno", "propietario", "ফার্মাসিস্ট", "টিম", "মালিক", "ম্যানেজার"],
      a: {
        en: "Our team: Nazmul (Naz) — Supervising Pharmacist / Owner; Asif Ahmed — Manager (PTCB certified); Sayada Nahar — Pharmacy Associate; Malea, Jahid and Thanem — Pharmacy Technicians (PTCB certified); Monzur — Front-End Manager; Tajwar, Salam and Reja — Front-End Associates. Call to speak with a pharmacist.",
        es: "Nuestro equipo: Nazmul (Naz), farmacéutico supervisor y propietario; Asif Ahmed, gerente (certificado PTCB); Sayada Nahar, asociado/a de farmacia; Malea, Jahid y Thanem, técnicos de farmacia (certificados PTCB); Monzur, gerente de atención al cliente; Tajwar, Salam y Reja, asociados de atención al cliente. Llame para hablar con un farmacéutico.",
        bn: "আমাদের টিম: Nazmul (Naz) — সুপারভাইজিং ফার্মাসিস্ট / মালিক; Asif Ahmed — ম্যানেজার (PTCB সনদপ্রাপ্ত); Sayada Nahar — ফার্মেসি অ্যাসোসিয়েট; Malea, Jahid ও Thanem — ফার্মেসি টেকনিশিয়ান (PTCB সনদপ্রাপ্ত); Monzur — ফ্রন্ট-এন্ড ম্যানেজার; Tajwar, Salam ও Reja — ফ্রন্ট-এন্ড অ্যাসোসিয়েট। ফার্মাসিস্টের সঙ্গে কথা বলতে কল করুন।",
      },
      acts: ["about", "call"],
    },
    {
      id: "price",
      w: 2,
      kw: ["price", "cost", "how much", "expensive", "cheap", "afford", "discount", "precio", "costo", "cuanto", "barato", "দাম", "খরচ", "কত", "মূল্য"],
      a: {
        en: "I don't have prices or copays — they depend on your plan and medication. Please call us and a team member will help. (Faxing is $1 a page.)",
        es: "No tengo precios ni copagos; dependen de su plan y su medicamento. Llámenos y un miembro del equipo le ayudará. (El fax cuesta $1 por página.)",
        bn: "আমার কাছে দাম বা কপের তথ্য নেই — এগুলো আপনার প্ল্যান ও ওষুধের ওপর নির্ভর করে। অনুগ্রহ করে আমাদের কল করুন, একজন সদস্য সাহায্য করবেন। (ফ্যাক্স প্রতি পৃষ্ঠা $1।)",
      },
      acts: ["call"],
    },
    {
      id: "hours",
      w: 2,
      kw: ["hours", "hour!", "open", "close", "closing", "closed", "schedule", "what time", "when do", "today", "tomorrow", "weekend", "saturday", "sunday", "friday", "prayer", "horario", "hora", "abren", "abierto", "cierran", "cerrado", "cuando", "sabado", "domingo", "viernes", "সময়", "খোলা", "বন্ধ", "কখন", "ঘণ্টা", "শনিবার", "রবিবার", "শুক্রবার", "ছুটি"],
      a: {
        en: "{status}\nOur hours (Eastern Time):\nMon–Fri 10 AM – 8 PM (closed 12:30 – 1:30 PM on Fridays for prayer)\nSaturday 10 AM – 6 PM\nSunday 10:30 AM – 6 PM",
        es: "{status}\nNuestro horario (hora del Este):\nLun–Vie 10 AM – 8 PM (los viernes cerramos de 12:30 a 1:30 PM por la oración)\nSábado 10 AM – 6 PM\nDomingo 10:30 AM – 6 PM",
        bn: "{status}\nআমাদের খোলার সময় (ইস্টার্ন টাইম):\nসোম–শুক্র সকাল ১০টা – রাত ৮টা (শুক্রবার জুমার নামাজের জন্য দুপুর ১২:৩০ – ১:৩০ বন্ধ)\nশনিবার সকাল ১০টা – বিকাল ৬টা\nরবিবার সকাল ১০:৩০ – বিকাল ৬টা",
      },
      acts: ["call"],
    },
    {
      id: "location",
      w: 2,
      kw: ["address", "where", "located", "location", "direction", "map", "how to get", "find you", "near", "street", "hillside", "jamaica", "ubicacion", "direccion", "donde", "como llegar", "mapa", "ঠিকানা", "কোথায়", "লোকেশন", "ম্যাপ", "রাস্তা"],
      a: {
        en: "We're at 147-26 Hillside Ave, Jamaica, NY 11435, on Hillside Avenue.",
        es: "Estamos en 147-26 Hillside Ave, Jamaica, NY 11435, sobre Hillside Avenue.",
        bn: "আমরা হিলসাইড অ্যাভিনিউতে — 147-26 Hillside Ave, Jamaica, NY 11435।",
      },
      acts: ["map", "call"],
    },
    {
      id: "contact",
      w: 2,
      kw: ["phone", "call", "number", "email", "e-mail", "contact", "reach", "text", "whatsapp", "telefono", "llamar", "llamada", "correo", "contacto", "numero", "ফোন", "নম্বর", "কল", "ইমেইল", "যোগাযোগ", "মোবাইল"],
      a: {
        en: "You can reach us at " + PHONE + " or " + EMAIL + ". The fastest way is to call during opening hours.",
        es: "Puede comunicarse con nosotros al " + PHONE + " o en " + EMAIL + ". Lo más rápido es llamar durante nuestro horario.",
        bn: "আপনি আমাদের " + PHONE + " নম্বরে কল করতে বা " + EMAIL + "-এ ইমেইল করতে পারেন। সবচেয়ে দ্রুত উপায় হলো খোলা থাকার সময় কল করা।",
      },
      acts: ["call", "email"],
    },
    {
      id: "thanks",
      w: 1,
      kw: ["thank", "thx", "gracias", "jazak", "ধন্যবাদ", "শুকরিয়া"],
      a: {
        en: "You're welcome! Anything else I can help with?",
        es: "¡De nada! ¿Puedo ayudarle con algo más?",
        bn: "আপনাকেও ধন্যবাদ! আর কিছুতে সাহায্য করতে পারি?",
      },
      acts: [],
    },
    {
      id: "salam",
      w: 1,
      kw: ["salam", "salaam", "assalam", "সালাম", "আসসালামু"],
      a: {
        en: "Wa alaykum assalam! How can I help you today?",
        es: "¡Wa alaykum assalam! ¿En qué puedo ayudarle hoy?",
        bn: "ওয়া আলাইকুমুস সালাম! আজ আমি কীভাবে সাহায্য করতে পারি?",
      },
      acts: [],
    },
    {
      id: "hello",
      w: 1,
      kw: ["hello!", "hi!", "hey!", "hola!", "buenos", "buenas", "good morning", "good afternoon", "good evening", "হ্যালো", "হাই", "নমস্কার"],
      a: {
        en: "Hello! How can I help you today?",
        es: "¡Hola! ¿En qué puedo ayudarle hoy?",
        bn: "হ্যালো! আজ আমি কীভাবে সাহায্য করতে পারি?",
      },
      acts: [],
    },
    {
      id: "bye",
      w: 1,
      kw: ["bye!", "goodbye", "adios", "hasta luego", "বিদায়", "আল্লাহ হাফেজ"],
      a: {
        en: "Take care! We're here whenever you need us.",
        es: "¡Que le vaya bien! Estamos aquí cuando nos necesite.",
        bn: "ভালো থাকবেন! যখনই দরকার, আমরা আছি।",
      },
      acts: [],
    },
  ];

  /* ---------- matching ---------- */
  function norm(s) {
    return String(s)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/['’`]/g, "")
      .replace(/[^a-z0-9ঀ-৿\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  function esc(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  INTENTS.forEach(function (it) {
    it.m = it.kw.map(function (k) {
      var whole = k.charAt(k.length - 1) === "!";
      var n = norm(whole ? k.slice(0, -1) : k);
      return /[ঀ-৿]/.test(n)
        ? { bn: n }
        : { re: new RegExp("(^|[^a-z0-9])" + esc(n) + (whole ? "(?![a-z0-9])" : "")) };
    });
  });

  function match(text) {
    var t = norm(text);
    if (!t) return null;
    var best = null,
      bestScore = 0;
    INTENTS.forEach(function (it) {
      var hits = 0;
      it.m.forEach(function (m) {
        if (m.bn ? t.indexOf(m.bn) > -1 : m.re.test(t)) hits++;
      });
      if (!hits) return;
      var score = it.w * hits;
      if (score > bestScore) {
        best = it;
        bestScore = score;
      }
    });
    return best;
  }
  function byId(id) {
    for (var i = 0; i < INTENTS.length; i++) if (INTENTS[i].id === id) return INTENTS[i];
  }

  /* ---------- state (kept for the browser tab, so it survives page changes) ---------- */
  var KEY = "as-chat";
  var state = { open: false, msgs: [] };
  try {
    var saved = JSON.parse(sessionStorage.getItem(KEY));
    if (saved && Array.isArray(saved.msgs)) state = saved;
  } catch (e) {}
  function save() {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {}
  }

  /* ---------- DOM ---------- */
  // Positioning lives here too, so the button always floats over the page even if the stylesheet is stale or slow.
  var crit = document.createElement("style");
  crit.textContent =
    ".chat-launch{position:fixed;right:1.4rem;bottom:1.4rem;z-index:1990}" +
    ".chat{position:fixed;right:1.4rem;bottom:1.4rem;z-index:2000}" +
    ".chat[hidden],.chat-backdrop[hidden]{display:none}" +
    ".chat-backdrop{position:fixed;inset:0;z-index:1995}" +
    ".chat.inline{position:relative;right:auto;left:auto;bottom:auto;z-index:auto;width:100%}";
  document.head.appendChild(crit);

  // On the assistant page the chat is built into the page (#chatInline) instead of floating.
  var inlineHost = document.getElementById("chatInline");

  var root = document.createElement("div");
  root.className = "chat-root";
  root.setAttribute("data-no-i18n", "");
  root.innerHTML =
    (inlineHost
      ? ""
      : '<div class="chat-backdrop" id="chatBackdrop" hidden></div>' +
        '<button class="chat-launch" id="chatLaunch" type="button" aria-expanded="false" aria-controls="chatPanel">' +
        '<i class="ri-chat-smile-3-fill"></i><span class="chat-launch-t"></span></button>') +
    '<section class="chat' + (inlineHost ? " inline" : "") + '" id="chatPanel" role="' + (inlineHost ? "region" : "dialog") + '" aria-labelledby="chatTitle"' + (inlineHost ? "" : " hidden") + ">" +
    '<header class="chat-head">' +
    '<img src="assets/img/logo-256.png" alt="" width="44" height="44">' +
    '<div class="chat-head-t"><b id="chatTitle"></b><small></small></div>' +
    '<button class="chat-ic" id="chatClear" type="button"><i class="ri-delete-bin-line"></i></button>' +
    '<button class="chat-ic" id="chatClose" type="button"><i class="ri-close-line"></i></button>' +
    "</header>" +
    '<div class="chat-log" id="chatLog" role="log" aria-live="polite"></div>' +
    '<div class="chat-chips" id="chatChips"></div>' +
    '<form class="chat-form" id="chatForm" autocomplete="off">' +
    '<input type="text" id="chatInput" maxlength="300" enterkeyhint="send">' +
    '<button type="submit" class="chat-send"><i class="ri-send-plane-2-fill"></i></button></form>' +
    '<p class="chat-foot"></p>' +
    "</section>";
  (inlineHost || document.body).appendChild(root);

  var $ = function (id) {
    return document.getElementById(id);
  };
  var launch = $("chatLaunch"),
    panel = $("chatPanel"),
    log = $("chatLog"),
    chips = $("chatChips"),
    form = $("chatForm"),
    input = $("chatInput");

  function labels() {
    if (launch) {
      launch.querySelector(".chat-launch-t").textContent = pick(UI.launch);
      launch.setAttribute("aria-label", pick(UI.open));
    }
    $("chatTitle").textContent = pick(UI.title);
    panel.querySelector(".chat-head small").textContent = pick(UI.sub);
    $("chatClose").setAttribute("aria-label", pick(UI.close));
    $("chatClose").title = pick(UI.close);
    $("chatClear").setAttribute("aria-label", pick(UI.clear));
    $("chatClear").title = pick(UI.clear);
    input.placeholder = pick(UI.ph);
    input.setAttribute("aria-label", pick(UI.ph));
    form.querySelector(".chat-send").setAttribute("aria-label", pick(UI.send));
    panel.querySelector(".chat-foot").textContent = pick(UI.foot);
    chips.innerHTML = "";
    CHIPS.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chat-chip";
      b.textContent = pick(c.t);
      b.addEventListener("click", function () {
        ask(pick(c.t), c.id);
      });
      chips.appendChild(b);
    });
  }

  function bubble(m) {
    var d = document.createElement("div");
    d.className = "msg " + (m.r === "u" ? "user" : "bot");
    var p = document.createElement("p");
    String(m.t)
      .split("\n")
      .forEach(function (line, i) {
        if (i) p.appendChild(document.createElement("br"));
        p.appendChild(document.createTextNode(line));
      });
    d.appendChild(p);
    if (m.k && m.k.length) {
      var row = document.createElement("div");
      row.className = "msg-acts";
      m.k.forEach(function (key) {
        var a = ACT[key];
        if (!a) return;
        var el = document.createElement("a");
        el.href = a.href;
        el.className = "msg-act";
        if (a.ext) {
          el.target = "_blank";
          el.rel = "noopener";
        }
        el.innerHTML = '<i class="' + a.i + '"></i>';
        el.appendChild(document.createTextNode(pick(a.t)));
        el.addEventListener("click", function () {
          if (a.href.charAt(0) === "#") setOpen(false);
        });
        row.appendChild(el);
      });
      d.appendChild(row);
    }
    return d;
  }
  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }
  function render() {
    log.innerHTML = "";
    state.msgs.forEach(function (m) {
      log.appendChild(bubble(m));
    });
    scrollDown();
  }
  function push(m) {
    state.msgs.push(m);
    if (state.msgs.length > 60) state.msgs.shift();
    save();
    log.appendChild(bubble(m));
    scrollDown();
  }

  function answerFor(it) {
    var text = pick(it.a);
    if (text.indexOf("{status}") > -1) {
      var s = window.SITE && window.SITE.getStatus ? window.SITE.getStatus().text : "";
      text = text.replace("{status}", s);
    }
    return { r: "b", t: text, k: it.acts };
  }

  var busy = false;
  function ask(text, forcedId) {
    text = String(text).trim();
    if (!text || busy) return;
    busy = true;
    push({ r: "u", t: text });
    var typing = document.createElement("div");
    typing.className = "msg bot typing";
    typing.innerHTML = "<p><i></i><i></i><i></i></p>";
    log.appendChild(typing);
    scrollDown();
    var it = forcedId ? byId(forcedId) : match(text);
    setTimeout(function () {
      typing.remove();
      push(it ? answerFor(it) : { r: "b", t: pick(UI.fallback), k: ["call"] });
      busy = false;
    }, 450 + Math.min(text.length * 8, 500));
  }

  function setOpen(open) {
    if (inlineHost) {
      open = true; // built-in chat is always open (and never marks the floating chat as open on other pages)
      state.open = false;
    } else {
      state.open = open;
    }
    save();
    panel.hidden = !open;
    if (!inlineHost) {
      $("chatBackdrop").hidden = !open;
      // on phones the open chat behaves like a full overlay: the page behind it doesn't scroll
      document.body.classList.toggle("chat-open", open);
      root.classList.toggle("open", open);
      launch.setAttribute("aria-expanded", String(open));
    }
    if (open) {
      if (!state.msgs.length) {
        state.msgs.push({ r: "b", t: pick(UI.welcome), k: [] });
        save();
      }
      render();
      // don't pop the keyboard up on phones
      if (!inlineHost && window.matchMedia("(min-width: 700px)").matches) setTimeout(function () { input.focus(); }, 60);
    }
  }

  if (!inlineHost) {
    $("chatBackdrop").addEventListener("click", function () {
      setOpen(false);
    });
    launch.addEventListener("click", function () {
      setOpen(!state.open);
    });
  }
  $("chatClose").addEventListener("click", function () {
    setOpen(false);
    if (launch) launch.focus();
  });
  $("chatClear").addEventListener("click", function () {
    state.msgs = [{ r: "b", t: pick(UI.welcome), k: [] }];
    save();
    render();
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = input.value;
    input.value = "";
    ask(v);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && state.open && !inlineHost) setOpen(false);
  });
  document.addEventListener("langchange", function () {
    labels();
    if (state.open || inlineHost) render();
  });

  // any element with data-ask="..." (suggestion chips on the assistant page) asks that question
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-ask]");
    if (!b) return;
    if (!inlineHost) setOpen(true);
    ask(b.textContent, b.getAttribute("data-intent") || undefined);
  });

  labels();
  if (state.open || inlineHost) setOpen(true);

  window.CHAT = { match: match, ask: ask, open: setOpen }; // handy for testing
})();

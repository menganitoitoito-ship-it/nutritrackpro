(() => {
  "use strict";

  const STORAGE_KEY = "nutritrack_pro_v1";
  const OLD_KEYS = ["nutritrack_v3", "nutritrack_v2"];
  const nutrientKeys = [
    "kcal", "protein", "carbs", "fat", "fiber", "sugar", "calcium", "iron", "magnesium",
    "potassium", "zinc", "vitD", "vitB12", "vitC", "vitA", "folate", "omega3",
    "phosphorus", "sodium", "cholesterol"
  ];

  const WORKOUT_KCAL = {
    circuit_25: 280,
    circuit_40: 380,
    gym_40: 320,
    gym_60: 450,
    walk_30: 130,
    walk_60: 250
  };

  const MICRO_TARGETS = {
    calcium: { label: "Calcio", unit: "mg", goal: 1000 },
    iron: { label: "Hierro", unit: "mg", goal: 10 },
    magnesium: { label: "Magnesio", unit: "mg", goal: 400 },
    potassium: { label: "Potasio", unit: "mg", goal: 3500 },
    zinc: { label: "Zinc", unit: "mg", goal: 11 },
    vitD: { label: "Vit. D", unit: "ug", goal: 15 },
    vitB12: { label: "B12", unit: "ug", goal: 2.4 },
    vitC: { label: "Vit. C", unit: "mg", goal: 90 },
    vitA: { label: "Vit. A", unit: "ug", goal: 900 },
    folate: { label: "Folato", unit: "ug", goal: 400 },
    omega3: { label: "Omega-3", unit: "g", goal: 1.8 },
    phosphorus: { label: "Fosforo", unit: "mg", goal: 700 }
  };

  const CATEGORY_META = {
    fish: { label: "Pescado y marisco", color: "blue", priority: "increase" },
    poultry: { label: "Proteina magra", color: "green", priority: "increase" },
    redProcessed: { label: "Carne grasa/procesada", color: "red", priority: "reduce" },
    eggs: { label: "Huevos", color: "amber", priority: "monitor" },
    legumes: { label: "Legumbres y soja", color: "green", priority: "increase" },
    dairy: { label: "Lacteos", color: "violet", priority: "monitor" },
    nuts: { label: "Frutos secos", color: "amber", priority: "monitor" },
    vegetables: { label: "Verduras", color: "green", priority: "increase" },
    fruit: { label: "Fruta", color: "green", priority: "increase" },
    drinks: { label: "Bebidas", color: "amber", priority: "reduce" },
    extras: { label: "Extras y salsas", color: "red", priority: "reduce" },
    other: { label: "Otros", color: "gray", priority: "monitor" }
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function F(name, kcal, protein, carbs, fat, fiber, sugar, extras = {}) {
    const food = { name, kcal, protein, carbs, fat, fiber, sugar };
    nutrientKeys.forEach((key) => {
      if (food[key] === undefined) food[key] = 0;
    });
    return { ...food, ...extras };
  }

  const SEED_BODY_METRICS = [
    { date: "2026-04-14T16:43:02", weight: 77.20, fat: 23.8, muscle: 49.1, muscleKg: 55.89, visceral: 7, tmb: 1640, subcut: 21.4, metaAge: 40, water: 55.0 },
    { date: "2026-04-26T13:38:38", weight: 76.05, fat: 23.2, muscle: 49.5, muscleKg: 55.52, visceral: 7, tmb: 1618, subcut: 20.9, metaAge: 40, water: 55.4 },
    { date: "2026-04-28T07:40:15", weight: 76.20, fat: 23.3, muscle: 49.4, muscleKg: 55.55, visceral: 7, tmb: 1622, subcut: 21.0, metaAge: 40, water: 55.4 },
    { date: "2026-04-29T16:32:27", weight: 75.80, fat: 23.1, muscle: 49.6, muscleKg: 55.41, visceral: 7, tmb: 1614, subcut: 20.8, metaAge: 40, water: 55.5 },
    { date: "2026-04-30T05:51:00", weight: 74.80, fat: 22.5, muscle: 50.0, muscleKg: 55.05, visceral: 6, tmb: 1631, subcut: 20.3, metaAge: 39, water: 56.0 }
  ];

  const SEED_DAYS = {
    "2026-04-27": {
      workout: "circuit_25",
      sunMinutes: 45,
      foods: [
        F("4 huevos fritos (poco aceite, spray)", 310, 28, 2, 22, 0, 0, { calcium: 55, iron: 2, magnesium: 12, potassium: 280, zinc: 2, vitD: 3, vitB12: 1.5, vitA: 180, folate: 40, omega3: 0.1, phosphorus: 280, sodium: 280, cholesterol: 740 }),
        F("Lentejas cocidas 300g", 300, 21, 51, 1, 12, 2, { calcium: 60, iron: 4.5, magnesium: 71, potassium: 730, zinc: 2.8, vitC: 3, folate: 180, omega3: 0.1, phosphorus: 220, sodium: 10 }),
        F("Cacao puro desgrasado 15g (La Chocolatera)", 45, 4, 8, 1, 3, 1, { calcium: 15, iron: 1.5, magnesium: 55, potassium: 200, zinc: 0.5, folate: 5, phosphorus: 60, sodium: 5 }),
        F("Sardinas en escabeche Ifa Eliges 62g", 110, 13, 1, 6, 0, 0, { calcium: 220, iron: 1.5, magnesium: 22, potassium: 180, zinc: 0.8, vitD: 1, vitB12: 1.5, vitA: 20, folate: 10, omega3: 1.0, phosphorus: 180, sodium: 280, cholesterol: 55 }),
        F("Copa de cerveza 200ml", 90, 1, 7, 0, 0, 0, { calcium: 8, iron: 0.1, magnesium: 8, potassium: 60, zinc: 0.1, vitB12: 0.1, folate: 10, phosphorus: 20, sodium: 10 }),
        F("Cafe solo", 5, 0, 1, 0, 0, 0, { calcium: 4, magnesium: 5, potassium: 40, phosphorus: 5, sodium: 2 }),
        F("6 aceitunas", 30, 0, 1, 3, 0.5, 0, { calcium: 8, iron: 0.2, magnesium: 3, potassium: 15, vitA: 5, phosphorus: 3, sodium: 120 }),
        F("Cacao puro 10g + sacarina", 30, 3, 5, 1, 2, 0, { calcium: 10, iron: 1, magnesium: 35, potassium: 130, zinc: 0.3, folate: 3, phosphorus: 40, sodium: 3 }),
        F("Yogur griego natural light 150g (Ifa Eliges)", 75, 10, 6, 2, 0, 5, { calcium: 180, iron: 0.1, magnesium: 15, potassium: 180, zinc: 0.6, vitD: 0.1, vitB12: 0.5, vitC: 1, vitA: 20, folate: 8, phosphorus: 150, sodium: 55, cholesterol: 10 }),
        F("Albondigas cerdo y vacuno Roler 100g", 254, 17, 3.3, 19, 0, 0, { calcium: 15, iron: 1.2, magnesium: 18, potassium: 220, zinc: 2.5, vitD: 0.3, vitB12: 0.8, folate: 8, omega3: 0.2, phosphorus: 160, sodium: 308, cholesterol: 70 }),
        F("Soja texturizada 30g (seca)", 105, 17, 8, 1, 3, 1, { calcium: 90, iron: 2.5, magnesium: 45, potassium: 500, zinc: 1.5, folate: 60, omega3: 0.2, phosphorus: 180, sodium: 5 }),
        F("Tomate natural triturado 30g", 7, 0.3, 1.5, 0, 0.5, 1, { calcium: 5, iron: 0.2, magnesium: 3, potassium: 80, zinc: 0.1, vitC: 4, vitA: 20, folate: 5, phosphorus: 8, sodium: 10 }),
        F("Queso emmental 15g", 56, 4, 0, 4.5, 0, 0, { calcium: 150, iron: 0.1, magnesium: 5, potassium: 20, zinc: 0.6, vitD: 0.1, vitB12: 0.2, vitA: 30, folate: 2, phosphorus: 100, sodium: 60, cholesterol: 15 }),
        F("2 huevos", 150, 13, 1, 11, 0, 0, { calcium: 55, iron: 1.8, magnesium: 12, potassium: 130, zinc: 1.1, vitD: 1.5, vitB12: 1.0, vitA: 90, folate: 44, omega3: 0.1, phosphorus: 180, sodium: 140, cholesterol: 370 }),
        F("Leche semidesnatada 300ml", 138, 10, 14, 5, 0, 14, { calcium: 360, iron: 0.1, magnesium: 30, potassium: 420, zinc: 1.2, vitD: 0.8, vitB12: 0.9, vitC: 1, vitA: 90, folate: 15, omega3: 0.1, phosphorus: 270, sodium: 130, cholesterol: 20 }),
        F("Atun en aceite girasol (escurrido) ~80g", 190, 24, 0, 10, 0, 0, { calcium: 15, iron: 1.2, magnesium: 28, potassium: 280, zinc: 0.8, vitD: 2, vitB12: 1.5, vitA: 20, folate: 5, omega3: 0.3, phosphorus: 200, sodium: 180, cholesterol: 50 }),
        F("Queso emmental 15g (extra)", 56, 4, 0, 4.5, 0, 0, { calcium: 150, iron: 0.1, magnesium: 5, potassium: 20, zinc: 0.6, vitD: 0.1, vitB12: 0.2, vitA: 30, folate: 2, phosphorus: 100, sodium: 60, cholesterol: 15 }),
        F("Ketchup 15g", 18, 0.3, 4, 0, 0.2, 3, { calcium: 5, iron: 0.1, magnesium: 2, potassium: 60, vitC: 2, vitA: 15, folate: 2, phosphorus: 5, sodium: 140 })
      ]
    },
    "2026-04-28": {
      workout: "circuit_25",
      sunMinutes: 10,
      foods: [
        F("Cafe solo con sacarina", 5, 0, 1, 0, 0, 0, { calcium: 4, magnesium: 5, potassium: 40, phosphorus: 5, sodium: 2 }),
        F("Zumo naranja natural 162ml", 72, 1, 17, 0, 0.5, 15, { calcium: 18, iron: 0.2, magnesium: 15, potassium: 250, zinc: 0.1, vitC: 62, vitA: 10, folate: 45, phosphorus: 25, sodium: 2 }),
        F("4 huevos fritos spray aceite", 337, 28, 2, 27, 0, 0, { calcium: 55, iron: 2, magnesium: 12, potassium: 280, zinc: 2, vitD: 3, vitB12: 1.5, vitA: 180, folate: 40, omega3: 0.1, phosphorus: 280, sodium: 280, cholesterol: 740 }),
        F("Queso emmental 15g", 56, 4, 0, 4.5, 0, 0, { calcium: 150, iron: 0.1, magnesium: 5, potassium: 20, zinc: 0.6, vitD: 0.1, vitB12: 0.2, vitA: 30, folate: 2, phosphorus: 100, sodium: 60, cholesterol: 15 }),
        F("Boquerones en vinagre Mar Marinera 80g", 97, 16, 0, 3, 0, 0, { calcium: 96, iron: 0.8, magnesium: 22, potassium: 240, zinc: 0.7, vitD: 1, vitB12: 1.0, vitA: 10, folate: 8, omega3: 0.8, phosphorus: 160, sodium: 280, cholesterol: 45 }),
        F("Nueces al natural 20g", 131, 3, 3, 13, 2, 0.5, { calcium: 20, iron: 0.5, magnesium: 30, potassium: 125, zinc: 0.5, vitC: 0.3, vitA: 2, folate: 16, omega3: 1.4, phosphorus: 65, sodium: 1 }),
        F("Cuartos traseros pollo 170g carne (250g con hueso) airfryer+spray", 282, 31, 3.7, 7, 0, 0, { calcium: 15, iron: 1, magnesium: 25, potassium: 290, zinc: 1.8, vitD: 0.2, vitB12: 0.5, vitA: 10, folate: 8, omega3: 0.1, phosphorus: 220, sodium: 75, cholesterol: 95 }),
        F("Lechuga baby 50g", 8, 0.7, 1.2, 0, 0.8, 0.5, { calcium: 29, iron: 0.5, magnesium: 7, potassium: 130, zinc: 0.1, vitC: 3, vitA: 90, folate: 25, phosphorus: 15, sodium: 8 }),
        F("Queso emmental 15g (cena)", 56, 4, 0, 4.5, 0, 0, { calcium: 150, iron: 0.1, magnesium: 5, potassium: 20, zinc: 0.6, vitD: 0.1, vitB12: 0.2, vitA: 30, folate: 2, phosphorus: 100, sodium: 60, cholesterol: 15 }),
        F("Leche semidesnatada 300ml + cacao 15g", 183, 14, 22, 6, 3, 14, { calcium: 375, iron: 1.6, magnesium: 85, potassium: 620, zinc: 1.7, vitD: 0.8, vitB12: 0.9, vitC: 1, vitA: 90, folate: 18, omega3: 0.1, phosphorus: 330, sodium: 135, cholesterol: 20 }),
        F("Almendras al natural 20g", 120, 4, 4, 10, 2, 1, { calcium: 48, iron: 0.7, magnesium: 30, potassium: 140, zinc: 0.6, folate: 5, omega3: 0.1, phosphorus: 80, sodium: 1 }),
        F("Manzana golden ~150g", 78, 0.4, 20, 0, 3, 15, { calcium: 8, iron: 0.2, magnesium: 6, potassium: 150, zinc: 0.1, vitC: 7, vitA: 5, folate: 4, phosphorus: 12, sodium: 1 })
      ]
    },
    "2026-04-29": {
      workout: "gym_40",
      sunMinutes: 0,
      foods: [
        F("Cuartos traseros pollo 370g airfryer + spray x5", 545, 66.6, 8.1, 8, 0, 0, { calcium: 25, iron: 1.8, magnesium: 45, potassium: 550, zinc: 3.2, vitD: 0.4, vitB12: 1.0, vitA: 15, folate: 15, omega3: 0.2, phosphorus: 410, sodium: 145, cholesterol: 185 }),
        F("Lechuga baby 50g", 8, 0.7, 1.2, 0, 0.8, 0.5, { calcium: 29, iron: 0.5, magnesium: 7, potassium: 130, zinc: 0.1, vitC: 3, vitA: 90, folate: 25, phosphorus: 15, sodium: 8 }),
        F("Queso emmental 15g", 56, 4, 0, 4.5, 0, 0, { calcium: 150, iron: 0.1, magnesium: 5, potassium: 20, zinc: 0.6, vitD: 0.1, vitB12: 0.2, vitA: 30, folate: 2, phosphorus: 100, sodium: 60, cholesterol: 15 }),
        F("Yogur griego natural 150g + cacao 10g + nueces 20g", 261, 15, 13, 19, 2, 5, { calcium: 210, iron: 1.1, magnesium: 60, potassium: 290, zinc: 1.2, vitD: 0.1, vitB12: 0.5, vitC: 0.5, vitA: 20, folate: 21, omega3: 1.4, phosphorus: 200, sodium: 45, cholesterol: 15 }),
        F("Boquerones en vinagre Mar Marinera 80g", 97, 16, 0, 3, 0, 0, { calcium: 96, iron: 0.8, magnesium: 22, potassium: 240, zinc: 0.7, vitD: 1, vitB12: 1.0, vitA: 10, folate: 8, omega3: 0.8, phosphorus: 160, sodium: 280, cholesterol: 45 }),
        F("Nueces al natural 20g", 131, 3, 3, 13, 2, 0.5, { calcium: 20, iron: 0.5, magnesium: 30, potassium: 125, zinc: 0.5, vitC: 0.3, vitA: 2, folate: 16, omega3: 1.4, phosphorus: 65, sodium: 1 }),
        F("Atun al natural Hacendado 65g + tomate 40g", 78, 15.5, 2, 0.5, 0.3, 1, { calcium: 17, iron: 0.7, magnesium: 20, potassium: 280, zinc: 0.5, vitD: 1, vitB12: 1.2, vitC: 4, vitA: 10, folate: 10, omega3: 0.2, phosphorus: 150, sodium: 140, cholesterol: 25 }),
        F("Leche semidesnatada 400ml + cacao 10g", 214, 16.2, 24.2, 5.8, 2, 19, { calcium: 490, iron: 1.1, magnesium: 70, potassium: 620, zinc: 1.7, vitD: 1, vitB12: 1.2, vitC: 1, vitA: 120, folate: 20, omega3: 0.1, phosphorus: 380, sodium: 170, cholesterol: 20 }),
        F("3 mejillones en escabeche (~45g)", 65, 6, 1.5, 5, 0, 0, { calcium: 30, iron: 2, magnesium: 15, potassium: 100, zinc: 0.8, vitD: 0.2, vitB12: 3, vitA: 10, folate: 10, omega3: 0.3, phosphorus: 80, sodium: 150, cholesterol: 35 }),
        F("Almendras al natural 20g", 120, 4, 4, 10, 2, 1, { calcium: 48, iron: 0.7, magnesium: 30, potassium: 140, zinc: 0.6, folate: 5, omega3: 0.1, phosphorus: 80, sodium: 1 }),
        F("Manzana golden 180g", 93, 0.4, 24, 0, 3, 19, { calcium: 8, iron: 0.2, magnesium: 6, potassium: 180, zinc: 0.1, vitC: 7, vitA: 5, folate: 4, phosphorus: 14, sodium: 1 })
      ]
    },
    "2026-04-30": {
      workout: "gym_40",
      sunMinutes: 0,
      foods: [
        F("Cafe solo con sacarina", 5, 0, 1, 0, 0, 0, { calcium: 4, magnesium: 5, potassium: 40, phosphorus: 5, sodium: 2 }),
        F("Garbanzos tostados airfryer 244g", 390, 20, 57, 8, 15, 4, { calcium: 98, iron: 3.5, magnesium: 90, potassium: 740, zinc: 2.5, vitC: 2, folate: 180, omega3: 0.1, phosphorus: 290, sodium: 25 }),
        F("Cacao puro 15g", 45, 4, 8, 1, 3, 0, { calcium: 15, iron: 1.5, magnesium: 55, potassium: 200, zinc: 0.5, folate: 5, phosphorus: 60, sodium: 5 }),
        F("Almendras al natural 20g", 120, 4, 4, 10, 2, 1, { calcium: 48, iron: 0.7, magnesium: 30, potassium: 140, zinc: 0.6, folate: 5, omega3: 0.1, phosphorus: 80, sodium: 1 }),
        F("Leche semidesnatada 100ml + cafe soluble", 100, 7, 10.8, 3.4, 0, 9, { calcium: 248, iron: 0.1, magnesium: 22, potassium: 290, zinc: 0.8, vitD: 0.5, vitB12: 0.6, vitA: 50, folate: 10, phosphorus: 185, sodium: 102, cholesterol: 10 }),
        F("Mejillones Chile en escabeche Dani 160g", 437, 20.8, 5.6, 36.8, 0, 0, { calcium: 50, iron: 8, magnesium: 30, potassium: 250, zinc: 3.2, vitD: 0.5, vitB12: 6, vitA: 15, folate: 15, omega3: 1.2, phosphorus: 200, sodium: 480, cholesterol: 90 }),
        F("Albondigas cerdo/vacuno 200g + spray x4 + tomate triturado 285g + emmental 15g", 671, 41.4, 20.6, 47, 4, 8, { calcium: 162, iron: 3.2, magnesium: 45, potassium: 680, zinc: 4.5, vitD: 0.4, vitB12: 1.2, vitC: 18, vitA: 80, folate: 35, omega3: 0.3, phosphorus: 320, sodium: 620, cholesterol: 110 }),
        F("Atun al natural 140g + lechuga baby 50g + aceite spray x2", 173, 33.7, 1.2, 3, 0.8, 0.5, { calcium: 49, iron: 1.2, magnesium: 30, potassium: 420, zinc: 0.7, vitD: 2, vitB12: 2.4, vitC: 3, vitA: 90, folate: 28, omega3: 0.3, phosphorus: 280, sodium: 160, cholesterol: 55 }),
        F("Yogur griego light 150g + cacao puro 10g", 130, 12, 11, 3, 2, 5, { calcium: 195, iron: 0.6, magnesium: 50, potassium: 220, zinc: 0.8, vitD: 0.1, vitB12: 0.5, vitA: 20, folate: 10, phosphorus: 180, sodium: 55, cholesterol: 10 })
      ]
    }
  };

  function createDefaultState() {
    return {
      version: 1,
      activeSection: "today",
      activeDate: todayKey(),
      apiKey: "",
      provider: "groq",
      model: "llama-3.3-70b-versatile",
      profile: {
        age: 42,
        sex: "male",
        weight: 74.8,
        height: 180,
        activity: 1.35,
        goalKg: 4,
        goals: {
          kcal: 1850,
          protein: 162,
          carbs: 165,
          fat: 60,
          fiber: 30,
          sugar: 50,
          sodium: 2300
        }
      },
      days: clone(SEED_DAYS),
      bodyMetrics: clone(SEED_BODY_METRICS)
    };
  }

  let state = loadState();
  let historyRange = 14;
  let deferredInstallPrompt = null;
  const requestedSection = new URLSearchParams(window.location.search).get("section");
  if (["today", "analysis", "history", "body", "profile"].includes(requestedSection)) {
    state.activeSection = requestedSection;
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function todayKey() {
    const now = new Date();
    return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join("-");
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function dateKeyFromIso(iso) {
    if (!iso) return "";
    return String(iso).slice(0, 10);
  }

  function formatDateKey(key, options = {}) {
    const [year, month, day] = key.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("es-ES", options.weekday
      ? { weekday: "long", day: "numeric", month: "long" }
      : { day: "numeric", month: "short" });
  }

  function loadState() {
    const base = createDefaultState();
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return normalizeState(mergeState(base, JSON.parse(saved)));

      for (const key of OLD_KEYS) {
        const old = localStorage.getItem(key);
        if (old) return normalizeState(mergeState(base, JSON.parse(old)));
      }
    } catch (error) {
      console.warn("No se pudo cargar el estado", error);
    }
    return normalizeState(base);
  }

  function mergeState(base, incoming) {
    const merged = { ...base, ...incoming };
    merged.profile = {
      ...base.profile,
      ...(incoming.profile || {}),
      goals: { ...base.profile.goals, ...((incoming.profile || {}).goals || {}) }
    };
    merged.days = { ...base.days, ...(incoming.days || {}) };
    merged.bodyMetrics = mergeBodyMetrics(base.bodyMetrics, incoming.bodyMetrics || []);
    return merged;
  }

  function mergeBodyMetrics(seed, incoming) {
    const byDate = new Map();
    [...seed, ...incoming].forEach((metric) => {
      if (metric && metric.date) byDate.set(metric.date, metric);
    });
    return [...byDate.values()].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  }

  function normalizeState(raw) {
    const normalized = raw || createDefaultState();
    normalized.profile = normalized.profile || createDefaultState().profile;
    normalized.profile.goals = { ...createDefaultState().profile.goals, ...(normalized.profile.goals || {}) };
    normalized.days = normalized.days || {};
    Object.keys(SEED_DAYS).forEach((key) => {
      if (!normalized.days[key]) normalized.days[key] = clone(SEED_DAYS[key]);
    });
    normalized.bodyMetrics = mergeBodyMetrics(SEED_BODY_METRICS, normalized.bodyMetrics || []);
    Object.values(normalized.days).forEach(normalizeDay);
    recalcAllDays(normalized.days);
    if (!normalized.activeDate) normalized.activeDate = todayKey();
    return normalized;
  }

  function normalizeDay(day) {
    day.foods = (day.foods || []).map(normalizeFood);
    day.activity = {
      workout: day.activity?.workout ?? day.workout ?? "",
      workoutKcal: Number(day.activity?.workoutKcal ?? day.workoutKcal ?? WORKOUT_KCAL[day.workout] ?? 0),
      steps: Number(day.activity?.steps ?? day.steps ?? 0),
      water: Number(day.activity?.water ?? day.water ?? 0),
      sleep: Number(day.activity?.sleep ?? day.sleep ?? 0),
      hunger: Number(day.activity?.hunger ?? day.hunger ?? 0),
      sunMinutes: Number(day.activity?.sunMinutes ?? day.sunMinutes ?? 0)
    };
    day.totalNutrients = day.totalNutrients || {};
    return day;
  }

  function normalizeFood(food) {
    const normalized = { ...food };
    nutrientKeys.forEach((key) => {
      normalized[key] = Number(normalized[key] || 0);
    });
    normalized.name = normalized.name || "Alimento";
    normalized.category = normalized.category || classifyFood(normalized);
    return normalized;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      showToast("No se pudo guardar en este navegador");
    }
  }

  function getActiveDay() {
    return getDay(state.activeDate);
  }

  function getDay(key) {
    if (!state.days[key]) {
      state.days[key] = normalizeDay({ foods: [], activity: {}, totalNutrients: {} });
    }
    return normalizeDay(state.days[key]);
  }

  function recalcAllDays(days = state.days) {
    Object.values(days).forEach((day) => {
      const totals = {};
      nutrientKeys.forEach((key) => totals[key] = 0);
      (day.foods || []).forEach((food) => {
        nutrientKeys.forEach((key) => totals[key] += Number(food[key] || 0));
      });
      day.totalNutrients = totals;
    });
  }

  function recalcActiveDay() {
    recalcAllDays({ [state.activeDate]: getActiveDay() });
  }

  function number(value, digits = 0) {
    if (!Number.isFinite(Number(value))) return "0";
    return new Intl.NumberFormat("es-ES", {
      maximumFractionDigits: digits,
      minimumFractionDigits: digits > 0 ? 0 : 0
    }).format(Number(value));
  }

  function parseNumber(value) {
    if (value === "" || value === null || value === undefined) return 0;
    return Number(String(value).replace(",", ".")) || 0;
  }

  function percent(value, goal) {
    if (!goal) return 0;
    return Math.max(0, Math.min(140, (Number(value || 0) / Number(goal)) * 100));
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function normalizeText(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function classifyFood(food) {
    const name = normalizeText(food.name);
    if (/(cerveza|vino|licor|refresco|zumo|cafe|bebida)/.test(name)) return "drinks";
    if (/(atun|sardina|boqueron|mejillon|pescado|marisco|salmon|caballa|merluza)/.test(name)) return "fish";
    if (/(pollo|pavo|pechuga)/.test(name)) return "poultry";
    if (/(albondiga|cerdo|vacuno|chorizo|salchicha|bacon|embutido|hamburguesa)/.test(name)) return "redProcessed";
    if (/(huevo|tortilla)/.test(name)) return "eggs";
    if (/(lenteja|garbanzo|soja|alubia|judia|tofu|tempeh)/.test(name)) return "legumes";
    if (/(leche|yogur|queso|kefir|requeson)/.test(name)) return "dairy";
    if (/(nuez|nueces|almendra|avellana|cacahuete|pistacho|anacardo)/.test(name)) return "nuts";
    if (/(lechuga|tomate|brocoli|espinaca|zanahoria|pimiento|verdura|ensalada)/.test(name)) return "vegetables";
    if (/(manzana|naranja|platano|fresa|fruta|kiwi|pera|melon)/.test(name)) return "fruit";
    if (/(ketchup|cacao|aceituna|salsa|aceite|miel|azucar|galleta|chocolate)/.test(name)) return "extras";
    return "other";
  }

  function latestMetric() {
    return [...state.bodyMetrics].sort((a, b) => String(a.date).localeCompare(String(b.date))).at(-1) || null;
  }

  function bmr() {
    const profile = state.profile;
    const metric = latestMetric();
    if (metric?.tmb) return Number(metric.tmb);
    const sexAdjust = profile.sex === "female" ? -161 : 5;
    return (10 * profile.weight) + (6.25 * profile.height) - (5 * profile.age) + sexAdjust;
  }

  function expenditure(day) {
    const activity = day.activity || {};
    const base = bmr() * Number(state.profile.activity || 1.35);
    const stepsKcal = Number(activity.steps || 0) * 0.04;
    const workoutKcal = Number(activity.workoutKcal || 0);
    return Math.round(base + stepsKcal + workoutKcal);
  }

  function dailyGoals() {
    return { ...state.profile.goals };
  }

  function macroCalories(totals) {
    const protein = Number(totals.protein || 0) * 4;
    const carbs = Number(totals.carbs || 0) * 4;
    const fat = Number(totals.fat || 0) * 9;
    const total = protein + carbs + fat || 1;
    return {
      protein: Math.round((protein / total) * 100),
      carbs: Math.round((carbs / total) * 100),
      fat: Math.round((fat / total) * 100)
    };
  }

  function qualityScore(day) {
    const totals = day.totalNutrients || {};
    const goals = dailyGoals();
    const kcalRatio = goals.kcal ? Math.abs(Number(totals.kcal || 0) - goals.kcal) / goals.kcal : 1;
    const kcalScore = clamp(100 - (kcalRatio * 160), 0, 100);
    const proteinScore = clamp((Number(totals.protein || 0) / goals.protein) * 100, 0, 100);
    const fiberScore = clamp((Number(totals.fiber || 0) / goals.fiber) * 100, 0, 100);
    const sugarScore = Number(totals.sugar || 0) <= goals.sugar ? 100 : clamp(100 - ((totals.sugar - goals.sugar) / goals.sugar) * 120, 0, 100);
    const sodiumScore = Number(totals.sodium || 0) <= goals.sodium ? 100 : clamp(100 - ((totals.sodium - goals.sodium) / goals.sodium) * 100, 0, 100);
    const microKeys = ["calcium", "magnesium", "potassium", "vitD", "vitB12", "vitC", "folate", "omega3"];
    const microScore = microKeys.reduce((acc, key) => {
      const target = MICRO_TARGETS[key].goal;
      return acc + clamp((Number(totals[key] || 0) / target) * 100, 0, 100);
    }, 0) / microKeys.length;
    return Math.round((kcalScore * 0.22) + (proteinScore * 0.22) + (fiberScore * 0.15) + (sugarScore * 0.12) + (sodiumScore * 0.09) + (microScore * 0.20));
  }

  function categoryStats(day) {
    const totals = day.totalNutrients || {};
    const stats = {};
    (day.foods || []).forEach((food) => {
      const key = food.category || classifyFood(food);
      if (!stats[key]) stats[key] = { key, kcal: 0, protein: 0, count: 0, foods: [] };
      stats[key].kcal += Number(food.kcal || 0);
      stats[key].protein += Number(food.protein || 0);
      stats[key].count += 1;
      stats[key].foods.push(food);
    });
    return Object.values(stats)
      .map((item) => ({ ...item, share: totals.kcal ? (item.kcal / totals.kcal) * 100 : 0 }))
      .sort((a, b) => b.kcal - a.kcal);
  }

  function topFoodsBy(day, key, limit = 3) {
    return [...(day.foods || [])]
      .filter((food) => Number(food[key] || 0) > 0)
      .sort((a, b) => Number(b[key] || 0) - Number(a[key] || 0))
      .slice(0, limit);
  }

  function macroGoalItems(goals = dailyGoals()) {
    return [
      { key: "kcal", label: "Calorias", unit: "kcal", goal: goals.kcal, mode: "target" },
      { key: "protein", label: "Proteina", unit: "g", goal: goals.protein, mode: "min" },
      { key: "carbs", label: "Carbohidratos", unit: "g", goal: goals.carbs, mode: "target" },
      { key: "fat", label: "Grasa", unit: "g", goal: goals.fat, mode: "target" },
      { key: "fiber", label: "Fibra", unit: "g", goal: goals.fiber, mode: "min" },
      { key: "sugar", label: "Azucar", unit: "g", goal: goals.sugar, mode: "max" },
      { key: "sodium", label: "Sodio", unit: "mg", goal: goals.sodium, mode: "max" }
    ];
  }

  function microCoverage(day) {
    const totals = day.totalNutrients || {};
    const keys = ["calcium", "iron", "magnesium", "potassium", "zinc", "vitD", "vitB12", "vitC", "vitA", "folate", "omega3"];
    const avg = keys.reduce((acc, key) => acc + clamp(percent(totals[key], MICRO_TARGETS[key].goal), 0, 100), 0) / keys.length;
    return Math.round(avg);
  }

  function goalComparisons(day, includeMicros = true) {
    const totals = day.totalNutrients || {};
    const goals = dailyGoals();
    const items = macroGoalItems(goals);
    if (includeMicros) {
      items.push(
        { key: "calcium", label: "Calcio", unit: "mg", goal: MICRO_TARGETS.calcium.goal, mode: "min" },
        { key: "magnesium", label: "Magnesio", unit: "mg", goal: MICRO_TARGETS.magnesium.goal, mode: "min" },
        { key: "potassium", label: "Potasio", unit: "mg", goal: MICRO_TARGETS.potassium.goal, mode: "min" },
        { key: "vitD", label: "Vitamina D", unit: "ug", goal: MICRO_TARGETS.vitD.goal, mode: "min" },
        { key: "vitC", label: "Vitamina C", unit: "mg", goal: MICRO_TARGETS.vitC.goal, mode: "min" },
        { key: "omega3", label: "Omega-3", unit: "g", goal: MICRO_TARGETS.omega3.goal, mode: "min" }
      );
    }

    return items.map((item) => {
      const value = Number(totals[item.key] || 0);
      const ratio = item.goal ? value / item.goal : 0;
      let status = "ok";
      let severity = 0;
      if (item.mode === "max") {
        if (value > item.goal) {
          status = "over";
          severity = ((value - item.goal) / item.goal) * 100;
        }
      } else if (item.mode === "min") {
        if (value < item.goal * 0.9) {
          status = "short";
          severity = ((item.goal - value) / item.goal) * 100;
        }
      } else {
        if (value > item.goal * 1.1) {
          status = "over";
          severity = ((value - item.goal) / item.goal) * 100;
        } else if (value < item.goal * 0.9) {
          status = "short";
          severity = ((item.goal - value) / item.goal) * 100;
        }
      }
      const delta = status === "over" ? value - item.goal : item.goal - value;
      return { ...item, value, ratio, status, severity, delta };
    }).sort((a, b) => b.severity - a.severity);
  }

  function buildFoodRankings(day) {
    const foods = (day.foods || []).filter((food) => Number(food.kcal || 0) > 0);
    const totalKcal = Math.max(Number(day.totalNutrients?.kcal || 0), 1);
    const rank = (title, foodsForRank, metric) => ({
      title,
      rows: foodsForRank.slice(0, 5).map((food) => ({ food, ...metric(food, totalKcal) }))
    });

    return [
      rank("Mayor carga calorica", [...foods].sort((a, b) => b.kcal - a.kcal), (food, total) => ({
        value: `${number(food.kcal)} kcal`,
        detail: `${number((food.kcal / total) * 100)}% del dia`
      })),
      rank("Mejor proteina por kcal", [...foods]
        .filter((food) => Number(food.protein || 0) >= 3)
        .sort((a, b) => (b.protein / b.kcal) - (a.protein / a.kcal)), (food) => ({
        value: `${number((food.protein / food.kcal) * 100, 1)}g/100 kcal`,
        detail: `${number(food.protein, 1)}g proteina`
      })),
      rank("Mas grasa", topFoodsBy(day, "fat", 5), (food) => ({
        value: `${number(food.fat, 1)}g`,
        detail: `${number(food.kcal)} kcal`
      })),
      rank("Mas azucar", topFoodsBy(day, "sugar", 5), (food) => ({
        value: `${number(food.sugar, 1)}g`,
        detail: `${number(food.kcal)} kcal`
      })),
      rank("Mas sodio", topFoodsBy(day, "sodium", 5), (food) => ({
        value: `${number(food.sodium)}mg`,
        detail: `${number(food.kcal)} kcal`
      })),
      rank("Mas fibra", topFoodsBy(day, "fiber", 5), (food) => ({
        value: `${number(food.fiber, 1)}g`,
        detail: `${number(food.kcal)} kcal`
      }))
    ];
  }

  function foodGroupLabel(name) {
    return String(name || "Alimento")
      .split("+")[0]
      .replace(/\([^)]*\)/g, " ")
      .replace(/~?\b\d+([,.]\d+)?\s?(kg|g|ml|l|ud|uds|unidad|unidades)\b/gi, " ")
      .replace(/\bx\d+\b/gi, " ")
      .replace(/\b\d+\b/g, " ")
      .replace(/\s{2,}/g, " ")
      .trim() || String(name || "Alimento");
  }

  function foodGroupKey(name) {
    return normalizeText(foodGroupLabel(name)).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function globalFoodStats() {
    const stats = new Map();
    Object.entries(state.days).forEach(([date, day]) => {
      (day.foods || []).forEach((food) => {
        const key = foodGroupKey(food.name);
        if (!stats.has(key)) {
          stats.set(key, {
            key,
            name: foodGroupLabel(food.name),
            entries: 0,
            days: new Set(),
            kcal: 0,
            protein: 0,
            carbs: 0,
            fat: 0,
            fiber: 0,
            sugar: 0,
            sodium: 0,
            lastDate: date,
            category: food.category || classifyFood(food)
          });
        }
        const item = stats.get(key);
        item.entries += 1;
        item.days.add(date);
        item.kcal += Number(food.kcal || 0);
        item.protein += Number(food.protein || 0);
        item.carbs += Number(food.carbs || 0);
        item.fat += Number(food.fat || 0);
        item.fiber += Number(food.fiber || 0);
        item.sugar += Number(food.sugar || 0);
        item.sodium += Number(food.sodium || 0);
        if (date > item.lastDate) item.lastDate = date;
      });
    });
    return [...stats.values()].map((item) => ({
      ...item,
      dayCount: item.days.size,
      avgKcal: item.entries ? item.kcal / item.entries : 0,
      proteinDensity: item.kcal ? (item.protein / item.kcal) * 100 : 0,
      watchScore: (item.fat * 9) + (item.sodium / 18) + (item.sugar * 4)
    }));
  }

  function renderGlobalFoodRankingHtml() {
    const stats = globalFoodStats().filter((item) => item.entries > 0);
    if (!stats.length) return `<div class="empty">Sin alimentos registrados para ranking global.</div>`;

    const rank = (title, rows, value, detail) => `
      <section class="ranking-card">
        <h4>${escapeHtml(title)}</h4>
        <ol>
          ${rows.slice(0, 6).map((item) => `
            <li>
              <span>${escapeHtml(item.name)}</span>
              <strong>${escapeHtml(value(item))}</strong>
              <small>${escapeHtml(detail(item))}</small>
            </li>
          `).join("")}
        </ol>
      </section>
    `;

    const leastRepeated = [...stats]
      .sort((a, b) => a.entries - b.entries || a.dayCount - b.dayCount || a.kcal - b.kcal)
      .slice(0, 6);

    return [
      rank("Mas repetidos", [...stats].sort((a, b) => b.entries - a.entries || b.dayCount - a.dayCount), (item) => `${item.entries} veces`, (item) => `${item.dayCount} dias · ${number(item.kcal)} kcal total`),
      rank("Mas calorias acumuladas", [...stats].sort((a, b) => b.kcal - a.kcal), (item) => `${number(item.kcal)} kcal`, (item) => `${item.entries} veces · media ${number(item.avgKcal)} kcal`),
      rank("Mas proteina total", [...stats].sort((a, b) => b.protein - a.protein), (item) => `${number(item.protein, 1)}g`, (item) => `${number(item.proteinDensity, 1)}g/100 kcal · ${item.entries} veces`),
      rank("Mas fibra total", [...stats].sort((a, b) => b.fiber - a.fiber), (item) => `${number(item.fiber, 1)}g`, (item) => `${number(item.kcal)} kcal · ${item.entries} veces`),
      rank("A vigilar global", [...stats].sort((a, b) => b.watchScore - a.watchScore), (item) => `${number(item.fat, 1)}g grasa`, (item) => `${number(item.sodium)}mg sodio · ${number(item.sugar, 1)}g azucar`),
      rank("Aparecen menos", leastRepeated, (item) => `${item.entries} vez${item.entries === 1 ? "" : "es"}`, (item) => `Ultimo: ${formatDateKey(item.lastDate)} · ${number(item.kcal)} kcal total`)
    ].join("");
  }

  function buildRecommendations(day) {
    const totals = day.totalNutrients || {};
    const goals = dailyGoals();
    const cats = categoryStats(day);
    const reduce = [];
    const increase = [];
    const kcalBalance = Number(totals.kcal || 0) - goals.kcal;

    const heavyLowProtein = [...(day.foods || [])]
      .filter((food) => Number(food.kcal || 0) >= 120 && (Number(food.protein || 0) / Math.max(Number(food.kcal || 0), 1)) < 0.07)
      .sort((a, b) => Number(b.kcal || 0) - Number(a.kcal || 0))
      .slice(0, 2);

    if (kcalBalance > 80 && heavyLowProtein.length) {
      reduce.push({
        title: "Recortar calorias de baja saciedad",
        body: `${heavyLowProtein.map((food) => food.name).join(", ")} concentra kcal con poca proteina por kcal.`
      });
    }

    const redShare = cats.find((cat) => cat.key === "redProcessed");
    if (redShare && redShare.share >= 18) {
      reduce.push({
        title: "Bajar carne grasa o procesada",
        body: `${CATEGORY_META.redProcessed.label} aporta ${number(redShare.share)}% de las kcal de la fecha. Prioriza pollo, atun, sardinas o legumbres.`
      });
    }

    if (Number(totals.fat || 0) > goals.fat * 1.1) {
      const foods = topFoodsBy(day, "fat", 3).map((food) => food.name).join(", ");
      reduce.push({ title: "Controlar grasa total", body: `${foods} son los mayores aportes de grasa hoy.` });
    }

    if (Number(totals.sugar || 0) > goals.sugar) {
      const foods = topFoodsBy(day, "sugar", 3).map((food) => food.name).join(", ");
      reduce.push({ title: "Reducir azucar", body: `${foods} empujan el azucar por encima del objetivo.` });
    }

    if (Number(totals.sodium || 0) > goals.sodium) {
      const foods = topFoodsBy(day, "sodium", 3).map((food) => food.name).join(", ");
      reduce.push({ title: "Vigilar sodio", body: `${foods} son los principales focos de sodio.` });
    }

    if (Number(totals.cholesterol || 0) > 700) {
      reduce.push({ title: "Rotar fuentes animales", body: "Huevos, quesos y conservas elevan colesterol dietario. Alterna con legumbres, pescado azul y lacteos bajos en grasa." });
    }

    if (Number(totals.protein || 0) < goals.protein * 0.9) {
      increase.push({ title: "Subir proteina", body: `Faltan ${number(goals.protein - Number(totals.protein || 0))}g para tu objetivo. Buenas opciones: atun, pollo, yogur griego, soja texturizada o huevos.` });
    }

    if (Number(totals.fiber || 0) < goals.fiber * 0.85) {
      increase.push({ title: "Subir fibra", body: "Anade una racion de legumbre, verdura grande o fruta entera para mejorar saciedad y control glucemico." });
    }

    const microSuggestions = [
      ["potassium", "potasio", "verduras, patata, legumbres o fruta"],
      ["calcium", "calcio", "lacteos altos en proteina, sardinas con espina o tofu enriquecido"],
      ["vitD", "vitamina D", "pescado azul, huevos y exposicion solar prudente"],
      ["magnesium", "magnesio", "frutos secos, cacao puro y legumbres"],
      ["omega3", "omega-3", "sardinas, boquerones, caballa o nueces"],
      ["vitC", "vitamina C", "citricos, kiwi, pimiento o tomate"]
    ];

    microSuggestions.forEach(([key, label, source]) => {
      const target = MICRO_TARGETS[key].goal;
      if (Number(totals[key] || 0) < target * 0.75 && increase.length < 5) {
        increase.push({ title: `Aumentar ${label}`, body: `Cobertura baja. Usa ${source}.` });
      }
    });

    if (!reduce.length) {
      reduce.push({ title: "Sin recortes urgentes", body: "La fecha no muestra excesos claros. Mantén porciones y revisa el cierre de kcal." });
    }
    if (!increase.length) {
      increase.push({ title: "Base bastante completa", body: "Proteina, fibra y micronutrientes principales estan razonablemente cubiertos para esta fecha." });
    }

    return { reduce: reduce.slice(0, 5), increase: increase.slice(0, 5) };
  }

  function renderAll() {
    recalcAllDays();
    renderDate();
    renderDailyMetrics();
    renderActivityForm();
    renderFoodList();
    renderAnalysis();
    renderHistory();
    renderBody();
    renderProfileForms();
    syncNav();
    saveState();
  }

  function renderDate() {
    $("#active-date").value = state.activeDate;
    $("#date-label").textContent = state.activeDate === todayKey() ? "Hoy" : formatDateKey(state.activeDate, { weekday: true });
  }

  function renderDailyMetrics() {
    const day = getActiveDay();
    const totals = day.totalNutrients || {};
    const goals = dailyGoals();
    const spend = expenditure(day);
    const deficit = spend - Number(totals.kcal || 0);
    const score = qualityScore(day);
    const macroPct = macroCalories(totals);
    const remaining = goals.kcal - Number(totals.kcal || 0);
    $("#quality-pill").textContent = `Puntuacion ${score}/100`;
    $("#quality-pill").style.color = score >= 80 ? "var(--green)" : score >= 60 ? "var(--amber)" : "var(--red)";
    $("#quality-pill").style.background = score >= 80 ? "var(--green-2)" : score >= 60 ? "var(--amber-2)" : "var(--red-2)";

    const cards = [
      {
        label: "Calorias",
        value: `${number(totals.kcal)} kcal`,
        desc: remaining >= 0 ? `${number(remaining)} kcal restantes` : `${number(Math.abs(remaining))} kcal sobre objetivo`,
        trend: `Objetivo ${number(goals.kcal)} kcal`
      },
      {
        label: "Proteina",
        value: `${number(totals.protein)}g`,
        desc: `${number(percent(totals.protein, goals.protein))}% del objetivo`,
        trend: `Meta ${number(goals.protein)}g`
      },
      {
        label: "Balance",
        value: deficit >= 0 ? `${number(deficit)} kcal` : `+${number(Math.abs(deficit))}`,
        desc: deficit >= 300 && deficit <= 650 ? "Deficit en zona productiva" : deficit > 650 ? "Deficit agresivo" : deficit < 0 ? "Superavit estimado" : "Deficit suave",
        trend: `Gasto ${number(spend)} kcal`
      },
      {
        label: "Macros",
        value: `${macroPct.protein}/${macroPct.carbs}/${macroPct.fat}`,
        desc: "Proteina / carbos / grasa",
        trend: `${number(totals.fiber, 1)}g fibra, ${number(totals.sugar, 1)}g azucar`
      }
    ];

    $("#daily-metrics").innerHTML = cards.map((card) => `
      <article class="metric-card">
        <p class="eyebrow">${escapeHtml(card.label)}</p>
        <strong>${escapeHtml(card.value)}</strong>
        <p>${escapeHtml(card.desc)}</p>
        <p class="trend">${escapeHtml(card.trend)}</p>
      </article>
    `).join("");
  }

  function renderActivityForm() {
    const activity = getActiveDay().activity || {};
    $("#workout-type").value = activity.workout || "";
    $("#workout-kcal").value = activity.workoutKcal || "";
    $("#steps").value = activity.steps || "";
    $("#water").value = activity.water || "";
    $("#sleep").value = activity.sleep || "";
    $("#hunger").value = activity.hunger || "";
  }

  function renderFoodList() {
    const day = getActiveDay();
    $("#food-count").textContent = `${day.foods.length} alimentos`;
    if (!day.foods.length) {
      $("#food-list").innerHTML = `<div class="empty">Sin alimentos registrados en esta fecha.</div>`;
      return;
    }
    const totalKcal = Math.max(Number(day.totalNutrients.kcal || 0), 1);
    $("#food-list").innerHTML = day.foods.map((food, index) => {
      const category = CATEGORY_META[food.category || classifyFood(food)] || CATEGORY_META.other;
      const density = food.kcal ? (food.protein / food.kcal) * 100 : 0;
      return `
        <article class="food-row">
          <div class="food-main">
            <div class="food-name">
              <span>${escapeHtml(food.name)}</span>
              <span class="badge ${category.color}">${escapeHtml(category.label)}</span>
            </div>
            <div class="food-meta">
              <span>P ${number(food.protein, 1)}g</span>
              <span>C ${number(food.carbs, 1)}g</span>
              <span>G ${number(food.fat, 1)}g</span>
              <span>${number((food.kcal / totalKcal) * 100)}% kcal</span>
              <span>${number(density, 1)}g proteina/100 kcal</span>
            </div>
          </div>
          <div class="kcal-number">${number(food.kcal)}<br><span class="eyebrow">kcal</span></div>
          <button class="delete-food" type="button" data-delete-food="${index}" title="Eliminar" aria-label="Eliminar ${escapeHtml(food.name)}">
            <svg><use href="#icon-trash"></use></svg>
          </button>
        </article>
      `;
    }).join("");
  }

  function renderCategoryBreakdownHtml(day) {
    const cats = categoryStats(day);
    return cats.length ? cats.map((cat) => {
      const meta = CATEGORY_META[cat.key] || CATEGORY_META.other;
      return `
        <div class="category-row">
          <div class="row-top">
            <div class="row-title"><span class="badge ${meta.color}">${escapeHtml(meta.label)}</span></div>
            <div class="row-value">${number(cat.kcal)} kcal · ${number(cat.share)}%</div>
          </div>
          <div class="bar"><span class="${meta.color === "red" ? "danger" : meta.color === "amber" ? "warn" : meta.color}" style="width:${clamp(cat.share, 2, 100)}%"></span></div>
        </div>
      `;
    }).join("") : `<div class="empty">Sin grupos para clasificar.</div>`;
  }

  function renderBalanceFlagsHtml(day, limit = 10) {
    const comparisons = goalComparisons(day).filter((item) => item.status !== "ok").slice(0, limit);
    if (!comparisons.length) {
      return `<div class="empty">Sin desviaciones relevantes frente a tus objetivos.</div>`;
    }
    return comparisons.map((item) => {
      const unit = item.unit;
      const valueDigits = unit === "g" || unit === "ug" ? 1 : 0;
      const statusText = item.status === "over" ? "Pasado" : "Corto";
      const badgeClass = item.status === "over" ? "red" : "amber";
      const deltaText = item.status === "over" ? `+${number(item.delta, valueDigits)}${unit}` : `-${number(item.delta, valueDigits)}${unit}`;
      return `
        <article class="balance-card ${item.status}">
          <div class="row-top">
            <strong>${escapeHtml(item.label)}</strong>
            <span class="badge ${badgeClass}">${statusText}</span>
          </div>
          <p>${number(item.value, valueDigits)}${unit} / ${number(item.goal, valueDigits)}${unit}</p>
          <div class="bar"><span class="${item.status === "over" ? "danger" : "warn"}" style="width:${clamp(percent(item.value, item.goal), 3, 100)}%"></span></div>
          <small>${escapeHtml(deltaText)} frente al objetivo</small>
        </article>
      `;
    }).join("");
  }

  function renderMacroProgressHtml(day) {
    const totals = day.totalNutrients || {};
    return macroGoalItems().map((item) => {
      const value = Number(totals[item.key] || 0);
      const pct = percent(value, item.goal);
      const over = item.mode === "max" ? value > item.goal : pct > 110;
      const low = item.mode !== "max" && pct < 70;
      const barClass = over ? "danger" : low ? "warn" : "blue";
      return `
        <div class="progress-row">
          <div class="row-top">
            <div class="row-title">${escapeHtml(item.label)}</div>
            <div class="row-value">${number(value, item.unit === "g" ? 1 : 0)}${item.unit} / ${number(item.goal)}${item.unit}</div>
          </div>
          <div class="bar"><span class="${barClass}" style="width:${clamp(pct, 2, 100)}%"></span></div>
        </div>
      `;
    }).join("");
  }

  function renderMicroProgressHtml(day) {
    const totals = day.totalNutrients || {};
    return Object.entries(MICRO_TARGETS).map(([key, meta]) => {
      const value = Number(totals[key] || 0);
      const pct = percent(value, meta.goal);
      const statusClass = pct >= 90 ? "green" : pct >= 65 ? "amber" : "red";
      return `
        <div class="micro-item">
          <strong>${escapeHtml(meta.label)} <small>${number(value, meta.goal < 20 ? 1 : 0)}${meta.unit}</small></strong>
          <div class="bar"><span class="${statusClass === "red" ? "danger" : statusClass === "amber" ? "warn" : ""}" style="width:${clamp(pct, 3, 100)}%"></span></div>
        </div>
      `;
    }).join("");
  }

  function renderFoodRankingsHtml(day, compact = false) {
    if (!day.foods?.length) return `<div class="empty">Sin alimentos para generar ranking.</div>`;
    const rankings = buildFoodRankings(day).filter((group) => group.rows.length);
    return rankings.map((group) => `
      <section class="ranking-card">
        <h4>${escapeHtml(group.title)}</h4>
        <ol>
          ${group.rows.slice(0, compact ? 3 : 5).map((row) => `
            <li>
              <span>${escapeHtml(row.food.name)}</span>
              <strong>${escapeHtml(row.value)}</strong>
              <small>${escapeHtml(row.detail)}</small>
            </li>
          `).join("")}
        </ol>
      </section>
    `).join("");
  }

  function renderHistoryFoodsHtml(day) {
    if (!day.foods?.length) return `<div class="empty">Sin alimentos registrados.</div>`;
    return day.foods.map((food) => {
      const category = CATEGORY_META[food.category || classifyFood(food)] || CATEGORY_META.other;
      return `
        <div class="history-food-line">
          <span>${escapeHtml(food.name)}</span>
          <span class="badge ${category.color}">${escapeHtml(category.label)}</span>
          <strong>${number(food.kcal)} kcal</strong>
          <small>P ${number(food.protein, 1)}g · C ${number(food.carbs, 1)}g · G ${number(food.fat, 1)}g</small>
        </div>
      `;
    }).join("");
  }

  function renderHistoryAnalysisHtml(day) {
    const totals = day.totalNutrients || {};
    const goals = dailyGoals();
    const spend = expenditure(day);
    const deficit = spend - Number(totals.kcal || 0);
    const recs = buildRecommendations(day);
    const shortItems = goalComparisons(day).filter((item) => item.status === "short").slice(0, 5);
    const overItems = goalComparisons(day).filter((item) => item.status === "over").slice(0, 5);
    const itemText = (items, fallback) => items.length
      ? items.map((item) => `${item.label}: ${item.status === "over" ? "+" : "-"}${number(item.delta, item.unit === "g" || item.unit === "ug" ? 1 : 0)}${item.unit}`).join(" · ")
      : fallback;

    return `
      <div class="history-analysis-grid">
        <article class="summary-card">
          <span>Balance calorico</span>
          <strong>${deficit >= 0 ? number(deficit) : `+${number(Math.abs(deficit))}`} kcal</strong>
          <p>${deficit >= 300 && deficit <= 650 ? "Deficit productivo" : deficit > 650 ? "Deficit alto" : deficit < 0 ? "Superavit" : "Deficit suave"} · objetivo ${number(goals.kcal)} kcal</p>
        </article>
        <article class="summary-card">
          <span>Corto</span>
          <strong>${shortItems.length}</strong>
          <p>${escapeHtml(itemText(shortItems, "Sin carencias relevantes"))}</p>
        </article>
        <article class="summary-card">
          <span>Pasado</span>
          <strong>${overItems.length}</strong>
          <p>${escapeHtml(itemText(overItems, "Sin excesos relevantes"))}</p>
        </article>
      </div>
      <div class="history-analysis-columns">
        <div>
          <h4>Reducir</h4>
          <div class="recommendation-list compact">${recs.reduce.slice(0, 3).map(renderRecommendation).join("")}</div>
        </div>
        <div>
          <h4>Aumentar</h4>
          <div class="recommendation-list compact">${recs.increase.slice(0, 3).map(renderRecommendation).join("")}</div>
        </div>
      </div>
      <h4 class="history-subtitle">Corto y pasado</h4>
      <div class="balance-grid compact">${renderBalanceFlagsHtml(day, 6)}</div>
      <h4 class="history-subtitle">Ranking del dia</h4>
      <div class="ranking-grid compact">${renderFoodRankingsHtml(day, true)}</div>
    `;
  }

  function renderAnalysis() {
    const day = getActiveDay();
    const recs = buildRecommendations(day);
    $("#category-breakdown").innerHTML = renderCategoryBreakdownHtml(day);
    $("#balance-flags").innerHTML = renderBalanceFlagsHtml(day);
    $("#reduce-list").innerHTML = recs.reduce.map(renderRecommendation).join("");
    $("#increase-list").innerHTML = recs.increase.map(renderRecommendation).join("");
    $("#macro-progress").innerHTML = renderMacroProgressHtml(day);
    $("#food-rankings").innerHTML = renderFoodRankingsHtml(day);
    $("#micro-progress").innerHTML = renderMicroProgressHtml(day);
  }

  function renderRecommendation(item) {
    return `
      <article class="recommendation">
        <strong>${escapeHtml(item.title)}</strong>
        <p>${escapeHtml(item.body)}</p>
      </article>
    `;
  }

  function renderHistory() {
    const days = Object.entries(state.days)
      .map(([key, day]) => [key, normalizeDay(day)])
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-historyRange);
    const labels = days.map(([key]) => formatDateKey(key));
    const goals = dailyGoals();

    renderLineChart("kcal-chart", labels, [
      { label: "Kcal", values: days.map(([, day]) => day.totalNutrients.kcal || 0), color: "green" },
      { label: "Objetivo", values: days.map(() => goals.kcal), color: "goal" }
    ]);
    renderLineChart("protein-chart", labels, [
      { label: "Proteina", values: days.map(([, day]) => day.totalNutrients.protein || 0), color: "blue" },
      { label: "Objetivo", values: days.map(() => goals.protein), color: "goal" }
    ]);
    renderLineChart("balance-chart", labels, [
      { label: "Balance", values: days.map(([, day]) => expenditure(day) - Number(day.totalNutrients.kcal || 0)), color: "amber" },
      { label: "Zona media", values: days.map(() => 500), color: "goal" }
    ]);
    renderLineChart("score-chart", labels, [
      { label: "Puntuacion", values: days.map(([, day]) => qualityScore(day)), color: "violet" },
      { label: "Buen dia", values: days.map(() => 80), color: "goal" }
    ]);
    renderLineChart("fat-intake-chart", labels, [
      { label: "Grasa", values: days.map(([, day]) => day.totalNutrients.fat || 0), color: "red" },
      { label: "Objetivo", values: days.map(() => goals.fat), color: "goal" }
    ]);
    renderLineChart("fiber-chart", labels, [
      { label: "Fibra", values: days.map(([, day]) => day.totalNutrients.fiber || 0), color: "green" },
      { label: "Objetivo", values: days.map(() => goals.fiber), color: "goal" }
    ]);
    renderLineChart("sugar-chart", labels, [
      { label: "Azucar", values: days.map(([, day]) => day.totalNutrients.sugar || 0), color: "amber" },
      { label: "Maximo", values: days.map(() => goals.sugar), color: "goal" }
    ]);
    renderLineChart("sodium-chart", labels, [
      { label: "Sodio", values: days.map(([, day]) => day.totalNutrients.sodium || 0), color: "red" },
      { label: "Maximo", values: days.map(() => goals.sodium), color: "goal" }
    ]);
    renderLineChart("micro-coverage-chart", labels, [
      { label: "Cobertura", values: days.map(([, day]) => microCoverage(day)), color: "violet" },
      { label: "Objetivo", values: days.map(() => 85), color: "goal" }
    ]);
    $("#global-food-ranking").innerHTML = renderGlobalFoodRankingHtml();

    $("#history-list").innerHTML = days.length ? [...days].reverse().map(([key, day]) => {
      const totals = day.totalNutrients || {};
      const score = qualityScore(day);
      const workout = day.activity?.workout ? workoutLabel(day.activity.workout) : "Sin entrenamiento";
      return `
        <article class="history-row">
          <button class="history-summary" type="button" data-toggle-day="${escapeHtml(key)}" aria-expanded="false">
            <div>
              <strong>${escapeHtml(formatDateKey(key, { weekday: true }))}</strong>
              <div class="history-meta">
                <span>${number(totals.kcal)} kcal</span>
                <span>P ${number(totals.protein)}g</span>
                <span>Fibra ${number(totals.fiber, 1)}g</span>
                <span>${escapeHtml(workout)}</span>
              </div>
            </div>
            <span class="badge ${score >= 80 ? "green" : score >= 60 ? "amber" : "red"}">${score}/100</span>
            <span class="history-chevron" aria-hidden="true">⌄</span>
          </button>
          <div class="history-day-content" data-history-content="${escapeHtml(key)}">
            <div class="history-tabs" role="tablist" aria-label="Detalle de ${escapeHtml(formatDateKey(key))}">
              <button class="history-tab active" type="button" data-history-tab="foods" data-history-key="${escapeHtml(key)}">Alimentos</button>
              <button class="history-tab" type="button" data-history-tab="analysis" data-history-key="${escapeHtml(key)}">Analisis</button>
            </div>
            <div class="history-panel open" data-history-panel="foods" data-history-key="${escapeHtml(key)}">
              ${renderHistoryFoodsHtml(day)}
            </div>
            <div class="history-panel" data-history-panel="analysis" data-history-key="${escapeHtml(key)}">
              ${renderHistoryAnalysisHtml(day)}
            </div>
          </div>
        </article>
      `;
    }).join("") : `<div class="empty">Sin historial registrado.</div>`;
  }

  function workoutLabel(key) {
    return {
      circuit_25: "Circuito 25 min",
      circuit_40: "Circuito 40 min",
      gym_40: "Gimnasio 40 min",
      gym_60: "Gimnasio 60 min",
      walk_30: "Caminata 30 min",
      walk_60: "Caminata 60 min",
      custom: "Actividad personalizada"
    }[key] || "Entrenamiento";
  }

  function renderLineChart(containerId, labels, series) {
    const container = $(`#${containerId}`);
    if (!container) return;
    const values = series.flatMap((item) => item.values).filter((value) => Number.isFinite(Number(value)));
    if (!values.length) {
      container.innerHTML = `<div class="empty">Sin datos para graficar.</div>`;
      return;
    }
    const width = 640;
    const height = 260;
    const padLeft = 44;
    const padRight = 18;
    const padTop = 18;
    const padBottom = 42;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const tightRange = minValue > 20 && ((maxValue - minValue) / Math.max(maxValue, 1)) < 0.35;
    const min = tightRange ? Math.floor(minValue * 0.97) : Math.min(0, Math.floor(minValue * 1.12));
    const max = Math.ceil(maxValue * (tightRange ? 1.03 : 1.12)) || 1;
    const y = (value) => padTop + (1 - ((value - min) / (max - min || 1))) * plotH;
    const x = (index) => labels.length <= 1 ? padLeft + plotW / 2 : padLeft + (index / (labels.length - 1)) * plotW;
    const grid = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
      const yy = padTop + ratio * plotH;
      const value = max - ratio * (max - min);
      return `<line class="chart-grid" x1="${padLeft}" y1="${yy}" x2="${width - padRight}" y2="${yy}"></line><text class="chart-label" x="6" y="${yy + 4}">${number(value)}</text>`;
    }).join("");
    const paths = series.map((item) => {
      const points = item.values.map((value, index) => [x(index), y(Number(value || 0))]);
      const path = points.map((point, index) => `${index ? "L" : "M"}${point[0].toFixed(2)} ${point[1].toFixed(2)}`).join(" ");
      const colorClass = ["blue", "red", "amber", "violet"].includes(item.color) ? item.color : "";
      const className = item.color === "goal" ? "chart-goal" : `chart-line ${colorClass}`;
      const circles = item.color === "goal" ? "" : points.map((point) => `<circle class="chart-point ${colorClass}" cx="${point[0].toFixed(2)}" cy="${point[1].toFixed(2)}" r="4"></circle>`).join("");
      return `<path class="${className}" d="${path}"></path>${circles}`;
    }).join("");
    const xLabels = labels.map((label, index) => `<text class="chart-label" x="${x(index)}" y="${height - 13}" text-anchor="middle">${escapeHtml(label)}</text>`).join("");
    container.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img">
        ${grid}
        <line class="chart-axis" x1="${padLeft}" y1="${height - padBottom}" x2="${width - padRight}" y2="${height - padBottom}"></line>
        ${paths}
        ${xLabels}
      </svg>
    `;
  }

  function renderBody() {
    const metrics = [...state.bodyMetrics].sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const labels = metrics.map((metric) => formatDateKey(dateKeyFromIso(metric.date)));
    renderLineChart("weight-chart", labels, [{ label: "Peso", values: metrics.map((metric) => metric.weight || 0), color: "green" }]);
    renderLineChart("fat-chart", labels, [{ label: "Grasa", values: metrics.map((metric) => metric.fat || 0), color: "red" }]);
    renderLineChart("muscle-chart", labels, [{ label: "Masa muscular", values: metrics.map((metric) => metric.muscleKg || metric.muscle || 0), color: "blue" }]);
    renderLineChart("tmb-chart", labels, [{ label: "TMB", values: metrics.map((metric) => metric.tmb || 0), color: "amber" }]);
    renderLineChart("water-body-chart", labels, [{ label: "Agua", values: metrics.map((metric) => metric.water || 0), color: "violet" }]);
    renderLineChart("visceral-chart", labels, [{ label: "Visceral", values: metrics.map((metric) => metric.visceral || 0), color: "red" }]);

    if (metrics.length < 2) {
      $("#body-comparison").innerHTML = `<div class="empty">Anade otro registro para comparar.</div>`;
      return;
    }
    const first = metrics[0];
    const last = metrics.at(-1);
    const firstDate = formatDateKey(dateKeyFromIso(first.date));
    const lastDate = formatDateKey(dateKeyFromIso(last.date));
    const rows = [
      ["Peso", "weight", "kg", true],
      ["Grasa", "fat", "%", true],
      ["Musculo", "muscle", "%", false],
      ["Masa muscular", "muscleKg", "kg", false],
      ["Visceral", "visceral", "", true],
      ["TMB", "tmb", "kcal", false],
      ["Agua", "water", "%", false]
    ];
    $("#body-comparison").innerHTML = `
      <div class="comparison-table">
        <div class="comparison-header">
          <span>Metrica</span>
          <span>Inicio <small>${escapeHtml(firstDate)}</small></span>
          <span>Actual <small>${escapeHtml(lastDate)}</small></span>
          <span>Cambio</span>
        </div>
        ${rows.map(([label, key, unit, lowerIsGood]) => {
      const start = Number(first[key] || 0);
      const current = Number(last[key] || 0);
      if (!start || !current) return "";
      const diff = current - start;
      const good = lowerIsGood ? diff < 0 : diff > 0;
      const badgeClass = diff === 0 ? "gray" : good ? "green" : "red";
      return `
        <div class="comparison-row">
          <div class="comparison-metric">
            <strong>${escapeHtml(label)}</strong>
            <small>${escapeHtml(firstDate)} → ${escapeHtml(lastDate)}</small>
          </div>
          <span class="comparison-value"><small>${escapeHtml(firstDate)}</small>${number(start, 1)}${unit}</span>
          <span class="comparison-value"><small>${escapeHtml(lastDate)}</small>${number(current, 1)}${unit}</span>
          <span class="badge ${badgeClass}">${diff > 0 ? "+" : ""}${number(diff, 1)}${unit}</span>
        </div>
      `;
        }).join("")}
      </div>
    `;
  }

  function renderProfileForms() {
    const profile = state.profile;
    $("#profile-age").value = profile.age || "";
    $("#profile-sex").value = profile.sex || "male";
    $("#profile-weight").value = profile.weight || "";
    $("#profile-height").value = profile.height || "";
    $("#profile-activity").value = String(profile.activity || 1.35);
    $("#goal-kcal").value = profile.goals.kcal || "";
    $("#goal-protein").value = profile.goals.protein || "";
    $("#goal-carbs").value = profile.goals.carbs || "";
    $("#goal-fat").value = profile.goals.fat || "";
    $("#goal-fiber").value = profile.goals.fiber || "";
    $("#goal-sugar").value = profile.goals.sugar || "";
    $("#goal-sodium").value = profile.goals.sodium || "";
    $("#api-provider").value = state.provider || "groq";
    $("#api-model").value = state.model || "";
    $("#api-key").value = state.apiKey || "";

    const metric = latestMetric();
    $("#body-weight").placeholder = metric?.weight || "75.0";
    $("#body-fat").placeholder = metric?.fat || "22.0";
    $("#body-muscle").placeholder = metric?.muscle || "50.0";
    $("#body-muscle-kg").placeholder = metric?.muscleKg || "55.0";
    $("#body-visceral").placeholder = metric?.visceral || "6";
    $("#body-tmb").placeholder = metric?.tmb || "1630";
    $("#body-water").placeholder = metric?.water || "56";
  }

  function syncNav() {
    $$(".view").forEach((view) => view.classList.toggle("active", view.id === `view-${state.activeSection}`));
    $$("[data-section]").forEach((button) => button.classList.toggle("active", button.dataset.section === state.activeSection));
  }

  function showSection(section) {
    state.activeSection = section;
    syncNav();
    saveState();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function addManualFood(event) {
    event.preventDefault();
    const name = $("#food-name").value.trim();
    const kcal = parseNumber($("#food-kcal").value);
    if (!name || !kcal) {
      showToast("Falta nombre o kcal");
      return;
    }
    const food = normalizeFood({
      name,
      kcal,
      protein: parseNumber($("#food-protein").value),
      carbs: parseNumber($("#food-carbs").value),
      fat: parseNumber($("#food-fat").value),
      fiber: parseNumber($("#food-fiber").value),
      sugar: parseNumber($("#food-sugar").value),
      sodium: parseNumber($("#food-sodium").value)
    });
    getActiveDay().foods.push(food);
    recalcActiveDay();
    saveState();
    $("#manual-food-form").reset();
    renderAll();
    showToast("Alimento anadido");
  }

  function saveActivity(event) {
    event.preventDefault();
    const day = getActiveDay();
    day.activity = {
      ...day.activity,
      workout: $("#workout-type").value,
      workoutKcal: parseNumber($("#workout-kcal").value),
      steps: parseNumber($("#steps").value),
      water: parseNumber($("#water").value),
      sleep: parseNumber($("#sleep").value),
      hunger: parseNumber($("#hunger").value)
    };
    day.workout = day.activity.workout;
    saveState();
    renderAll();
    showToast("Actividad guardada");
  }

  function saveBodyMetrics(event) {
    event.preventDefault();
    const current = latestMetric() || {};
    const metric = {
      date: new Date(`${state.activeDate}T12:00:00`).toISOString(),
      weight: parseNumber($("#body-weight").value) || current.weight || null,
      fat: parseNumber($("#body-fat").value) || current.fat || null,
      muscle: parseNumber($("#body-muscle").value) || current.muscle || null,
      muscleKg: parseNumber($("#body-muscle-kg").value) || current.muscleKg || null,
      visceral: parseNumber($("#body-visceral").value) || current.visceral || null,
      tmb: parseNumber($("#body-tmb").value) || current.tmb || null,
      waist: parseNumber($("#body-waist").value) || current.waist || null,
      water: parseNumber($("#body-water").value) || current.water || null
    };
    state.bodyMetrics = state.bodyMetrics.filter((item) => dateKeyFromIso(item.date) !== state.activeDate);
    state.bodyMetrics.push(metric);
    state.bodyMetrics.sort((a, b) => String(a.date).localeCompare(String(b.date)));
    $("#body-form").reset();
    saveState();
    renderAll();
    showToast("Metricas guardadas");
  }

  function saveProfile(event) {
    event.preventDefault();
    state.profile = {
      ...state.profile,
      age: parseNumber($("#profile-age").value) || state.profile.age,
      sex: $("#profile-sex").value,
      weight: parseNumber($("#profile-weight").value) || state.profile.weight,
      height: parseNumber($("#profile-height").value) || state.profile.height,
      activity: parseNumber($("#profile-activity").value) || state.profile.activity,
      goals: {
        kcal: parseNumber($("#goal-kcal").value) || state.profile.goals.kcal,
        protein: parseNumber($("#goal-protein").value) || state.profile.goals.protein,
        carbs: parseNumber($("#goal-carbs").value) || state.profile.goals.carbs,
        fat: parseNumber($("#goal-fat").value) || state.profile.goals.fat,
        fiber: parseNumber($("#goal-fiber").value) || state.profile.goals.fiber,
        sugar: parseNumber($("#goal-sugar").value) || state.profile.goals.sugar,
        sodium: parseNumber($("#goal-sodium").value) || state.profile.goals.sodium
      }
    };
    saveState();
    renderAll();
    showToast("Perfil guardado");
  }

  function saveApi(event) {
    event.preventDefault();
    state.provider = $("#api-provider").value;
    state.model = $("#api-model").value.trim() || (state.provider === "groq" ? "llama-3.3-70b-versatile" : "meta-llama/llama-3.3-70b-instruct");
    state.apiKey = $("#api-key").value.trim();
    saveState();
    showToast("IA guardada en este dispositivo");
  }

  async function callAI(prompt, systemPrompt) {
    if (!state.apiKey) throw new Error("Guarda una API key en Perfil");
    const isGroq = state.provider === "groq";
    const url = isGroq
      ? "https://api.groq.com/openai/v1/chat/completions"
      : "https://openrouter.ai/api/v1/chat/completions";
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${state.apiKey}`
    };
    if (!isGroq) {
      headers["HTTP-Referer"] = "https://nutritrack.local";
      headers["X-Title"] = "NutriTrack Pro";
    }
    const body = {
      model: state.model || (isGroq ? "llama-3.3-70b-versatile" : "meta-llama/llama-3.3-70b-instruct"),
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt }
      ],
      temperature: 0.25,
      max_tokens: 1600
    };
    const response = await fetch(url, { method: "POST", headers, body: JSON.stringify(body) });
    if (!response.ok) throw new Error(`API ${response.status}`);
    const data = await response.json();
    return data.choices?.[0]?.message?.content || "";
  }

  async function analyzeFoodWithAI() {
    const text = $("#ai-food-text").value.trim();
    if (!text) return;
    const output = $("#assistant-output");
    output.classList.add("visible");
    output.textContent = "Analizando alimentos...";
    try {
      const system = `Eres nutricionista deportivo. Responde solo JSON valido, sin markdown. Formato:
{"foods":[{"name":"alimento con cantidad","kcal":0,"protein":0,"carbs":0,"fat":0,"fiber":0,"sugar":0,"calcium":0,"iron":0,"magnesium":0,"potassium":0,"zinc":0,"vitD":0,"vitB12":0,"vitC":0,"vitA":0,"folate":0,"omega3":0,"phosphorus":0,"sodium":0,"cholesterol":0}],"summary":"resumen breve"}
Usa peso cocinado cuando proceda y estima con tablas nutricionales habituales.`;
      const raw = await callAI(`Perfil: ${JSON.stringify(state.profile)}\nAlimentos: ${text}`, system);
      const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
      const day = getActiveDay();
      (parsed.foods || []).map(normalizeFood).forEach((food) => day.foods.push(food));
      recalcActiveDay();
      $("#ai-food-text").value = "";
      output.textContent = parsed.summary || "Alimentos anadidos.";
      saveState();
      renderAll();
      showToast("Alimentos IA anadidos");
    } catch (error) {
      output.textContent = `No se pudo analizar: ${error.message}`;
    }
  }

  async function analyzeDayWithAI() {
    const day = getActiveDay();
    if (!day.foods.length) {
      showToast("No hay alimentos en esta fecha");
      return;
    }
    const output = $("#analysis-ai-output");
    output.classList.add("visible");
    output.textContent = "Preparando analisis...";
    try {
      const recs = buildRecommendations(day);
      const prompt = `
Perfil: ${JSON.stringify(state.profile)}
Fecha: ${state.activeDate}
Totales: ${JSON.stringify(day.totalNutrients)}
Actividad: ${JSON.stringify(day.activity)}
Alimentos: ${JSON.stringify(day.foods.map((food) => ({ name: food.name, kcal: food.kcal, protein: food.protein, carbs: food.carbs, fat: food.fat, fiber: food.fiber, sugar: food.sugar, sodium: food.sodium })))}
Motor local: ${JSON.stringify(recs)}
Responde en espanol con: 1 balance calorico, 2 alimentos a reducir, 2 alimentos o grupos a aumentar, y cierre practico para la proxima comida. Maximo 220 palabras.`;
      output.textContent = await callAI(prompt, "Eres un nutricionista deportivo claro, directo y prudente.");
    } catch (error) {
      output.textContent = `No se pudo generar analisis: ${error.message}`;
    }
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `nutritrack-pro-${todayKey()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function importData(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result || "{}"));
        state = normalizeState(mergeState(createDefaultState(), imported));
        saveState();
        renderAll();
        showToast("Datos importados");
      } catch (error) {
        showToast("JSON no valido");
      }
    };
    reader.readAsText(file);
  }

  function resetData() {
    if (!confirm("Borrar todos los datos guardados en esta app?")) return;
    localStorage.removeItem(STORAGE_KEY);
    state = createDefaultState();
    renderAll();
    showToast("Datos reiniciados");
  }

  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function bindEvents() {
    $$("[data-section]").forEach((button) => {
      button.addEventListener("click", () => showSection(button.dataset.section));
    });

    $("#active-date").addEventListener("change", (event) => {
      state.activeDate = event.target.value || todayKey();
      getActiveDay();
      renderAll();
    });

    $("#manual-food-form").addEventListener("submit", addManualFood);
    $("#activity-form").addEventListener("submit", saveActivity);
    $("#body-form").addEventListener("submit", saveBodyMetrics);
    $("#profile-form").addEventListener("submit", saveProfile);
    $("#api-form").addEventListener("submit", saveApi);

    $("#workout-type").addEventListener("change", () => {
      const value = $("#workout-type").value;
      $("#workout-kcal").value = value === "custom" ? "" : WORKOUT_KCAL[value] || "";
    });

    $("#food-list").addEventListener("click", (event) => {
      const button = event.target.closest("[data-delete-food]");
      if (!button) return;
      const index = Number(button.dataset.deleteFood);
      getActiveDay().foods.splice(index, 1);
      recalcActiveDay();
      renderAll();
      showToast("Alimento eliminado");
    });

    $("#clear-day").addEventListener("click", () => {
      if (!confirm("Borrar todos los alimentos de esta fecha?")) return;
      getActiveDay().foods = [];
      recalcActiveDay();
      renderAll();
      showToast("Dia limpiado");
    });

    $("#history-list").addEventListener("click", (event) => {
      const toggle = event.target.closest("[data-toggle-day]");
      if (toggle) {
        const key = toggle.dataset.toggleDay;
        const row = toggle.closest(".history-row");
        const content = row?.querySelector(`[data-history-content="${key}"]`);
        const isOpen = content?.classList.toggle("open");
        row?.classList.toggle("expanded", Boolean(isOpen));
        toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
        return;
      }

      const button = event.target.closest("[data-history-tab]");
      if (!button) return;
      const key = button.dataset.historyKey;
      const tab = button.dataset.historyTab;
      const row = button.closest(".history-row");
      if (!row) return;
      $$(`[data-history-key="${key}"][data-history-tab]`, row).forEach((item) => item.classList.toggle("active", item === button));
      $$(`[data-history-key="${key}"][data-history-panel]`, row).forEach((panel) => panel.classList.toggle("open", panel.dataset.historyPanel === tab));
    });

    $$(".range-button").forEach((button) => {
      button.addEventListener("click", () => {
        historyRange = Number(button.dataset.range);
        $$(".range-button").forEach((item) => item.classList.toggle("active", item === button));
        renderHistory();
      });
    });

    $("#ai-add-food").addEventListener("click", analyzeFoodWithAI);
    $("#ai-day-analysis").addEventListener("click", analyzeDayWithAI);
    $("#export-data").addEventListener("click", exportData);
    $("#import-data").addEventListener("click", () => $("#import-file").click());
    $("#import-file").addEventListener("change", (event) => importData(event.target.files?.[0]));
    $("#reset-data").addEventListener("click", resetData);

    $("#install-app").addEventListener("click", async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
      } else {
        showToast("Instalable desde el menu del navegador");
      }
    });

    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredInstallPrompt = event;
    });
  }

  async function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    try {
      await navigator.serviceWorker.register("sw.js");
    } catch (error) {
      console.warn("Service worker no disponible", error);
    }
  }

  bindEvents();
  renderAll();
  registerServiceWorker();
})();

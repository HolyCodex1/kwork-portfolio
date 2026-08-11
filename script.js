const rates = {
  refresh: { label: "Косметический ремонт", price: 8500, weeks: 0.09 },
  standard: { label: "Капитальный ремонт", price: 16500, weeks: 0.15 },
  premium: { label: "Премиум под ключ", price: 28500, weeks: 0.22 },
};

const propertyMultipliers = {
  new: { label: "Новостройка", multiplier: 1 },
  secondary: { label: "Вторичное жилье", multiplier: 1.14 },
  house: { label: "Дом / коттедж", multiplier: 1.22 },
};

const options = {
  electric: { label: "Электрика", price: 1850, weeks: 0.018 },
  plumbing: { label: "Сантехника", price: 2300, weeks: 0.02 },
  design: { label: "Дизайн-проект", price: 3200, weeks: 0.035 },
  trash: { label: "Вывоз мусора", price: 650, weeks: 0.006 },
  materials: { label: "Закупка материалов", price: 1100, weeks: 0.01 },
  supervision: { label: "Авторский надзор", price: 2400, weeks: 0.02 },
};

const demoLeads = [
  {
    name: "Мария С.",
    project: "Капитальный ремонт, 72 м²",
    budget: "1 544 000 ₽",
    status: "Новая заявка",
  },
  {
    name: "Игорь П.",
    project: "Премиум под ключ, 118 м²",
    budget: "4 011 000 ₽",
    status: "На замер",
  },
  {
    name: "Елена К.",
    project: "Косметический ремонт, 43 м²",
    budget: "421 000 ₽",
    status: "Уточнить",
  },
];

const form = document.querySelector("#quoteForm");
const areaInput = document.querySelector("#area");
const propertyInput = document.querySelector("#propertyType");
const repairInput = document.querySelector("#repairType");
const startInput = document.querySelector("#startDate");
const totalPrice = document.querySelector("#totalPrice");
const quoteLines = document.querySelector("#quoteLines");
const timeline = document.querySelector("#timeline");
const leadQuality = document.querySelector("#leadQuality");
const leadRows = document.querySelector("#leadRows");
const toast = document.querySelector("#toast");
const managerBrief = document.querySelector("#managerBrief");
const copyBrief = document.querySelector("#copyBrief");
const rateRefresh = document.querySelector("#rateRefresh");
const rateStandard = document.querySelector("#rateStandard");
const ratePremium = document.querySelector("#ratePremium");

const currency = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

function selectedOptions() {
  return [...document.querySelectorAll('.option-set input[type="checkbox"]:checked')].map((input) => input.value);
}

function calculateQuote() {
  rates.refresh.price = Number(rateRefresh.value) || rates.refresh.price;
  rates.standard.price = Number(rateStandard.value) || rates.standard.price;
  rates.premium.price = Number(ratePremium.value) || rates.premium.price;

  const area = Math.max(Number(areaInput.value) || 0, 18);
  const repair = rates[repairInput.value];
  const property = propertyMultipliers[propertyInput.value];
  const activeOptions = selectedOptions();
  const base = area * repair.price * property.multiplier;
  const optionTotal = activeOptions.reduce((sum, key) => sum + area * options[key].price, 0);
  const urgencyMultiplier = startInput.value === "now" ? 1.06 : 1;
  const total = Math.round((base + optionTotal) * urgencyMultiplier / 1000) * 1000;
  const weeks = Math.max(
    Math.ceil(area * repair.weeks + activeOptions.reduce((sum, key) => sum + area * options[key].weeks, 0)),
    3
  );

  return {
    area,
    total,
    weeks,
    repair,
    property,
    activeOptions,
    base,
    optionTotal,
  };
}

function renderQuote() {
  const quote = calculateQuote();
  totalPrice.textContent = currency.format(quote.total);
  timeline.textContent = `${quote.weeks}-${quote.weeks + 2} недель`;

  const optionLabels = quote.activeOptions.map((key) => options[key].label).join(", ") || "Без дополнительных работ";
  const minRange = Math.round(quote.total * 0.9 / 1000) * 1000;
  const maxRange = Math.round(quote.total * 1.15 / 1000) * 1000;
  document.querySelector("#rangeNote").textContent = `Ориентир: ${currency.format(minRange)} - ${currency.format(maxRange)} после замера`;
  quoteLines.innerHTML = `
    <div class="quote-line"><span>Объект</span><strong>${quote.property.label}</strong></div>
    <div class="quote-line"><span>Площадь</span><strong>${quote.area} м²</strong></div>
    <div class="quote-line"><span>Класс</span><strong>${quote.repair.label}</strong></div>
    <div class="quote-line"><span>Опции</span><strong>${optionLabels}</strong></div>
  `;

  const quality = quote.total > 1200000 ? "Высокий бюджет, приоритетная заявка" : "Средний бюджет, нужна консультация";
  leadQuality.innerHTML = `<i data-lucide="badge-check"></i>${quality}`;
  managerBrief.textContent = `${quote.property.label}, ${quote.area} м², ${quote.repair.label.toLowerCase()}, опции: ${optionLabels}. Бюджет: ${currency.format(minRange)} - ${currency.format(maxRange)}. Срок: ${quote.weeks}-${quote.weeks + 2} недель.`;
  window.lucide?.createIcons();
}

function renderLeads(extraLead) {
  const leads = extraLead ? [extraLead, ...demoLeads] : demoLeads;
  leadRows.innerHTML = leads
    .map(
      (lead) => `
        <tr>
          <td>${lead.name}</td>
          <td>${lead.project}</td>
          <td><strong>${lead.budget}</strong></td>
          <td><span class="status">${lead.status}</span></td>
        </tr>
      `
    )
    .join("");
}

function showToast() {
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2400);
}

form.addEventListener("input", renderQuote);

[rateRefresh, rateStandard, ratePremium].forEach((input) => {
  input.addEventListener("input", renderQuote);
});

copyBrief.addEventListener("click", async () => {
  const text = managerBrief.textContent;
  try {
    await navigator.clipboard.writeText(text);
    toast.textContent = "Бриф скопирован";
  } catch {
    toast.textContent = text;
  }
  showToast();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const quote = calculateQuote();
  const name = document.querySelector("#clientName").value.trim() || "Демо клиент";
  const lead = {
    name,
    project: `${quote.repair.label}, ${quote.area} м²`,
    budget: currency.format(quote.total),
    status: "Новая заявка",
  };

  renderLeads(lead);
  toast.textContent = "Заявка добавлена в демо CRM";
  showToast();
  document.querySelector("#leads").scrollIntoView({ behavior: "smooth", block: "start" });
  window.setTimeout(() => {
    window.location.href = "./thanks.html";
  }, 900);
});

renderQuote();
renderLeads();
window.lucide?.createIcons();

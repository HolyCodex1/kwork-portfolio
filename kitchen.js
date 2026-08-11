const facadeRates = {
  laminate: { label: "ЛДСП / пластик", price: 52000, weeks: 3 },
  painted: { label: "Крашеный МДФ", price: 76000, weeks: 5 },
  veneer: { label: "Шпон / массив", price: 118000, weeks: 7 },
};

const layoutMultipliers = {
  straight: { label: "Прямая кухня", multiplier: 1 },
  corner: { label: "Угловая кухня", multiplier: 1.18 },
  uShape: { label: "П-образная кухня", multiplier: 1.36 },
};

const countertopRates = {
  chipboard: { label: "Влагостойкая ЛДСП", price: 9500 },
  compact: { label: "Компакт-плита", price: 18500 },
  stone: { label: "Искусственный камень", price: 32000 },
};

const extras = {
  softClose: { label: "Доводчики", price: 18000, weeks: 0 },
  drawers: { label: "Выдвижные ящики", price: 36000, weeks: 1 },
  lighting: { label: "Подсветка", price: 22000, weeks: 0 },
  appliances: { label: "Встроенная техника", price: 145000, weeks: 1 },
  delivery: { label: "Доставка", price: 9000, weeks: 0 },
  install: { label: "Монтаж", price: 42000, weeks: 1 },
};

const demoLeads = [
  {
    name: "Ольга М.",
    project: "Угловая кухня, 4.8 м",
    budget: "548 000 ₽",
    status: "Новый расчет",
  },
  {
    name: "Алексей Р.",
    project: "Прямая кухня, 3.2 м",
    budget: "286 000 ₽",
    status: "Назначить замер",
  },
  {
    name: "Наталья К.",
    project: "П-образная кухня, 6.1 м",
    budget: "1 042 000 ₽",
    status: "Дизайн-проект",
  },
];

const form = document.querySelector("#kitchenForm");
const layoutInput = document.querySelector("#layout");
const lengthInput = document.querySelector("#length");
const facadeInput = document.querySelector("#facade");
const countertopInput = document.querySelector("#countertop");
const totalPrice = document.querySelector("#totalPrice");
const rangeNote = document.querySelector("#rangeNote");
const quoteLines = document.querySelector("#quoteLines");
const timeline = document.querySelector("#timeline");
const managerBrief = document.querySelector("#managerBrief");
const leadQuality = document.querySelector("#leadQuality");
const leadRows = document.querySelector("#leadRows");
const copyBrief = document.querySelector("#copyBrief");
const toast = document.querySelector("#toast");
const rateLaminate = document.querySelector("#rateLaminate");
const ratePainted = document.querySelector("#ratePainted");
const rateVeneer = document.querySelector("#rateVeneer");

const currency = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

function selectedExtras() {
  return [...document.querySelectorAll('.option-set input[type="checkbox"]:checked')].map((input) => input.value);
}

function calculateKitchen() {
  facadeRates.laminate.price = Number(rateLaminate.value) || facadeRates.laminate.price;
  facadeRates.painted.price = Number(ratePainted.value) || facadeRates.painted.price;
  facadeRates.veneer.price = Number(rateVeneer.value) || facadeRates.veneer.price;

  const length = Math.max(Number(lengthInput.value) || 0, 1.6);
  const layout = layoutMultipliers[layoutInput.value];
  const facade = facadeRates[facadeInput.value];
  const countertop = countertopRates[countertopInput.value];
  const activeExtras = selectedExtras();
  const corpus = length * facade.price * layout.multiplier;
  const countertopTotal = length * countertop.price;
  const extrasTotal = activeExtras.reduce((sum, key) => sum + extras[key].price, 0);
  const total = Math.round((corpus + countertopTotal + extrasTotal) / 1000) * 1000;
  const weeks = Math.max(
    facade.weeks + Math.ceil(length / 3) + activeExtras.reduce((sum, key) => sum + extras[key].weeks, 0),
    4
  );

  return {
    length,
    layout,
    facade,
    countertop,
    activeExtras,
    total,
    weeks,
  };
}

function renderQuote() {
  const quote = calculateKitchen();
  const extraLabels = quote.activeExtras.map((key) => extras[key].label).join(", ") || "Без дополнительной комплектации";
  const minRange = Math.round(quote.total * 0.92 / 1000) * 1000;
  const maxRange = Math.round(quote.total * 1.12 / 1000) * 1000;

  totalPrice.textContent = currency.format(quote.total);
  rangeNote.textContent = `Ориентир: ${currency.format(minRange)} - ${currency.format(maxRange)} после замера`;
  timeline.textContent = `${quote.weeks}-${quote.weeks + 2} недель`;
  quoteLines.innerHTML = `
    <div class="quote-line"><span>Форма</span><strong>${quote.layout.label}</strong></div>
    <div class="quote-line"><span>Длина</span><strong>${quote.length} м</strong></div>
    <div class="quote-line"><span>Фасады</span><strong>${quote.facade.label}</strong></div>
    <div class="quote-line"><span>Столешница</span><strong>${quote.countertop.label}</strong></div>
    <div class="quote-line"><span>Комплектация</span><strong>${extraLabels}</strong></div>
  `;

  const quality = quote.total > 650000 ? "Высокий бюджет, приоритетная заявка" : "Стандартный расчет, нужен замер";
  leadQuality.innerHTML = `<i data-lucide="badge-check"></i>${quality}`;
  managerBrief.textContent = `${quote.layout.label}, длина ${quote.length} м, фасады: ${quote.facade.label.toLowerCase()}, столешница: ${quote.countertop.label.toLowerCase()}, комплектация: ${extraLabels}. Бюджет: ${currency.format(minRange)} - ${currency.format(maxRange)}. Срок: ${quote.weeks}-${quote.weeks + 2} недель.`;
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

[rateLaminate, ratePainted, rateVeneer].forEach((input) => {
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
  const quote = calculateKitchen();
  const name = document.querySelector("#clientName").value.trim() || "Демо клиент";
  const lead = {
    name,
    project: `${quote.layout.label}, ${quote.length} м`,
    budget: currency.format(quote.total),
    status: "Новый расчет",
  };

  renderLeads(lead);
  toast.textContent = "Заявка добавлена в журнал";
  showToast();
  document.querySelector("#orders").scrollIntoView({ behavior: "smooth", block: "start" });
  window.setTimeout(() => {
    window.location.href = "./thanks.html";
  }, 900);
});

renderQuote();
renderLeads();
window.lucide?.createIcons();

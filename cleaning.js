const cleaningRates = {
  regular: { label: "Поддерживающая уборка", price: 90, hours: 0.04 },
  general: { label: "Генеральная уборка", price: 170, hours: 0.07 },
  renovation: { label: "Уборка после ремонта", price: 240, hours: 0.1 },
};

const roomMultipliers = {
  1: { label: "1 комната", multiplier: 1 },
  2: { label: "2 комнаты", multiplier: 1.08 },
  3: { label: "3 комнаты", multiplier: 1.15 },
  4: { label: "4+ комнаты", multiplier: 1.24 },
};

const extras = {
  windows: { label: "Окна", price: 2200, hours: 1 },
  bathroom: { label: "Санузел", price: 1600, hours: 0.8 },
  kitchen: { label: "Кухня", price: 1900, hours: 1 },
  furniture: { label: "Мебель", price: 2400, hours: 1.2 },
  balcony: { label: "Балкон", price: 1400, hours: 0.6 },
  eco: { label: "Эко-средства", price: 900, hours: 0 },
};

const demoLeads = [
  {
    name: "Анна В.",
    project: "Генеральная уборка, 68 м²",
    budget: "17 900 ₽",
    status: "Новая заявка",
  },
  {
    name: "Илья Н.",
    project: "После ремонта, 104 м²",
    budget: "31 400 ₽",
    status: "Уточнить адрес",
  },
  {
    name: "Светлана П.",
    project: "Поддерживающая уборка, 52 м²",
    budget: "8 300 ₽",
    status: "Назначить время",
  },
];

const form = document.querySelector("#cleaningForm");
const typeInput = document.querySelector("#cleaningType");
const areaInput = document.querySelector("#area");
const roomsInput = document.querySelector("#rooms");
const dateInput = document.querySelector("#cleaningDate");
const totalPrice = document.querySelector("#totalPrice");
const rangeNote = document.querySelector("#rangeNote");
const quoteLines = document.querySelector("#quoteLines");
const timeline = document.querySelector("#timeline");
const managerBrief = document.querySelector("#managerBrief");
const leadQuality = document.querySelector("#leadQuality");
const leadRows = document.querySelector("#leadRows");
const copyBrief = document.querySelector("#copyBrief");
const toast = document.querySelector("#toast");
const rateRegular = document.querySelector("#rateRegular");
const rateGeneral = document.querySelector("#rateGeneral");
const rateRenovation = document.querySelector("#rateRenovation");

const currency = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

function setDefaultDate() {
  const date = new Date();
  date.setDate(date.getDate() + 2);
  dateInput.value = date.toISOString().slice(0, 10);
}

function selectedExtras() {
  return [...document.querySelectorAll('.option-set input[type="checkbox"]:checked')].map((input) => input.value);
}

function calculateCleaning() {
  cleaningRates.regular.price = Number(rateRegular.value) || cleaningRates.regular.price;
  cleaningRates.general.price = Number(rateGeneral.value) || cleaningRates.general.price;
  cleaningRates.renovation.price = Number(rateRenovation.value) || cleaningRates.renovation.price;

  const area = Math.max(Number(areaInput.value) || 0, 20);
  const type = cleaningRates[typeInput.value];
  const rooms = roomMultipliers[roomsInput.value];
  const activeExtras = selectedExtras();
  const base = area * type.price * rooms.multiplier;
  const extrasTotal = activeExtras.reduce((sum, key) => sum + extras[key].price, 0);
  const total = Math.round((base + extrasTotal) / 100) * 100;
  const hours = Math.max(
    Math.ceil(area * type.hours + activeExtras.reduce((sum, key) => sum + extras[key].hours, 0)),
    2
  );

  return {
    area,
    type,
    rooms,
    activeExtras,
    total,
    hours,
    date: dateInput.value || "Дата не выбрана",
  };
}

function renderQuote() {
  const quote = calculateCleaning();
  const extraLabels = quote.activeExtras.map((key) => extras[key].label).join(", ") || "Без дополнительных услуг";
  const minRange = Math.round(quote.total * 0.95 / 100) * 100;
  const maxRange = Math.round(quote.total * 1.12 / 100) * 100;

  totalPrice.textContent = currency.format(quote.total);
  rangeNote.textContent = `Ориентир: ${currency.format(minRange)} - ${currency.format(maxRange)} после подтверждения адреса`;
  timeline.textContent = `${quote.hours}-${quote.hours + 1} часов`;
  quoteLines.innerHTML = `
    <div class="quote-line"><span>Тип</span><strong>${quote.type.label}</strong></div>
    <div class="quote-line"><span>Площадь</span><strong>${quote.area} м²</strong></div>
    <div class="quote-line"><span>Комнаты</span><strong>${quote.rooms.label}</strong></div>
    <div class="quote-line"><span>Дата</span><strong>${quote.date}</strong></div>
    <div class="quote-line"><span>Услуги</span><strong>${extraLabels}</strong></div>
  `;

  const quality = quote.total > 18000 ? "Крупный заказ, приоритетная заявка" : "Стандартный заказ, подтвердить детали";
  leadQuality.innerHTML = `<i data-lucide="badge-check"></i>${quality}`;
  managerBrief.textContent = `${quote.type.label}, ${quote.area} м², ${quote.rooms.label.toLowerCase()}, дата: ${quote.date}, услуги: ${extraLabels}. Ориентир: ${currency.format(minRange)} - ${currency.format(maxRange)}. Время: ${quote.hours}-${quote.hours + 1} часов.`;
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

setDefaultDate();
form.addEventListener("input", renderQuote);

[rateRegular, rateGeneral, rateRenovation].forEach((input) => {
  input.addEventListener("input", renderQuote);
});

copyBrief.addEventListener("click", async () => {
  const text = managerBrief.textContent;
  try {
    await navigator.clipboard.writeText(text);
    toast.textContent = "Заявка скопирована";
  } catch {
    toast.textContent = text;
  }
  showToast();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const quote = calculateCleaning();
  const name = document.querySelector("#clientName").value.trim() || "Демо клиент";
  const lead = {
    name,
    project: `${quote.type.label}, ${quote.area} м²`,
    budget: currency.format(quote.total),
    status: "Новая заявка",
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

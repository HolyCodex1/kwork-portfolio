const leads = [
  {
    id: 1,
    name: "Мария Соколова",
    phone: "+7 900 111-22-33",
    service: "Ремонт ванной",
    value: 420000,
    date: "Сегодня",
    status: "Новая",
    note: "Нужен расчет ремонта ванной под ключ. Готова принять замерщика на этой неделе.",
  },
  {
    id: 2,
    name: "Игорь Павлов",
    phone: "+7 900 333-44-55",
    service: "Кухня на заказ",
    value: 680000,
    date: "Сегодня",
    status: "В работе",
    note: "Угловая кухня 4.6 м, фасады МДФ, нужна встроенная техника и монтаж.",
  },
  {
    id: 3,
    name: "Елена Корнеева",
    phone: "+7 900 555-66-77",
    service: "Генеральная уборка",
    value: 18500,
    date: "Вчера",
    status: "Сделка",
    note: "Квартира 82 м², окна, кухня, два санузла. Уборка в пятницу.",
  },
  {
    id: 4,
    name: "Алексей Романов",
    phone: "+7 900 777-88-99",
    service: "Окна в квартиру",
    value: 148000,
    date: "Вчера",
    status: "В работе",
    note: "Три окна и балконный блок. Просит ориентир по срокам установки.",
  },
];

const currency = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

const leadList = document.querySelector("#leadList");
const clientCard = document.querySelector("#clientCard");
const detailName = document.querySelector("#detailName");
const filterButtons = document.querySelectorAll(".filter");
const toast = document.querySelector("#toast");
let activeFilter = "all";
let selectedId = leads[0].id;

function statusClass(status) {
  if (status === "Новая") return "new";
  if (status === "В работе") return "progress";
  if (status === "Сделка") return "won";
  return "";
}

function filteredLeads() {
  if (activeFilter === "all") return leads;
  return leads.filter((lead) => lead.status === activeFilter);
}

function renderStats() {
  const newCount = leads.filter((lead) => lead.status === "Новая").length;
  const activeCount = leads.filter((lead) => lead.status === "В работе").length;
  const totalValue = leads
    .filter((lead) => lead.status !== "Сделка")
    .reduce((sum, lead) => sum + lead.value, 0);
  const conversion = Math.round((leads.filter((lead) => lead.status === "Сделка").length / leads.length) * 100);

  document.querySelector("#newCount").textContent = newCount;
  document.querySelector("#activeCount").textContent = activeCount;
  document.querySelector("#totalValue").textContent = currency.format(totalValue);
  document.querySelector("#conversion").textContent = `${conversion}%`;
}

function renderLeads() {
  const rows = filteredLeads();
  if (!rows.some((lead) => lead.id === selectedId) && rows[0]) {
    selectedId = rows[0].id;
  }

  leadList.innerHTML = rows
    .map(
      (lead) => `
        <article class="lead-row ${lead.id === selectedId ? "active" : ""}" data-id="${lead.id}">
          <div class="lead-main">
            <strong>${lead.name}</strong>
            <span>${lead.phone}</span>
          </div>
          <div class="lead-service">${lead.service}</div>
          <strong class="lead-sum">${currency.format(lead.value)}</strong>
          <span class="status ${statusClass(lead.status)}">${lead.status}</span>
        </article>
      `
    )
    .join("");

  document.querySelectorAll(".lead-row").forEach((row) => {
    row.addEventListener("click", () => {
      selectedId = Number(row.dataset.id);
      renderLeads();
      renderDetails();
    });
  });
}

function renderDetails() {
  const lead = leads.find((item) => item.id === selectedId) || filteredLeads()[0];
  if (!lead) return;

  detailName.textContent = lead.name;
  clientCard.innerHTML = `
    <div class="detail-block">
      <span>Телефон</span>
      <strong>${lead.phone}</strong>
    </div>
    <div class="detail-block">
      <span>Услуга</span>
      <strong>${lead.service}</strong>
    </div>
    <div class="detail-block">
      <span>Бюджет</span>
      <strong>${currency.format(lead.value)}</strong>
    </div>
    <div class="detail-block">
      <span>Комментарий</span>
      <strong>${lead.note}</strong>
    </div>
    <div class="detail-actions">
      <a href="tel:${lead.phone.replaceAll(" ", "").replaceAll("-", "")}">Позвонить</a>
      <button type="button" id="copyLead">Скопировать</button>
    </div>
  `;

  document.querySelector("#copyLead").addEventListener("click", async () => {
    const text = `${lead.name}, ${lead.phone}, ${lead.service}, ${currency.format(lead.value)}. ${lead.note}`;
    try {
      await navigator.clipboard.writeText(text);
      toast.textContent = "Заявка скопирована";
    } catch {
      toast.textContent = text;
    }
    showToast();
  });
}

function showToast() {
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    renderLeads();
    renderDetails();
  });
});

document.querySelector("#addLead").addEventListener("click", () => {
  const id = Date.now();
  leads.unshift({
    id,
    name: "Демо клиент",
    phone: "+7 900 000-00-00",
    service: "Расчет с сайта",
    value: 96000,
    date: "Сейчас",
    status: "Новая",
    note: "Новая заявка добавлена для демонстрации интерфейса.",
  });
  selectedId = id;
  activeFilter = "all";
  filterButtons.forEach((item) => item.classList.toggle("active", item.dataset.filter === "all"));
  renderStats();
  renderLeads();
  renderDetails();
  toast.textContent = "Демо-заявка добавлена";
  showToast();
});

renderStats();
renderLeads();
renderDetails();
window.lucide?.createIcons();

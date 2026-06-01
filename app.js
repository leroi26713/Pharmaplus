let meds = [
  { id: 1, name: "Paracétamol 500mg", desc: "Antalgique / Antipyrétique", icon: "ti-pill" },
  { id: 2, name: "Amoxicilline 1g", desc: "Antibiotique", icon: "ti-pill" },
  { id: 3, name: "Ibuprofène 400mg", desc: "Anti-inflammatoire / Antalgique", icon: "ti-pill" },
  { id: 4, name: "Metformine 500mg", desc: "Antidiabétique oral", icon: "ti-pill" },
  { id: 5, name: "Amlodipine 5mg", desc: "Antihypertenseur", icon: "ti-pill" },
  { id: 6, name: "Cotrimoxazole", desc: "Antibiotique", icon: "ti-pill" },
  { id: 7, name: "Artéméther-Luméfantrine", desc: "Antipaludéen", icon: "ti-pill" },
  { id: 8, name: "Salbutamol spray", desc: "Bronchodilatateur", icon: "ti-needle" },
];

let pharmacies = [
  {
    id: 1,
    name: "PHARMACIE ISIS",
    address: "Zone est de Lomé",
    dist: 0.4,
    garde: true,
    open: true,
    stock: [1, 3, 7, 8],
    phone: "+228 90 11 22 33",
    hours: "24h/24",
    lat: 6.2034,
    lon: 1.2417,
  },
  {
    id: 2,
    name: "Pharmacie Agoe-Nyive",
    address: "Agoe-Nyive, Lomé",
    dist: 0.9,
    garde: false,
    open: true,
    stock: [1, 2, 3, 4, 7],
    phone: "+228 90 44 55 66",
    hours: "07h-21h",
    lat: 6.2141,
    lon: 1.2088,
  },
  {
    id: 3,
    name: "PHARMACIE HORIZON",
    address: "Centre de Lomé",
    dist: 1.2,
    garde: true,
    open: true,
    stock: [1, 3, 5, 7, 8],
    phone: "+228 90 77 88 99",
    hours: "24h/24",
    lat: 6.1368,
    lon: 1.2238,
  },
  {
    id: 4,
    name: "PHARMACIE DE GBOSSIME",
    address: "Gbossime, Lomé",
    dist: 1.9,
    garde: false,
    open: true,
    stock: [1, 2, 4, 6, 7],
    phone: "+228 90 22 33 44",
    hours: "08h-20h",
    lat: 6.1650,
    lon: 1.2228,
  },
  {
    id: 5,
    name: "PHARMACIE SAINT KISITO",
    address: "Saint Kisito, Lomé",
    dist: 2.4,
    garde: true,
    open: true,
    stock: [1, 3, 4, 5, 6, 7, 8],
    phone: "+228 90 55 66 77",
    hours: "07h-22h",
    lat: 6.1624,
    lon: 1.2122,
  },
  {
    id: 6,
    name: "Pharmacie DE LA Mairie",
    address: "Mairie de Lomé",
    dist: 3.1,
    garde: false,
    open: true,
    stock: [2, 3, 5, 7, 8],
    phone: "+228 90 33 44 55",
    hours: "07h-19h",
    lat: 6.1326,
    lon: 1.2169,
  },
];

const state = {
  selectedMed: null,
  activeFilter: "all",
  gpsOn: false,
  userPosition: { lat: 6.1319, lon: 1.2228, label: "Lomé centre" },
  dataSource: "demo",
};

const input = document.getElementById("medInput");
const acBox = document.getElementById("acBox");
const resultsArea = document.getElementById("resultsArea");
const emptyState = document.getElementById("emptyState");
const emptyMsg = document.getElementById("emptyMsg");
const gpsLabel = document.getElementById("gpsLabel");
const gpsSub = document.getElementById("gpsSub");
const selMedName = document.getElementById("selMedName");
const selMedDesc = document.getElementById("selMedDesc");
const selMedCount = document.getElementById("selMedCount");
const mapCount = document.getElementById("mapCount");
const resCount = document.getElementById("resCount");
const pharmList = document.getElementById("pharmList");

const DATA_ENDPOINTS = {
  pharmacies: "./data/pharmacies.json",
  products: "./data/products.json",
  stocks: "./data/stocks.json",
  blood: "./data/blood.json",
};

let bloodCenters = [];
let selectedBloodGroup = "all";

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

async function fetchJson(url) {
  const response = await fetch(url, { cache: "no-cache" });
  if (!response.ok) {
    throw new Error(`Chargement impossible: ${url}`);
  }
  return response.json();
}

function normalizeStockIds(stockRows) {
  return stockRows.reduce((index, row) => {
    if (!row.available) {
      return index;
    }
    index[row.pharmacyId] ||= [];
    index[row.pharmacyId].push(row.productId);
    return index;
  }, {});
}

function applyExternalData(productsData, pharmaciesData, stocksData) {
  const stockByPharmacy = normalizeStockIds(stocksData.items || []);

  meds = (productsData.items || []).map((product) => ({
    id: product.id,
    name: product.name,
    desc: product.desc || product.category || "Produit pharmaceutique",
    icon: product.icon || "ti-pill",
    dci: product.dci || "",
  }));

  pharmacies = (pharmaciesData.items || []).map((pharmacy) => ({
    id: pharmacy.id,
    name: pharmacy.name,
    address: pharmacy.address || pharmacy.city || "Togo",
    garde: Boolean(pharmacy.garde),
    open: pharmacy.open !== false,
    stock: stockByPharmacy[pharmacy.id] || [],
    phone: pharmacy.phone || "",
    hours: pharmacy.hours || "Horaires à confirmer",
    lat: Number(pharmacy.lat || state.userPosition.lat),
    lon: Number(pharmacy.lon || state.userPosition.lon),
    official: Boolean(pharmacy.official),
    source: pharmacy.source || pharmaciesData.source || "",
  }));

  state.dataSource = pharmaciesData.sourceName || "Annuaire externe";
}

async function loadExternalData() {
  try {
    const [productsData, pharmaciesData, stocksData] = await Promise.all([
      fetchJson(DATA_ENDPOINTS.products),
      fetchJson(DATA_ENDPOINTS.pharmacies),
      fetchJson(DATA_ENDPOINTS.stocks),
    ]);
    applyExternalData(productsData, pharmaciesData, stocksData);
  } catch (_) {
    state.dataSource = "demo";
  }
}

async function loadBloodData() {
  try {
    const bloodData = await fetchJson(DATA_ENDPOINTS.blood);
    bloodCenters = bloodData.items || [];
  } catch (_) {
    bloodCenters = [];
  }
}

function degreesToRadians(value) {
  return (value * Math.PI) / 180;
}

function computeDistanceKm(aLat, aLon, bLat, bLon) {
  const earthRadiusKm = 6371;
  const dLat = degreesToRadians(bLat - aLat);
  const dLon = degreesToRadians(bLon - aLon);
  const startLat = degreesToRadians(aLat);
  const endLat = degreesToRadians(bLat);
  const arc =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(startLat) * Math.cos(endLat) * Math.sin(dLon / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc));
}

function getVisiblePharmacies() {
  if (!state.selectedMed) {
    return [];
  }

  let list = pharmacies
    .filter((pharmacy) => pharmacy.stock.includes(state.selectedMed.id))
    .map((pharmacy) => ({
      ...pharmacy,
      dist: computeDistanceKm(
        state.userPosition.lat,
        state.userPosition.lon,
        pharmacy.lat,
        pharmacy.lon
      ),
    }));

  if (state.activeFilter === "garde") {
    list = list.filter((pharmacy) => pharmacy.garde);
  } else if (state.activeFilter === "dispo") {
    list = list.filter((pharmacy) => pharmacy.stock.includes(state.selectedMed.id));
  } else if (state.activeFilter === "ouvert") {
    list = list.filter((pharmacy) => pharmacy.open);
  }

  return list.sort((a, b) => a.dist - b.dist);
}

function renderAutocomplete(hits) {
  if (!hits.length) {
    acBox.style.display = "none";
    acBox.innerHTML = "";
    return;
  }

  acBox.innerHTML = hits
    .map(
      (med) => `
        <div class="ac-item" data-med-id="${med.id}">
          <div class="ac-icon"><i class="ti ${med.icon}"></i></div>
          <div>
            <div class="ac-name">${med.name}</div>
            <div class="ac-desc">${med.desc}</div>
          </div>
        </div>
      `
    )
    .join("");
  acBox.style.display = "block";
}

let autocompleteFrame = 0;

function onType() {
  window.cancelAnimationFrame(autocompleteFrame);
  autocompleteFrame = window.requestAnimationFrame(() => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) {
      renderAutocomplete([]);
      return;
    }
    renderAutocomplete(
      meds.filter((med) => {
        const haystack = normalizeText(`${med.name} ${med.desc} ${med.dci || ""}`);
        return haystack.includes(normalizeText(q));
      })
    );
  });
}

function pickMed(id) {
  state.selectedMed = meds.find((med) => String(med.id) === String(id)) || null;
  if (!state.selectedMed) {
    return;
  }
  input.value = state.selectedMed.name;
  acBox.style.display = "none";
  renderResults();
}

function doSearch() {
  const q = input.value.trim().toLowerCase();
  acBox.style.display = "none";
  if (!q) {
    state.selectedMed = null;
    resultsArea.style.display = "none";
    emptyState.style.display = "block";
    emptyMsg.textContent = "Saisissez un médicament pour voir les pharmacies disponibles.";
    return;
  }

  const normalizedQuery = normalizeText(q);
  const hit = meds.find((med) =>
    normalizeText(`${med.name} ${med.desc} ${med.dci || ""}`).includes(normalizedQuery)
  );
  if (hit) {
    state.selectedMed = hit;
    renderResults();
    return;
  }

  state.selectedMed = null;
  resultsArea.style.display = "none";
  emptyState.style.display = "block";
  emptyMsg.textContent = `Aucun médicament trouvé pour "${input.value}". Vérifiez l'orthographe ou essayez un autre nom.`;
}

function setFilter(filterName, btn) {
  state.activeFilter = filterName;
  document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.remove("active"));
  if (btn) {
    btn.classList.add("active");
  }
  if (state.selectedMed) {
    renderResults();
  }
}

function formatDistance(distanceKm) {
  return distanceKm < 1 ? `${Math.round(distanceKm * 1000)} m` : `${distanceKm.toFixed(1)} km`;
}

function renderPharmacyCard(pharmacy) {
  const walkMinutes = Math.max(1, Math.round(pharmacy.dist * 12));
  const sourceBadge = pharmacy.official ? '<span class="badge badge-stock">ONPT</span>' : "";
  return `
    <div class="pharm-card">
      <div class="pharm-top">
        <div>
          <div class="pharm-name">${pharmacy.name}</div>
          <div class="pharm-addr"><i class="ti ti-map-pin"></i>${pharmacy.address}</div>
          <div class="badges">
            ${sourceBadge}
            ${pharmacy.garde ? '<span class="badge badge-garde">De garde</span>' : ""}
            <span class="badge ${pharmacy.open ? "badge-open" : "badge-closed"}">${pharmacy.open ? "Ouverte" : "Fermée"}</span>
            <span class="badge badge-stock">En stock</span>
          </div>
        </div>
        <div class="dist-col">
          <div class="dist-km">${formatDistance(pharmacy.dist)}</div>
          <div class="dist-unit">${pharmacy.hours}</div>
        </div>
      </div>
      <div class="pharm-divider"></div>
      <div class="pharm-meta">
        <div class="meta-item"><i class="ti ti-phone"></i>${pharmacy.phone}</div>
        <div class="meta-item"><i class="ti ti-walk"></i>~${walkMinutes} min à pied</div>
      </div>
      <div class="pharm-actions">
        <button class="act-btn" type="button" data-action="call" data-pharmacy-id="${pharmacy.id}"><i class="ti ti-phone"></i>Appeler</button>
        <a class="act-btn" href="https://www.google.com/maps/search/?api=1&query=${pharmacy.lat},${pharmacy.lon}" target="_blank" rel="noreferrer"><i class="ti ti-route"></i>Itinéraire</a>
        <button class="act-btn primary" type="button" data-action="reserve" data-pharmacy-id="${pharmacy.id}"><i class="ti ti-check"></i>Réserver</button>
      </div>
    </div>
  `;
}

function renderResults() {
  if (!state.selectedMed) {
    return;
  }

  const list = getVisiblePharmacies();

  if (!list.length) {
    resultsArea.style.display = "none";
    emptyState.style.display = "block";
    emptyMsg.textContent = `Aucune pharmacie ne correspond aux filtres pour ${state.selectedMed.name}.`;
    return;
  }

  emptyState.style.display = "none";
  resultsArea.style.display = "block";

  gpsLabel.textContent = state.gpsOn ? "Position détectée" : "Activer la géolocalisation";
  gpsSub.textContent = state.gpsOn
    ? "Les pharmacies sont triées depuis votre position actuelle"
    : "Pour voir les pharmacies les plus proches en temps réel";

  selMedName.textContent = state.selectedMed.name;
  selMedDesc.textContent = state.selectedMed.desc;
  selMedCount.textContent = `${list.length} pharmacie${list.length > 1 ? "s" : ""}`;
  mapCount.textContent = `${list.length} point${list.length > 1 ? "s" : ""} affiché${list.length > 1 ? "s" : ""}`;
  resCount.textContent = `${list.length} résultat${list.length > 1 ? "s" : ""}`;

  pharmList.innerHTML = list.map(renderPharmacyCard).join("");
}

function getBloodLevelClass(status) {
  if (status === "available") {
    return "blood-ok";
  }
  if (status === "low") {
    return "blood-low";
  }
  if (status === "critical") {
    return "blood-critical";
  }
  return "blood-unknown";
}

function renderBloodTabs() {
  const tabs = document.getElementById("bloodGroupTabs");
  if (!tabs) {
    return;
  }
  const groups = ["all", "O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"];
  tabs.innerHTML = groups
    .map(
      (group) =>
        `<button class="blood-tab ${group === selectedBloodGroup ? "active" : ""}" type="button" data-blood-group="${group}">${group === "all" ? "Tous" : group}</button>`
    )
    .join("");
}

function renderBloodAvailability() {
  const list = document.getElementById("bloodList");
  if (!list) {
    return;
  }
  renderBloodTabs();

  if (!bloodCenters.length) {
    list.innerHTML = '<div class="empty"><i class="ti ti-droplet-off"></i><p>Aucune donnée de sang chargée.</p></div>';
    return;
  }

  list.innerHTML = bloodCenters
    .map((center) => {
      const stocks = center.stock || {};
      const groups = Object.keys(stocks).filter(
        (group) => selectedBloodGroup === "all" || group === selectedBloodGroup
      );
      const stockHtml = groups
        .map((group) => {
          const item = stocks[group] || {};
          const count = typeof item.units === "number" ? item.units : "-";
          return `<div class="blood-unit ${getBloodLevelClass(item.status)}"><strong>${group}</strong><span>${count} poche${count > 1 ? "s" : ""}</span></div>`;
        })
        .join("");

      return `
        <div class="blood-center">
          <div>
            <div class="blood-center-name">${center.name}</div>
            <div class="blood-center-meta">
              <span><i class="ti ti-map-pin"></i> ${center.address}</span>
              <span><i class="ti ti-phone"></i> ${center.phone || "Contact à confirmer"}</span>
              <span><i class="ti ti-clock"></i> Mise à jour: ${center.updatedAt || "à confirmer"}</span>
            </div>
          </div>
          <div class="blood-stock">${stockHtml || '<div class="blood-unit blood-unknown"><strong>-</strong><span>Non suivi</span></div>'}</div>
        </div>
      `;
    })
    .join("");
}

function activateGPS() {
  if (!("geolocation" in navigator)) {
    gpsLabel.textContent = "Géolocalisation indisponible";
    gpsSub.textContent = "Votre appareil ne supporte pas la localisation.";
    return;
  }

  gpsLabel.textContent = "Recherche de position...";
  gpsSub.textContent = "Veuillez patienter pendant la détection GPS.";

  navigator.geolocation.getCurrentPosition(
    (position) => {
      state.gpsOn = true;
      state.userPosition = {
        lat: position.coords.latitude,
        lon: position.coords.longitude,
        label: "Votre position",
      };
      if (state.selectedMed) {
        renderResults();
      } else {
        gpsLabel.textContent = "Position détectée";
        gpsSub.textContent = "Prêt à trier les pharmacies autour de vous.";
      }
    },
    () => {
      state.gpsOn = false;
      state.userPosition = { lat: 6.1319, lon: 1.2228, label: "Lomé centre" };
      gpsLabel.textContent = "Position non détectée";
      gpsSub.textContent = "Distances calculées depuis Lomé centre.";
      if (state.selectedMed) {
        renderResults();
      }
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
  );
}

function openMap() {
  if (!state.selectedMed) {
    window.alert("Sélectionnez d'abord un médicament.");
    return;
  }

  const list = getVisiblePharmacies();
  const target = list[0] || pharmacies[0];
  window.open(
    `https://www.google.com/maps/search/?api=1&query=${target.lat},${target.lon}`,
    "_blank",
    "noopener,noreferrer"
  );
}

function getPharmacyById(id) {
  return pharmacies.find((pharmacy) => String(pharmacy.id) === String(id)) || null;
}

function openCall(pharmacyId) {
  const pharmacy = getPharmacyById(pharmacyId);
  if (!pharmacy) {
    return;
  }
  const phoneDigits = pharmacy.phone.replace(/\D/g, "");
  try {
    window.location.href = `tel:${phoneDigits}`;
  } catch (_) {
    // ignored
  }
  window.alert(`Appeler ${pharmacy.name} au ${pharmacy.phone}`);
}

function openReservation(pharmacyId) {
  const pharmacy = getPharmacyById(pharmacyId);
  if (!pharmacy || !state.selectedMed) {
    return;
  }
  const phoneDigits = pharmacy.phone.replace(/\D/g, "");
  const text = encodeURIComponent(
    `Bonjour, je souhaite reserver ${state.selectedMed.name} chez ${pharmacy.name}.`
  );
  const url = `https://wa.me/${phoneDigits}?text=${text}`;
  const popup = window.open(url, "_blank", "noopener,noreferrer");
  if (!popup) {
    window.alert(`Reservation pour ${state.selectedMed.name} chez ${pharmacy.name}.`);
  }
}

function onCardActionClick(event) {
  const trigger = event.target.closest("[data-action][data-pharmacy-id]");
  if (!trigger) {
    return;
  }
  const pharmacyId = trigger.dataset.pharmacyId;
  if (trigger.dataset.action === "call") {
    openCall(pharmacyId);
  } else if (trigger.dataset.action === "reserve") {
    openReservation(pharmacyId);
  }
}

function hydrateInitialState() {
  const previewCount = document.getElementById("heroPharmaciesCount");
  if (previewCount) {
    previewCount.textContent = String(pharmacies.length);
  }

  if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
}

async function initApp() {
  await Promise.all([loadExternalData(), loadBloodData()]);
  hydrateInitialState();
  renderBloodAvailability();
}

document.addEventListener("click", (event) => {
  if (!acBox.contains(event.target) && event.target !== input) {
    acBox.style.display = "none";
  }
});

input.addEventListener("input", onType);
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    doSearch();
  }
});

document.querySelector(".btn-primary")?.addEventListener("click", () => {
  document.getElementById("search").scrollIntoView({ behavior: "smooth" });
});

document.querySelector(".btn-secondary")?.addEventListener("click", activateGPS);
document.querySelector(".search-btn-main")?.addEventListener("click", doSearch);
document.querySelectorAll(".filter-chip").forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter, button));
});
document.querySelector(".sort-btn")?.addEventListener("click", () => {
  const chip = document.querySelectorAll(".filter-chip")[1];
  setFilter("proche", chip);
});

acBox.addEventListener("click", (event) => {
  const item = event.target.closest("[data-med-id]");
  if (!item) {
    return;
  }
  pickMed(item.dataset.medId);
});

document.getElementById("gpsBtn")?.addEventListener("click", activateGPS);
document.getElementById("mapCount")?.closest(".map-card")?.addEventListener("click", openMap);
document.getElementById("bloodGroupTabs")?.addEventListener("click", (event) => {
  const tab = event.target.closest("[data-blood-group]");
  if (!tab) {
    return;
  }
  selectedBloodGroup = tab.dataset.bloodGroup;
  renderBloodAvailability();
});
document.getElementById("bloodRefreshBtn")?.addEventListener("click", async () => {
  await loadBloodData();
  renderBloodAvailability();
});
pharmList.addEventListener("click", onCardActionClick);

window.onType = onType;
window.doSearch = doSearch;
window.setFilter = setFilter;
window.activateGPS = activateGPS;
window.openMap = openMap;

initApp();

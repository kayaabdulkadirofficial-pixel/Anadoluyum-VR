const grid = document.getElementById("grid");
const search = document.getElementById("search");
const dialog = document.getElementById("detail");
const routeDirectory = document.getElementById("route-directory");
const chips = document.querySelectorAll(".filters .chip[data-filter]");

const citySelect = document.getElementById("city-select");
const citySummary = document.getElementById("city-summary");
const cityGoogleMap = document.getElementById("city-google-map");
let filter = "all";
const normalize = (value) => value.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
const categoryIcons = {"doga":"🌿","sehir":"🏙️","kultur":"🏛️","su":"🌊","spor":"🚴","aile":"👨‍👩‍👧","muze":"🖼️","arkeoloji":"🏺","inanc":"🕌","magara":"🪨","selale":"💧","termal":"♨️"};

const routeCount = document.getElementById("route-count");
const cityCount = document.getElementById("city-count");
if (routeCount) routeCount.textContent = window.ACTIVITIES.length;
if (cityCount) cityCount.textContent = new Set(window.ACTIVITIES.map(item => item.city)).size;
const categoryCount = document.getElementById("category-count");
if (categoryCount) categoryCount.textContent = new Set(window.ACTIVITIES.map(item => item.category)).size;
chips.forEach(chip => {
  const key = chip.dataset.filter;
  const count = key === "all" ? window.ACTIVITIES.length : window.ACTIVITIES.filter(item => item.category === key).length;
  const label = chip.textContent.replace(/\s*\(\d+\)\s*$/, "").trim();
  chip.textContent = label + " (" + count + ")";
});

function mapsSearchUrl(item) {
  const query = encodeURIComponent(`${item.place || item.title}, ${item.city}, Türkiye`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

function buildEmbedUrl(item) {
  const hasCoords = item.lat != null && item.lng != null;
  const q = hasCoords ? `${item.lat},${item.lng}` : encodeURIComponent(`${item.place || item.title}, ${item.city}, Türkiye`);
  return `https://maps.google.com/maps?q=${q}&t=k&z=15&ie=UTF8&iwloc=&output=embed`;
}

function syncVrButton(button, item) {
  if (!button || !item) return;
  const hasSphere = Boolean(item.pano360 || item.pano360Scenes);
  button.classList.toggle("has-true-360", hasSphere);
  if (hasSphere) {
    button.textContent = "🥽 360° Küre Turu";
    button.setAttribute("aria-label", "Gerçek 360° küre turunu aç");
  } else {
    button.textContent = "🖼️ Fotoğrafı incele";
    button.setAttribute("aria-label", "Rota fotoğrafını büyüt ve incele");
  }
}

function buildPannellumSceneConfig(item) {
  const spec = item.pano360Scenes;
  if (spec && spec.scenes) {
    const scenes = {};
    for (const [key, sc] of Object.entries(spec.scenes)) {
      scenes[key] = {
        type: "equirectangular",
        panorama: sc.panorama,
        title: sc.title || item.title,
        author: `Anadoluyum VR · ${item.pano360Credit || item.city} (${item.pano360License || "CC"})`,
        haov: 360,
        vaov: 180,
        yaw: sc.yaw ?? 0,
        pitch: sc.pitch ?? 0,
        hfov: sc.hfov ?? 100,
        minHfov: 45,
        maxHfov: 120,
        hotSpots: (sc.hotSpots || []).map(h => ({ ...h }))
      };
    }
    return {
      default: {
        firstScene: spec.firstScene,
        autoLoad: true,
        autoRotate: -2,
        autoRotateInactivityDelay: 6000,
        compass: true,
        showFullscreenCtrl: true,
        showZoomCtrl: true,
        sceneFadeDuration: 650,
        crossOrigin: "anonymous"
      },
      scenes
    };
  }
  return {
    type: "equirectangular",
    panorama: item.pano360,
    crossOrigin: "anonymous",
    autoLoad: true,
    autoRotate: -2,
    haov: 360,
    vaov: 180,
    hfov: 100,
    minHfov: 45,
    maxHfov: 120,
    compass: true,
    showFullscreenCtrl: true,
    title: item.title,
    author: `Anadoluyum VR · ${item.pano360Credit || item.city} (${item.pano360License || "CC"})`
  };
}

function mountVr360OrPhoto(containerId, item, onSwitchToTerrain) {
  const pano = document.getElementById(containerId);
  if (!pano || !item) return null;
  const isTour = containerId === "tour-pano";
  const captionId = isTour ? "alagok-atlas-photo-caption" : "alagok-photo-caption";
  document.getElementById(captionId)?.remove();
  pano.replaceChildren();
  pano.hidden = false;

  if ((item.pano360Scenes || item.pano360) && window.pannellum) {
    const viewer = window.pannellum.viewer(containerId, buildPannellumSceneConfig(item));
    if (viewer?.isPhotoFallback) return viewer;
    const sceneCount = item.pano360Scenes?.scenes ? Object.keys(item.pano360Scenes.scenes).length : 1;
    const banner = document.createElement("div");
    banner.className = "pano360-banner";
    banner.textContent = sceneCount > 1
      ? `🥽 Gerçek 360° Küre Turu · ${sceneCount} nokta (oklara tıkla ve sürükle)`
      : "🥽 Gerçek 360° Küre Turu · Sürükleyerek 360° keşfet";
    pano.appendChild(banner);
    if (item.pano360Source) {
      const cap = document.createElement("div");
      cap.id = captionId;
      cap.className = "alagok-photo-caption";
      const strong = document.createElement("strong");
      strong.textContent = `360° Küre: ${item.pano360Credit || item.city} · ${item.pano360License || "CC"} · `;
      const a = document.createElement("a");
      a.href = item.pano360Source;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "Orijinal 360° kaynak ↗";
      cap.append(strong, a);
      pano.parentElement.after(cap);
    }
    return viewer;
  }

  if (item.image && window.pannellum) {
    return window.pannellum.viewer(containerId, {
      type: "equirectangular",
      panorama: item.image,
      crossOrigin: "anonymous",
      autoLoad: true,
      autoRotate: -2,
      haov: 180,
      vaov: 85,
      minYaw: -55,
      maxYaw: 55,
      minPitch: -25,
      maxPitch: 25,
      hfov: 70,
      title: item.title,
      author: `Anadoluyum VR · ${item.city}`
    });
  }

  const box = document.createElement("div");
  box.style.cssText = "display:grid;place-items:center;height:100%;padding:1.5rem;text-align:center;color:#d6e7e2;background:#081922";
  const inner = document.createElement("div");
  inner.style.maxWidth = "44ch";
  const p = document.createElement("p");
  p.style.margin = "0 0 1rem";
  p.textContent = `${item.city} · ${item.title} için henüz ayrı bir fotoğraf eklenmedi. Bu rotayı 3D Arazi Uçuşu ile havadan keşfedebilirsin.`;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn primary";
  btn.textContent = "🏔️ 3D Arazi Uçuşu'nu Aç";
  btn.addEventListener("click", () => onSwitchToTerrain?.());
  inner.append(p, btn);
  box.append(inner);
  pano.append(box);
  return { destroy() { pano.replaceChildren(); } };
}

function matches(item, q) {
  const hay = normalize([item.title, item.place, item.city, ...(item.cities || []), item.tag, item.body, item.category === "milli" ? "milli millî park parkı parkları" : item.category === "tabiat" ? "tabiat park parkı parkları" : "", item.pano360 ? "360 vr küre panorama" : ""].join(" "));
  const words = q.split(/\s+/).filter(Boolean);
  return (filter === "all" || item.category === filter) &&
    (!citySelect.value || item.city === citySelect.value || item.cities?.includes(citySelect.value)) &&
    words.every(word => hay.includes(word));
}

function routePageUrl(id) {
  const slug=window.ANADOLUYUM_ROUTE_PATHS?.[id];
  return slug ? "rota/"+slug+"/"+(location.protocol==="file:"?"index.html":"") : "rota/index.html";
}

function render() {
  const q = normalize((search.value || "").trim());
  const items = window.ACTIVITIES.filter((item) => matches(item, q));
  const city = citySelect.value;
  const cityTotal = window.ACTIVITIES.filter(item => !city || item.city === city).length;
  citySummary.textContent = city
    ? `${city} · ${cityTotal ? cityTotal + " rota mevcut" : "Bu il için ayrıntılı rotalar henüz eklenmedi."}`
    : "81 il arasından seçim yapın veya tüm mevcut rotaları keşfedin.";
  if (cityGoogleMap) {
    cityGoogleMap.hidden = !city;
    if (city) cityGoogleMap.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(city + ", Türkiye")}`;
    else cityGoogleMap.removeAttribute("href");
  }
  document.getElementById("result-count").textContent = `${city || "Tüm şehirler"} · Toplam ${window.ACTIVITIES.length} rotadan ${items.length} rota gösteriliyor`;
  grid.innerHTML = items
    .map(
      (item) => `
      <button class="card" data-id="${item.id}">
        ${item.image ? `<img class="card-img" src="${item.image}" alt="${item.imageAlt || item.title}" loading="lazy" />` : `<div class="route-cover" aria-hidden="true"><span>${item.icon || categoryIcons[item.category] || "✦"}</span><small>${item.city} · ${item.tag}</small></div>`}
        <div class="card-body">
          <p class="tag"><span class="activity-icon" aria-hidden="true">${item.icon || categoryIcons[item.category] || "✦"}</span> ${item.tag} &middot; ${item.city}${item.pano360 ? '<span class="card-360-badge">360° VR</span>' : ""}</p>
          <h3>${item.title}</h3>
          <p class="card-duration">${item.duration}</p>
          ${item.imageType === "illustration" ? '<p class="photo-note">Yapay zekâ ile oluşturulmuş temsili görsel</p>' : ''}
        </div>
      </button>`
    )
    .join("");

  const routesList = document.getElementById("routes-list");
  if (routesList) {
    document.getElementById("routes-list-count").textContent = `Toplam ${window.ACTIVITIES.length} rotadan ${items.length} rota listeleniyor.`;
    routesList.innerHTML = items.length ? items.map(item => `
      <article>
        <p class="tag">${item.tag} · ${(item.cities || [item.city]).join(", ")}${item.pano360 ? ' <span class="card-360-badge">360° VR</span>' : ""}</p>
        <h3>${item.title}</h3>
        <p>${item.body}</p>
        <p>${item.duration}</p>
        <button type="button" class="btn primary" data-route-open="${item.id}">Rota ayrıntıları</button>
        <a class="btn ghost" href="${routePageUrl(item.id)}">Rota sayfası</a>
      </article>`).join("") : '<p>Bu seçimle eşleşen rota yok. Keşfet bölümünden filtreleri temizleyebilirsin.</p>';
  }
  routeDirectory.innerHTML = items.map(item => {
    const place = item.place || item.title;
    let steps;
    if (item.category === "milli" || item.category === "tabiat") steps = ["Parkın resmî girişini ve güncel ziyaret koşullarını kontrol et.", place + " için izin verilen yürüyüş ve seyir alanlarını takip et.", "Atıkları yanında götür; ateş ve kamp kurallarını önceden kontrol et."];
    else if (["arkeoloji","muze","inanc","kultur"].includes(item.category)) steps = [place + " için ziyaret saati, bilet ve kapalı gün bilgisini doğrula.", "Mekânı ve kültürel mirası kendi akışında keşfet.", "Fotoğraf ve ziyaret kurallarına uy."];
    else if (["magara","selale"].includes(item.category)) steps = ["Mevsim, hava ve alanın ziyarete açık olup olmadığını kontrol et.", place + " çevresindeki işaretli ziyaret güzergâhını takip et.", "Zemin ve hava koşullarına uygun giysi ve ayakkabı seç."];
    else steps = [place + " için ulaşım ve hava durumunu yola çıkmadan kontrol et.", "Ziyaret alanında keşif ve manzara molası ver.", "Dönüş saatini ve ulaşım planını önceden belirle."];
    const osmUrl = Number.isFinite(item.lat) && Math.abs(item.lat) <= 90 && Number.isFinite(item.lng) && Math.abs(item.lng) <= 180
      ? 'https://www.openstreetmap.org/?mlat=' + item.lat + '&mlon=' + item.lng + '#map=15/' + item.lat + '/' + item.lng
      : 'https://www.openstreetmap.org/search?query=' + encodeURIComponent(place + ', ' + item.city + ', Türkiye');
    return '<article class="route-detail" data-route-id="' + item.id + '">' + (item.image ? '<img src="' + item.image + '" alt="' + (item.imageAlt || place) + '" loading="lazy">' : '<div class="route-cover"><span>' + (item.icon || "🌿") + '</span><small>Fotoğraf henüz eklenmedi</small></div>') + '<div class="route-detail-content"><p class="tag">' + (item.icon || "✦") + ' ' + item.tag + ' · ' + item.city + '</p><h3>' + item.title + '</h3><p>' + item.body + '</p><div class="route-facts"><span>⏱ ' + item.duration + '</span><span>📍 ' + place + '</span></div><h4>Gezi akışı</h4><ol>' + steps.map(step => '<li>' + step + '</li>').join("") + '</ol><p class="tip">' + (item.tip || "Ziyaret öncesi açılış saatlerini, ulaşımı ve alan kurallarını doğrulayın.") + '</p>' + '<div class="map-links"><a href="' + osmUrl + '" target="_blank" rel="noopener noreferrer">OpenStreetMap’te aç ↗</a>' + (item.source ? '<a href="' + item.source + '" target="_blank" rel="noopener noreferrer">Kaynak ↗</a>' : '') + '</div><div class="trip-actions"><a class="btn ghost" href="' + routePageUrl(item.id) + '">Rota sayfası</a></div>' + '</div></article>';
  }).join("");
  if (!items.length) {
    routeDirectory.innerHTML = '<div class="empty-state" role="status"><p>Bu filtrelerle eşleşen rota bulunamadı.</p><a class="btn ghost" href="#kesfet">Keşfet bölümüne dön</a></div>';
    grid.innerHTML = city && !cityTotal
      ? "<p class='empty-state'>Bu şehir için ayrıntılı rota içeriği henüz eklenmedi. Yukarıdaki bağlantıdan şehir haritasını açabilir veya başka bir il seçebilirsiniz.</p>"
      : "<p class='empty-state'>Bu seçimlere uygun rota bulunamadı. Aramayı veya kategoriyi değiştirin ya da seçimleri temizleyin.</p>";
  }
}

let currentModalItem = null;
let currentModalMode = "terrain3d";
let modalPanoViewer = null;

function destroyModalPano() {
  if (modalPanoViewer) {
    try { modalPanoViewer.destroy(); } catch {}
    modalPanoViewer = null;
  }
  document.getElementById("alagok-photo-caption")?.remove();
}

function hideModalTerrain() {
  const modalTerrain = document.getElementById("d-terrain");
  window.AnadoluyumTerrain?.hide(modalTerrain);
}

function setModalMode(mode) {
  currentModalMode = mode;
  document.querySelectorAll("[data-modal-mode]").forEach((b) => {
    const active = b.dataset.modalMode === mode;
    b.classList.toggle("active", active);
    b.setAttribute("aria-selected", String(active));
  });
  updateModalEmbed();
}

function updateModalEmbed() {
  if (!currentModalItem) return;
  const iframe = document.getElementById("d-embed");
  const pano = document.getElementById("d-pano");
  const modalTerrain = document.getElementById("d-terrain");
  if (!iframe || !pano) return;

  const modalVrBtn = document.querySelector('[data-modal-mode="vr360"]');
  syncVrButton(modalVrBtn, currentModalItem);

  if (currentModalMode === "vr360") {
    iframe.hidden = true;
    iframe.removeAttribute("src");
    hideModalTerrain();
    destroyModalPano();
    modalPanoViewer = mountVr360OrPhoto("d-pano", currentModalItem, () => setModalMode("terrain3d"));
    return;
  }

  destroyModalPano();
  pano.hidden = true;

  if (currentModalMode === "terrain3d" && modalTerrain) {
    iframe.hidden = true;
    iframe.removeAttribute("src");
    window.AnadoluyumTerrain?.show(modalTerrain, currentModalItem);
    return;
  }

  hideModalTerrain();
  const url = buildEmbedUrl(currentModalItem);
  if (url) {
    iframe.src = url;
    iframe.hidden = false;
    iframe.title = "Rota Uydu ve Harita Gömülü Görünümü";
  }
}

document.querySelectorAll("[data-modal-mode]").forEach((btn) => {
  btn.addEventListener("click", () => setModalMode(btn.dataset.modalMode));
});

function openDetail(id) {
  const item = window.ACTIVITIES.find((a) => a.id === id);
  if (!item) return;
  currentModalItem = item;
  dialog.dataset.routeId = item.id;
  document.getElementById("d-route-page").href = routePageUrl(item.id);
  document.getElementById("d-trip-fav").dataset.tripFav = item.id;
  document.getElementById("d-trip-add").dataset.tripAdd = item.id;
  document.getElementById("trip-dialog-status").textContent = "";
  window.anadoluyumTripUpdate?.();
  document.getElementById("d-gallery").href = "sanal-turlar.html?rota=" + encodeURIComponent(item.id);
  document.getElementById("d-tag").textContent = `${item.icon || categoryIcons[item.category] || "✦"} ${item.tag} \u00b7 ${item.city}`;
  document.getElementById("d-title").textContent = item.title;
  document.getElementById("d-meta").textContent = item.duration;
  document.getElementById("d-body").textContent = item.body;
  document.getElementById("d-tip").textContent = `\u0130pucu: ${item.tip}`;
  const gMapEl = document.getElementById("d-google-map");
  if (gMapEl) gMapEl.href = mapsSearchUrl(item);
  const sourceLink = document.getElementById("d-source");
  sourceLink.hidden = !item.source;
  if (item.source) {
    sourceLink.href = item.source;
    sourceLink.textContent = (item.sourceLabel || "Resmî kaynak") + " ↗";
  } else sourceLink.removeAttribute("href");

  const defaultMode = item.pano360 ? "vr360" : "terrain3d";
  dialog.showModal();
  setModalMode(defaultMode);
  requestAnimationFrame(() => window.AnadoluyumTerrain?.resize(document.getElementById("d-terrain")));
}

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => { c.classList.remove("active"); c.setAttribute("aria-pressed", "false"); });
    chip.classList.add("active");
    chip.setAttribute("aria-pressed", "true");
    filter = chip.dataset.filter;
    search.value = "";
    render();
  });
});

search.addEventListener("input", () => {
  filter = "all";
  chips.forEach(c => { const active = c.dataset.filter === "all"; c.classList.toggle("active", active); c.setAttribute("aria-pressed", String(active)); });
  render();
});
document.getElementById("search-form")?.addEventListener("submit", event => { event.preventDefault(); render(); document.getElementById("result-count").scrollIntoView({block:"nearest"}); });
citySelect.addEventListener("change", render);
document.getElementById("reset-filters").addEventListener("click", () => {
  citySelect.value = "";
  search.value = "";
  filter = "all";
  chips.forEach(chip => { chip.classList.toggle("active", chip.dataset.filter === "all"); chip.setAttribute("aria-pressed", String(chip.dataset.filter === "all")); });
  render();
});

grid.addEventListener("click", (event) => {
  const card = event.target.closest(".card");
  if (card) openDetail(card.dataset.id);
});

document.getElementById("d-trip-plan")?.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});

dialog.addEventListener("close", () => {
  destroyModalPano();
  hideModalTerrain();
});

document.querySelector(".close").addEventListener("click", () => dialog.close());

// Failed route photos must not leave a blank guide card.
routeDirectory.addEventListener("error", event => {
  const img = event.target;
  if (!img.matches?.(".route-detail > img")) return;
  const cover = document.createElement("div");
  cover.className = "route-cover";
  const icon = document.createElement("span");
  icon.textContent = "🖼️";
  icon.setAttribute("aria-hidden", "true");
  const note = document.createElement("small");
  note.textContent = "Fotoğraf yüklenemedi";
  cover.append(icon, note);
  img.replaceWith(cover);
}, true);

render();

// ── Türkiye Destinasyon Atlası: 3D Arazi Uçuşu + Gerçek 360° Küre Turları ──
const tourScene = document.getElementById("tour-scene");
if (tourScene) {
  const tourSlides = window.ACTIVITIES;
  const tourImage = document.getElementById("tour-image");
  const tourStops = document.getElementById("tour-stops");
  const tourEmbed = document.getElementById("tour-embed");
  const tourPano = document.getElementById("tour-pano");
  const tourTerrain = document.getElementById("tour-terrain");
  const panoStrip = document.getElementById("pano360-strip");
  const modeButtons = document.querySelectorAll("[data-tour-mode]");
  const tourVrBtn = document.querySelector('[data-tour-mode="vr360"]');
  let tourIndex = 0;
  let tourTimer = null;
  let tourPlaying = false;
  let tourMode = "terrain3d";
  let tourPanoViewer = null;
  let terrainUnlocked = false;

  function destroyTourPano() {
    if (tourPanoViewer) {
      try { tourPanoViewer.destroy(); } catch {}
      tourPanoViewer = null;
    }
    document.getElementById("alagok-atlas-photo-caption")?.remove();
  }

  function hideTourTerrain() {
    window.AnadoluyumTerrain?.hide(tourTerrain);
  }

  function syncPanoStrip(activeId) {
    if (!panoStrip) return;
    panoStrip.querySelectorAll(".pano360-chip").forEach((chip) => {
      const active = chip.dataset.routeId === activeId && tourMode === "vr360";
      chip.classList.toggle("active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
  }

  function updateTourModeView(item) {
    if (!item) return;
    syncVrButton(tourVrBtn, item);
    syncPanoStrip(item.id);

    if (tourMode === "photo") {
      destroyTourPano();
      hideTourTerrain();
      if (tourPano) tourPano.hidden = true;
      if (tourEmbed) { tourEmbed.hidden = true; tourEmbed.removeAttribute("src"); }
      return;
    }

    if (tourMode === "vr360" && tourPano) {
      hideTourTerrain();
      if (tourEmbed) { tourEmbed.hidden = true; tourEmbed.removeAttribute("src"); }
      destroyTourPano();
      tourPanoViewer = mountVr360OrPhoto("tour-pano", item, () => setTourMode("terrain3d"));
      return;
    }

    destroyTourPano();
    if (tourPano) tourPano.hidden = true;

    if (tourMode === "terrain3d" && tourTerrain) {
      if (tourEmbed) { tourEmbed.hidden = true; tourEmbed.removeAttribute("src"); }
      if (terrainUnlocked) {
        window.AnadoluyumTerrain?.show(tourTerrain, item);
      } else {
        tourTerrain.hidden = false;
      }
      return;
    }

    hideTourTerrain();
    const embedUrl = buildEmbedUrl(item);
    if (embedUrl && tourEmbed) {
      tourEmbed.src = embedUrl;
      tourEmbed.hidden = false;
      tourEmbed.title = "Uydu ve Harita Gömülü Görünüm";
    }
  }

  function setTourMode(mode) {
    tourMode = mode;
    if (mode === "terrain3d") terrainUnlocked = true;
    modeButtons.forEach((btn) => {
      const active = btn.dataset.tourMode === mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    if (tourScene) {
      tourScene.classList.remove("tour-mode-photo", "tour-mode-terrain3d", "tour-mode-vr360", "tour-mode-map");
      tourScene.classList.add(`tour-mode-${mode}`);
    }
    if (mode !== "photo" && tourPlaying) setTourPlaying(false);
    updateTourModeView(tourSlides[tourIndex]);
  }

  function showTourSlide(index) {
    if (!tourSlides.length) return;
    tourIndex = (index + tourSlides.length) % tourSlides.length;
    const item = tourSlides[tourIndex];
    tourScene.dataset.routeId = item.id;
    document.getElementById("tour-gallery").href = "sanal-turlar.html?rota=" + encodeURIComponent(item.id);
    tourScene.classList.remove("is-moving");
    tourImage.hidden = !item.image;
    if (item.image) tourImage.src = item.image;
    else tourImage.removeAttribute("src");
    tourImage.alt = item.imageAlt || `${item.city} destinasyon görünümü`;
    document.getElementById("tour-location").textContent = `${item.city} · ${item.tag}`;
    document.getElementById("tour-title").textContent = item.title;
    document.getElementById("tour-description").textContent = item.body;
    document.getElementById("tour-duration").textContent = `◷ ${item.duration}`;
    document.getElementById("tour-category").textContent = `${item.icon || categoryIcons[item.category] || "✦"} ${item.tag}`;
    document.getElementById("tour-tip").textContent = `Gezi notu: ${item.tip}`;
    const tourMapEl = document.getElementById("tour-map-link");
    if (tourMapEl) tourMapEl.href = mapsSearchUrl(item);
    document.getElementById("tour-counter").textContent = `${tourIndex + 1} / ${tourSlides.length}`;
    tourStops.querySelectorAll("button").forEach((button, i) => {
      const active = i === tourIndex;
      button.classList.toggle("active", active);
      button.setAttribute("aria-current", active ? "true" : "false");
    });
    updateTourModeView(item);
    requestAnimationFrame(() => tourScene.classList.add("is-moving"));
  }

  function setTourPlaying(playing) {
    tourPlaying = playing;
    const button = document.getElementById("tour-toggle");
    button.textContent = playing ? "⏸ Duraklat" : "▶ Oynat";
    button.setAttribute("aria-pressed", String(playing));
    if (tourTimer) window.clearInterval(tourTimer);
    tourTimer = playing ? window.setInterval(() => showTourSlide(tourIndex + 1), 8000) : null;
  }

  // Build quick-launch strip for all unique self-hosted 360° spherical tours
  if (panoStrip) {
    const seenPanos = new Set();
    const sphereRoutes = tourSlides
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => {
        if (!item.pano360 || seenPanos.has(item.pano360)) return false;
        seenPanos.add(item.pano360);
        return true;
      });
    const label = document.createElement("span");
    label.className = "pano360-strip-label";
    label.textContent = "🥽 Gerçek 360° Küre Turları:";
    panoStrip.appendChild(label);
    for (const { item, idx } of sphereRoutes) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "pano360-chip";
      chip.dataset.routeId = item.id;
      chip.setAttribute("aria-pressed", "false");
      chip.textContent = `${item.city} · ${item.pano360Label || item.title}`;
      chip.addEventListener("click", () => {
        setTourPlaying(false);
        tourMode = "vr360";
        modeButtons.forEach((btn) => {
          const active = btn.dataset.tourMode === "vr360";
          btn.classList.toggle("active", active);
          btn.setAttribute("aria-selected", String(active));
        });
        tourScene.classList.remove("tour-mode-photo", "tour-mode-terrain3d", "tour-mode-vr360", "tour-mode-map");
        tourScene.classList.add("tour-mode-vr360");
        showTourSlide(idx);
      });
      panoStrip.appendChild(chip);
    }
  }

  window.anadoluyumOpen360 = (routeId) => {
    const idx = tourSlides.findIndex(item => item.id === routeId);
    if (idx < 0) return false;
    setTourPlaying(false);
    tourMode = "vr360";
    modeButtons.forEach((btn) => {
      const active = btn.dataset.tourMode === "vr360";
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    tourScene.classList.remove("tour-mode-photo", "tour-mode-terrain3d", "tour-mode-vr360", "tour-mode-map");
    tourScene.classList.add("tour-mode-vr360");
    showTourSlide(idx);
    document.getElementById("gorsel-tur")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  };

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => setTourMode(btn.dataset.tourMode));
  });

  tourStops.innerHTML = tourSlides.map((item, i) => `<button type="button" class="tour-stop" data-index="${i}" aria-label="${item.city}: ${item.title}" aria-current="false">${item.image ? `<img src="${item.image}" alt="" loading="lazy">` : `<span aria-hidden="true">${item.icon || "🌿"}</span>`}<span>${item.city}${item.pano360 ? " · 360°" : ""}<small>${item.tag} · ${item.duration}</small></span></button>`).join("");
  tourStops.addEventListener("click", (event) => {
    const stop = event.target.closest("button[data-index]");
    if (stop) {
      terrainUnlocked = true;
      showTourSlide(Number(stop.dataset.index));
      setTourPlaying(false);
    }
  });
  document.getElementById("tour-prev").addEventListener("click", () => { terrainUnlocked = true; showTourSlide(tourIndex - 1); });
  document.getElementById("tour-next").addEventListener("click", () => { terrainUnlocked = true; showTourSlide(tourIndex + 1); });
  document.getElementById("tour-toggle").addEventListener("click", () => setTourPlaying(!tourPlaying));

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some(e => e.isIntersecting)) {
        io.disconnect();
        if (!terrainUnlocked) {
          terrainUnlocked = true;
          if (tourMode === "terrain3d") updateTourModeView(tourSlides[tourIndex]);
        }
      }
    }, { rootMargin: "450px 0px" });
    io.observe(tourScene);
  } else {
    terrainUnlocked = true;
  }

  tourScene.classList.add("tour-mode-terrain3d");
  showTourSlide(0);
  setTourPlaying(false);
}

document.getElementById("routes-list")?.addEventListener("click", event => {
  const button = event.target.closest("[data-route-open]");
  if (button) openDetail(button.dataset.routeOpen);
});

// Do not leave broken image icons in the mobile discovery grid.
grid.addEventListener("error", event => {
  const img=event.target; if (!(img instanceof HTMLImageElement) || !img.classList.contains("card-img")) return;
  const cover=document.createElement("div");cover.className="route-cover";
  const message=document.createElement("small");message.textContent="Fotoğraf yüklenemedi";cover.append(message);img.replaceWith(cover);
}, true);

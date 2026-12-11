/* Anadoluyum VR — 3D Arazi Uçuşu (MapLibre GL JS + Esri Uydu + AWS Terrarium 3D Yükseklik)
 * %100 açık kaynak / API anahtarsız / ücretsiz 3D uydu arazi uçuşu.
 */
(() => {
  "use strict";

  const MAPLIBRE_JS_URLS = [
    "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js",
    "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js"
  ];
  const MAPLIBRE_CSS_URLS = [
    "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css",
    "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css"
  ];

  const ESRI_SATELLITE = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
  const ESRI_LABELS = "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}";
  const AWS_TERRARIUM = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";

  let sdkPromise = null;
  const controllers = new WeakMap();
  const reducedMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function loadStylesheet(urls) {
    if (document.querySelector('link[data-anadoluyum-maplibre="css"]')) return;
    let idx = 0;
    const tryNext = () => {
      if (idx >= urls.length) return;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = urls[idx++];
      link.dataset.anadoluyumMaplibre = "css";
      link.onerror = () => { link.remove(); tryNext(); };
      document.head.appendChild(link);
    };
    tryNext();
  }

  function ensureMapLibre() {
    if (window.maplibregl) return Promise.resolve(window.maplibregl);
    if (sdkPromise) return sdkPromise;
    loadStylesheet(MAPLIBRE_CSS_URLS);
    sdkPromise = new Promise((resolve, reject) => {
      let idx = 0;
      const tryNext = () => {
        if (idx >= MAPLIBRE_JS_URLS.length) {
          reject(new Error("3D arazi motoru yüklenemedi"));
          return;
        }
        const script = document.createElement("script");
        script.src = MAPLIBRE_JS_URLS[idx++];
        script.async = true;
        const timer = setTimeout(() => {
          script.remove();
          tryNext();
        }, 14000);
        script.onload = () => {
          clearTimeout(timer);
          if (window.maplibregl) resolve(window.maplibregl);
          else { script.remove(); tryNext(); }
        };
        script.onerror = () => {
          clearTimeout(timer);
          script.remove();
          tryNext();
        };
        document.head.appendChild(script);
      };
      tryNext();
    }).catch((err) => {
      sdkPromise = null;
      throw err;
    });
    return sdkPromise;
  }

  function cameraPreset(item) {
    const natureCats = new Set(["milli", "tabiat", "doga", "selale", "spor"]);
    const isNature = natureCats.has(item.category);
    const bearing = Number.isFinite(Number(item.heading)) ? Number(item.heading) : 25;
    return {
      zoom: isNature ? 13.3 : 14.8,
      pitch: isNature ? 68 : 62,
      bearing,
      exaggeration: isNature ? 1.7 : 1.45
    };
  }

  function buildStyle(exaggeration) {
    return {
      version: 8,
      sources: {
        satellite: {
          type: "raster",
          tiles: [ESRI_SATELLITE],
          tileSize: 256,
          maxzoom: 18,
          attribution: "Uydu © Esri, Maxar, Earthstar Geographics"
        },
        labels: {
          type: "raster",
          tiles: [ESRI_LABELS],
          tileSize: 256,
          maxzoom: 18
        },
        terrainSource: {
          type: "raster-dem",
          tiles: [AWS_TERRARIUM],
          encoding: "terrarium",
          tileSize: 256,
          maxzoom: 15,
          attribution: "3D Yükseklik © Mapzen / AWS Open Data"
        }
      },
      layers: [
        {
          id: "satellite-layer",
          type: "raster",
          source: "satellite"
        },
        {
          id: "labels-layer",
          type: "raster",
          source: "labels",
          paint: { "raster-opacity": 0.78 }
        }
      ],
      terrain: {
        source: "terrainSource",
        exaggeration: exaggeration || 1.6
      }
    };
  }

  function createController(container) {
    container.replaceChildren();
    container.classList.add("terrain-host");

    const stage = document.createElement("div");
    stage.className = "terrain-stage";
    stage.tabIndex = 0;
    stage.setAttribute("role", "application");
    stage.setAttribute("aria-label", "3D Arazi Uçuşu haritası: sürükleyerek çevir, kaydırarak yakınlaş, ok tuşlarıyla uç");

    const hud = document.createElement("div");
    hud.className = "terrain-hud";
    hud.innerHTML = '<span class="terrain-hud-badge">🏔️ 3D Arazi Uçuşu</span><strong class="terrain-hud-title"></strong><small class="terrain-hud-coords"></small>';

    const status = document.createElement("div");
    status.className = "terrain-status";
    status.textContent = "🏔️ 3D uydu ve yükselti modeli yükleniyor…";

    const bar = document.createElement("div");
    bar.className = "terrain-toolbar";
    bar.setAttribute("aria-label", "3D Arazi Uçuşu kontrolleri");

    const mkBtn = (text, title, onClick, extraClass = "") => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "terrain-btn" + (extraClass ? " " + extraClass : "");
      b.textContent = text;
      b.title = title;
      b.setAttribute("aria-label", title);
      b.addEventListener("click", onClick);
      bar.appendChild(b);
      return b;
    };

    const ctrl = {
      container,
      stage,
      hud,
      status,
      bar,
      map: null,
      marker: null,
      item: null,
      ready: false,
      visible: false,
      orbiting: false,
      rafId: 0,
      lastFrame: 0,
      pitchStep: 0,
      loadSeq: 0,
      orbitBtn: null,
      pitchBtn: null
    };

    const pitchModes = [
      { pitch: 66, label: "📐 3D Eğim" },
      { pitch: 76, label: "✈️ Ufuk Uçuşu" },
      { pitch: 0,  label: "🛰️ Kuşbakışı" }
    ];

    function syncOrbitButton() {
      if (!ctrl.orbitBtn) return;
      ctrl.orbitBtn.textContent = ctrl.orbiting ? "⏸ Uçuşu Duraklat" : "🚁 360° Uçuş";
      ctrl.orbitBtn.setAttribute("aria-pressed", String(ctrl.orbiting));
      ctrl.orbitBtn.classList.toggle("is-active", ctrl.orbiting);
    }

    function stopOrbit() {
      ctrl.orbiting = false;
      if (ctrl.rafId) {
        cancelAnimationFrame(ctrl.rafId);
        ctrl.rafId = 0;
      }
      ctrl.lastFrame = 0;
      syncOrbitButton();
    }

    function orbitTick(ts) {
      if (!ctrl.orbiting || !ctrl.visible || !ctrl.map) {
        ctrl.rafId = 0;
        return;
      }
      if (!ctrl.lastFrame) ctrl.lastFrame = ts;
      const dt = Math.min(0.08, (ts - ctrl.lastFrame) / 1000);
      ctrl.lastFrame = ts;
      try {
        const nextBearing = (ctrl.map.getBearing() + dt * 7.5) % 360;
        ctrl.map.setBearing(nextBearing);
      } catch {}
      ctrl.rafId = requestAnimationFrame(orbitTick);
    }

    function startOrbit() {
      if (!ctrl.map || !ctrl.visible) return;
      if (ctrl.orbiting) return;
      ctrl.orbiting = true;
      ctrl.lastFrame = 0;
      syncOrbitButton();
      ctrl.rafId = requestAnimationFrame(orbitTick);
    }

    function toggleOrbit() {
      if (ctrl.orbiting) stopOrbit();
      else startOrbit();
    }

    function focusCurrent(instant = false) {
      if (!ctrl.map || !ctrl.item) return;
      const preset = cameraPreset(ctrl.item);
      ctrl.pitchStep = 0;
      if (ctrl.pitchBtn) ctrl.pitchBtn.textContent = pitchModes[0].label;
      const opts = {
        center: [Number(ctrl.item.lng), Number(ctrl.item.lat)],
        zoom: preset.zoom,
        pitch: preset.pitch,
        bearing: preset.bearing
      };
      try {
        ctrl.map.setTerrain({ source: "terrainSource", exaggeration: preset.exaggeration });
      } catch {}
      if (instant || reducedMotion()) {
        ctrl.map.jumpTo(opts);
      } else {
        ctrl.map.flyTo({ ...opts, duration: 1350, essential: true });
      }
    }

    ctrl.orbitBtn = mkBtn("🚁 360° Uçuş", "360° çevresel arazi uçuşunu başlat veya duraklat", toggleOrbit, "terrain-btn-primary");
    mkBtn("↶", "Sola dön", () => {
      stopOrbit();
      if (ctrl.map) ctrl.map.easeTo({ bearing: ctrl.map.getBearing() - 35, duration: 450 });
    });
    mkBtn("+", "Yakınlaştır", () => {
      if (ctrl.map) ctrl.map.easeTo({ zoom: Math.min(17.5, ctrl.map.getZoom() + 0.9), duration: 350 });
    });
    mkBtn("−", "Uzaklaştır", () => {
      if (ctrl.map) ctrl.map.easeTo({ zoom: Math.max(8, ctrl.map.getZoom() - 0.9), duration: 350 });
    });
    mkBtn("↷", "Sağa dön", () => {
      stopOrbit();
      if (ctrl.map) ctrl.map.easeTo({ bearing: ctrl.map.getBearing() + 35, duration: 450 });
    });
    ctrl.pitchBtn = mkBtn(pitchModes[0].label, "Kamera açısını değiştir (3D Eğim / Ufuk / Kuşbakışı)", () => {
      if (!ctrl.map) return;
      ctrl.pitchStep = (ctrl.pitchStep + 1) % pitchModes.length;
      const mode = pitchModes[ctrl.pitchStep];
      ctrl.pitchBtn.textContent = mode.label;
      ctrl.map.easeTo({ pitch: mode.pitch, duration: 600 });
    });
    mkBtn("🎯 Odakla", "Rota merkezine dön", () => focusCurrent(false));
    mkBtn("⛶", "Tam ekran 3D Arazi Uçuşu", async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await container.requestFullscreen();
        setTimeout(() => ctrl.map?.resize(), 120);
      } catch {}
    });

    stage.addEventListener("keydown", (e) => {
      if (!ctrl.map) return;
      if (e.key === " ") { e.preventDefault(); toggleOrbit(); return; }
      if (e.key === "+" || e.key === "=") { e.preventDefault(); ctrl.map.easeTo({ zoom: Math.min(17.5, ctrl.map.getZoom() + 0.8), duration: 250 }); return; }
      if (e.key === "-") { e.preventDefault(); ctrl.map.easeTo({ zoom: Math.max(8, ctrl.map.getZoom() - 0.8), duration: 250 }); return; }
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { e.preventDefault(); stopOrbit(); ctrl.map.easeTo({ bearing: ctrl.map.getBearing() - 25, duration: 280 }); }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { e.preventDefault(); stopOrbit(); ctrl.map.easeTo({ bearing: ctrl.map.getBearing() + 25, duration: 280 }); }
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") { e.preventDefault(); ctrl.map.easeTo({ pitch: Math.min(80, ctrl.map.getPitch() + 8), duration: 280 }); }
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") { e.preventDefault(); ctrl.map.easeTo({ pitch: Math.max(0, ctrl.map.getPitch() - 8), duration: 280 }); }
    });

    container.append(stage, hud, status, bar);

    ctrl.stopOrbit = stopOrbit;
    ctrl.startOrbit = startOrbit;
    ctrl.focusCurrent = focusCurrent;
    controllers.set(container, ctrl);
    return ctrl;
  }

  function updateHud(ctrl, item) {
    const titleEl = ctrl.hud.querySelector(".terrain-hud-title");
    const coordsEl = ctrl.hud.querySelector(".terrain-hud-coords");
    if (titleEl) titleEl.textContent = `${item.city} · ${item.title}`;
    if (coordsEl) {
      const lat = Number(item.lat).toFixed(4);
      const lng = Number(item.lng).toFixed(4);
      coordsEl.textContent = `${lat}°K, ${lng}°D · Sürükle · Yakınlaş · 360° Uç`;
    }
  }

  function placeMarker(ctrl, maplibregl, item) {
    const lngLat = [Number(item.lng), Number(item.lat)];
    if (!ctrl.marker) {
      const el = document.createElement("div");
      el.className = "terrain-pin";
      el.innerHTML = '<span class="terrain-pin-pulse"></span><span class="terrain-pin-core"></span>';
      ctrl.marker = new maplibregl.Marker({ element: el, anchor: "center" })
        .setLngLat(lngLat)
        .addTo(ctrl.map);
    } else {
      ctrl.marker.setLngLat(lngLat);
    }
    const el = ctrl.marker.getElement();
    el.title = `${item.city} · ${item.title}`;
  }

  async function show(container, item) {
    if (!container || !item) return;
    let ctrl = controllers.get(container);
    if (!ctrl) ctrl = createController(container);

    container.hidden = false;
    ctrl.visible = true;
    ctrl.item = item;
    const seq = ++ctrl.loadSeq;

    const lat = Number(item.lat);
    const lng = Number(item.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      ctrl.status.textContent = "Bu rota için koordinat bilgisi henüz bulunmuyor.";
      ctrl.status.hidden = false;
      return;
    }

    updateHud(ctrl, item);

    if (!ctrl.map) {
      ctrl.status.textContent = `🏔️ ${item.city} · ${item.title} 3D uydu ve yükselti modeli hazırlanıyor…`;
      ctrl.status.hidden = false;
      try {
        const maplibregl = await ensureMapLibre();
        if (ctrl.loadSeq !== seq || !ctrl.visible) return;
        const preset = cameraPreset(item);
        const map = new maplibregl.Map({
          container: ctrl.stage,
          style: buildStyle(preset.exaggeration),
          center: [lng, lat],
          zoom: preset.zoom,
          pitch: preset.pitch,
          bearing: preset.bearing,
          maxPitch: 80,
          antialias: true,
          attributionControl: { compact: true }
        });

        ctrl.map = map;
        map.on("dragstart", () => ctrl.stopOrbit());
        map.on("rotatestart", () => ctrl.stopOrbit());
        map.on("pitchstart", () => ctrl.stopOrbit());
        map.on("style.load", () => {
          try {
            map.setSky?.({
              "sky-color": "#0b293b",
              "sky-horizon-blend": 0.45,
              "horizon-color": "#89c9dc",
              "horizon-fog-blend": 0.6,
              "fog-color": "#173c50",
              "fog-ground-blend": 0.3
            });
          } catch {}
        });
        map.on("load", () => {
          ctrl.ready = true;
          ctrl.status.hidden = true;
          placeMarker(ctrl, maplibregl, ctrl.item);
          map.resize();
          if (ctrl.visible && !reducedMotion()) {
            ctrl.startOrbit();
          }
        });
        map.on("error", (ev) => {
          if (!ctrl.ready && ev?.error?.message?.toLowerCase().includes("webgl")) {
            ctrl.status.textContent = "Bu tarayıcıda WebGL 3D hızlandırma kapalı. Uydu & Konum sekmesini kullanabilirsiniz.";
            ctrl.status.hidden = false;
          }
        });
      } catch (err) {
        if (ctrl.loadSeq !== seq) return;
        ctrl.status.textContent = "3D Arazi Uçuşu şu an yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.";
        ctrl.status.hidden = false;
      }
      return;
    }

    // Reuse persistent MapLibre instance (zero WebGL leaks)
    ctrl.stopOrbit();
    ctrl.status.hidden = true;
    try {
      placeMarker(ctrl, window.maplibregl, item);
      ctrl.map.resize();
      ctrl.focusCurrent(false);
      if (!reducedMotion()) {
        const resumeSeq = seq;
        setTimeout(() => {
          if (ctrl.visible && ctrl.loadSeq === resumeSeq) ctrl.startOrbit();
        }, 1500);
      }
    } catch {}
  }

  function hide(container) {
    if (!container) return;
    const ctrl = controllers.get(container);
    if (ctrl) {
      ctrl.visible = false;
      ctrl.stopOrbit();
    }
    container.hidden = true;
  }

  function resize(container) {
    const ctrl = controllers.get(container);
    if (ctrl?.map && ctrl.visible) {
      try { ctrl.map.resize(); } catch {}
    }
  }

  window.AnadoluyumTerrain = { show, hide, resize };
})();

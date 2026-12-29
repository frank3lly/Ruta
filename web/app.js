(function () {
  'use strict';

  // Provincias de la República Dominicana.
  const PROVINCES = [
    'Azua',
    'Bahoruco',
    'Barahona',
    'Dajabón',
    'Distrito Nacional',
    'Duarte',
    'El Seibo',
    'Elías Piña',
    'Espaillat',
    'Hato Mayor',
    'Hermanas Mirabal',
    'Independencia',
    'La Altagracia',
    'La Romana',
    'La Vega',
    'María Trinidad Sánchez',
    'Monseñor Nouel',
    'Monte Cristi',
    'Monte Plata',
    'Pedernales',
    'Peravia',
    'Puerto Plata',
    'Samaná',
    'San Cristóbal',
    'San José de Ocoa',
    'San Juan',
    'San Pedro de Macorís',
    'Sánchez Ramírez',
    'Santiago',
    'Santiago Rodríguez',
    'Santo Domingo',
    'Valverde',
  ];

  const ALIASES = {
    spm: 'San Pedro de Macorís',
    'san pedro': 'San Pedro de Macorís',
    'san pedro de macoris': 'San Pedro de Macorís',
    'san pedro macoris': 'San Pedro de Macorís',
  };

  // Límites geográficos usados por backend/src/seed.js.
  const CITY_BOUNDS = {
    'La Romana': { minLat: 18.38, maxLat: 18.48, minLng: -69.05, maxLng: -68.85 },
    'San Pedro': { minLat: 18.42, maxLat: 18.5, minLng: -69.35, maxLng: -69.25 },
  };

  // Rutas definitivas registradas en backend/src/seed.js.
  const ROUTES = [
    {
      id: 'la_romana_ruta_a',
      province: 'La Romana',
      cityBounds: 'La Romana',
      name: 'Ruta A',
      file: 'Rutas/Ruta-A-LRM.geojson',
      vehicleType: 'carrito',
      price: 50,
    },
    {
      id: 'la_romana_ruta_b',
      province: 'La Romana',
      cityBounds: 'La Romana',
      name: 'Ruta B',
      file: 'Rutas/Ruta-B-LRM.geojson',
      vehicleType: 'carrito',
      price: 50,
    },
    {
      id: 'san_pedro_ruta_a',
      province: 'San Pedro de Macorís',
      cityBounds: 'San Pedro',
      name: 'Ruta A',
      file: 'Rutas/Ruta-A-Subiendo-SPM.geojson',
      vehicleType: 'guaguita',
      price: 40,
    },
    {
      id: 'san_pedro_ruta_b',
      province: 'San Pedro de Macorís',
      cityBounds: 'San Pedro',
      name: 'Ruta B',
      file: 'Rutas/Ruta-B-SPM.geojson',
      vehicleType: 'guaguita',
      price: 40,
    },
    {
      id: 'san_pedro_ruta_c',
      province: 'San Pedro de Macorís',
      cityBounds: 'San Pedro',
      name: 'Ruta C',
      file: 'Rutas/Ruta-C-SPM.geojson',
      vehicleType: 'guaguita',
      price: 40,
    },
  ];

  const COVERED_PROVINCES = ROUTES.reduce((acc, route) => {
    if (!acc[route.province]) acc[route.province] = [];
    acc[route.province].push(route);
    return acc;
  }, {});

  const normalize = (value) =>
    String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/\s+/g, ' ');

  const escapeHtml = (value) =>
    String(value ?? '').replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    })[character]);

  // Iconos SVG con el mismo trazo usado en el mapa móvil.
  const ICONS = {
    stop:
      '<svg class="ruta-marker__svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<rect x="7" y="3" width="10" height="8" rx="2" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M10 7h4M12 11v10M9 21h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>',
    bus:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<rect x="5" y="3" width="14" height="16" rx="3" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M7 7h10v5H7zM8 19v2M16 19v2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="8.5" cy="15.5" r="1" fill="currentColor"/>' +
      '<circle cx="15.5" cy="15.5" r="1" fill="currentColor"/>' +
      '</svg>',
    car:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M5 11l2-5h10l2 5v7H5v-7z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M7 11h10M7 18v2M17 18v2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="8.5" cy="14.5" r="1" fill="currentColor"/>' +
      '<circle cx="15.5" cy="15.5" r="1" fill="currentColor"/>' +
      '</svg>',
    pin:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" ' +
      'stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="12" cy="9" r="2.5" stroke="currentColor" stroke-width="2"/>' +
      '</svg>',
    focus:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="6" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="12" cy="12" r="1.5" fill="currentColor"/>' +
      '</svg>',
  };

  const vehicleLabel = (type) => (type === 'guaguita' ? 'Guagua' : 'Carro público');

  // Elementos de la página.
  const form = document.getElementById('province-form');
  const input = document.getElementById('province-input');
  const clearButton = document.getElementById('clear-search');
  const suggestionsEl = document.getElementById('province-suggestions');
  const coveredView = document.getElementById('covered-view');
  const emptyView = document.getElementById('empty-view');
  const provinceTitle = document.getElementById('province-title');
  const provinceMeta = document.getElementById('province-meta');
  const routesList = document.getElementById('routes-list');
  const showAllButton = document.getElementById('show-all-routes');
  const mapStatus = document.getElementById('map-status');
  const mapStatusText = document.getElementById('map-status-text');
  const emptyTitle = document.getElementById('empty-title');
  const emptyMessage = document.getElementById('empty-message');
  const modal = document.getElementById('contribute-modal');

  // Estado.
  const routeCache = new Map();
  let map = null;
  let routeLayer = null;
  let stopLayer = null;
  let currentProvince = null;
  let selectedRouteId = null;
  let loadSequence = 0;
  let lastFocusedElement = null;

  // ---------- Parseo de GeoJSON (misma lógica que backend/src/seed.js) ----------

  function parseGeoJSONRoute(data, bounds) {
    const stops = [];
    const segments = [];

    (data.features || []).forEach((feature) => {
      const geometry = feature && feature.geometry;
      if (!geometry) return;

      if (geometry.type === 'Point') {
        const [lng, lat] = geometry.coordinates;
        stops.push({
          name: (feature.properties && feature.properties.name) || 'Parada',
          latitude: lat,
          longitude: lng,
        });
        return;
      }

      if (geometry.type === 'LineString' || geometry.type === 'MultiLineString') {
        const points =
          geometry.type === 'LineString'
            ? geometry.coordinates
            : [].concat(...geometry.coordinates);

        if (bounds && points.length > 0) {
          const [firstLng, firstLat] = points[0];
          if (
            firstLat < bounds.minLat ||
            firstLat > bounds.maxLat ||
            firstLng < bounds.minLng ||
            firstLng > bounds.maxLng
          ) {
            return;
          }
        }

        if (points.length > 0) segments.push(points);
      }
    });

    let chain = [];

    if (segments.length === 1) {
      chain = [...segments[0]];
    } else if (segments.length > 1) {
      const used = new Set([0]);
      chain = [...segments[0]];
      const distance = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);

      while (used.size < segments.length) {
        const chainEnd = chain[chain.length - 1];
        let bestIndex = -1;
        let bestDistance = Infinity;
        let bestReverse = false;

        for (let index = 0; index < segments.length; index += 1) {
          if (used.has(index)) continue;
          const segment = segments[index];
          const startDistance = distance(chainEnd, segment[0]);
          const endDistance = distance(chainEnd, segment[segment.length - 1]);

          if (startDistance < bestDistance) {
            bestDistance = startDistance;
            bestIndex = index;
            bestReverse = false;
          }
          if (endDistance < bestDistance) {
            bestDistance = endDistance;
            bestIndex = index;
            bestReverse = true;
          }
        }

        if (bestIndex === -1) break;
        used.add(bestIndex);
        const nextSegment = bestReverse
          ? [...segments[bestIndex]].reverse()
          : segments[bestIndex];
        chain.push(...nextSegment);
      }
    }

    const coords = [];
    chain.forEach((point) => {
      const latLng = [point[1], point[0]];
      const last = coords[coords.length - 1];
      if (!last || last[0] !== latLng[0] || last[1] !== latLng[1]) {
        coords.push(latLng);
      }
    });

    return { coords, stops };
  }

  async function getRouteData(route) {
    if (routeCache.has(route.id)) return routeCache.get(route.id);

    const response = await fetch(route.file);
    if (!response.ok) {
      throw new Error(`No se pudo cargar ${route.file}`);
    }

    const geojson = await response.json();
    const parsed = parseGeoJSONRoute(geojson, CITY_BOUNDS[route.cityBounds]);
    routeCache.set(route.id, parsed);
    return parsed;
  }

  // ---------- Mapa ----------

  function showMapStatus(message, isError = false) {
    mapStatus.hidden = false;
    mapStatus.classList.toggle('is-error', isError);
    mapStatusText.textContent = message;
  }

  function hideMapStatus() {
    mapStatus.hidden = true;
  }

  function initMap() {
    if (typeof L === 'undefined') {
      showMapStatus('No se pudo cargar el mapa. Verifica tu conexión.', true);
      return;
    }

    map = L.map('map', {
      attributionControl: false,
      preferCanvas: true,
      zoomControl: false,
    }).setView([18.45, -69.0], 11);

    L.control.zoom({ position: 'bottomleft' }).addTo(map);
    L.control.attribution({ position: 'bottomleft', prefix: false }).addTo(map);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    routeLayer = L.layerGroup().addTo(map);
    stopLayer = L.layerGroup().addTo(map);
  }

  const stopIcon = () =>
    L.divIcon({
      className: 'ruta-marker',
      html: '<div class="ruta-marker__bubble">' + ICONS.stop + '</div>',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -18],
    });

  function drawRoutes(routes) {
    if (!map) return;

    routeLayer.clearLayers();
    stopLayer.clearLayers();

    const orderedRoutes = [...routes].sort((a, b) => {
      const aSelected = a.id === selectedRouteId ? 1 : 0;
      const bSelected = b.id === selectedRouteId ? 1 : 0;
      return aSelected - bSelected;
    });

    orderedRoutes.forEach((route) => {
      const parsed = routeCache.get(route.id);
      if (!parsed || parsed.coords.length === 0) return;

      const isSelected = selectedRouteId === route.id;
      const isDimmed = Boolean(selectedRouteId) && !isSelected;

      L.polyline(parsed.coords, {
        color: '#0e0857',
        opacity: isDimmed ? 0.18 : 0.95,
        weight: isSelected ? 6 : isDimmed ? 4 : 5,
      })
        .bindPopup(
          '<strong>' + escapeHtml(route.name) + '</strong><br>' +
            escapeHtml(route.province) + ' · ' + escapeHtml(vehicleLabel(route.vehicleType))
        )
        .addTo(routeLayer);

      if (!isDimmed) {
        parsed.stops.forEach((stop) => {
          L.marker([Number(stop.latitude), Number(stop.longitude)], {
            icon: stopIcon(),
            title: String(stop.name || 'Parada autorizada'),
          })
            .bindPopup(
              '<strong>' + escapeHtml(stop.name || 'Parada autorizada') + '</strong><br>Parada autorizada'
            )
            .addTo(stopLayer);
        });
      }
    });
  }

  function fitMap(routes) {
    if (!map) return;

    const selected = routes.find((route) => route.id === selectedRouteId);
    const fitRoutes = selected ? [selected] : routes;
    const points = [];

    fitRoutes.forEach((route) => {
      const parsed = routeCache.get(route.id);
      if (!parsed) return;
      parsed.coords.forEach((point) => points.push(point));
    });

    if (points.length === 0) return;

    if (points.length === 1) {
      map.setView(points[0], 15, { animate: true });
    } else {
      map.fitBounds(L.latLngBounds(points), {
        animate: true,
        maxZoom: 16,
        padding: [44, 44],
      });
    }
  }

  // ---------- Lista de rutas ----------

  function renderRoutesList(routes) {
    routesList.innerHTML = '';

    if (routes.length === 0) {
      routesList.innerHTML = '<p class="loading-routes">No hay rutas configuradas.</p>';
      return;
    }

    routes.forEach((route) => {
      const parsed = routeCache.get(route.id);
      const stopCount = parsed ? parsed.stops.length : 0;
      const isSelected = selectedRouteId === route.id;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'route-card' + (isSelected ? ' is-active' : '');
      card.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      card.setAttribute('aria-label', `${route.name} en ${route.province}. Enfocar en el mapa`);

      const metaParts = [
        route.province,
        vehicleLabel(route.vehicleType),
        `RD$ ${route.price}`,
        `${stopCount} ${stopCount === 1 ? 'parada' : 'paradas'}`,
      ];

      card.innerHTML =
        '<span class="route-icon" aria-hidden="true">' +
        (route.vehicleType === 'guaguita' ? ICONS.bus : ICONS.car) +
        '</span>' +
        '<span class="route-info">' +
        '<span class="route-name">' + escapeHtml(route.name) + '</span>' +
        '<span class="route-details">' + escapeHtml(metaParts.join(' • ')) + '</span>' +
        '</span>' +
        (isSelected
          ? '<span class="route-badge">ACTIVA</span>'
          : '<span class="route-action">' + ICONS.focus + 'Enfocar</span>');

      card.addEventListener('click', () => {
        selectedRouteId = selectedRouteId === route.id ? null : route.id;
        updateRouteSelection(routes);
      });

      routesList.appendChild(card);
    });
  }

  function updateRouteSelection(routes) {
    renderRoutesList(routes);
    drawRoutes(routes);
    fitMap(routes);
    showAllButton.hidden = !selectedRouteId;
  }

  // ---------- Provincias ----------

  function matchProvinces(query) {
    const normalizedQuery = normalize(query);
    if (!normalizedQuery) return [];

    const aliasProvince = ALIASES[normalizedQuery];
    const matches = PROVINCES.filter((province) => {
      const normalizedProvince = normalize(province);
      return (
        normalizedProvince.includes(normalizedQuery) ||
        (aliasProvince && province === aliasProvince)
      );
    });

    // Si la búsqueda es exacta, colócala primero.
    matches.sort((a, b) => {
      const aExact = normalize(a) === normalizedQuery ? 0 : 1;
      const bExact = normalize(b) === normalizedQuery ? 0 : 1;
      return aExact - bExact;
    });

    return matches;
  }

  function resolveProvince(query) {
    const normalizedQuery = normalize(query);
    if (!normalizedQuery) return null;
    if (ALIASES[normalizedQuery]) return ALIASES[normalizedQuery];

    const exact = PROVINCES.find((province) => normalize(province) === normalizedQuery);
    if (exact) return exact;

    const matches = matchProvinces(query);
    return matches.length > 0 ? matches[0] : null;
  }

  function renderSuggestions(query) {
    const matches = matchProvinces(query);

    if (!query.trim() || matches.length === 0) {
      suggestionsEl.hidden = true;
      suggestionsEl.innerHTML = '';
      input.setAttribute('aria-expanded', 'false');
      return;
    }

    suggestionsEl.innerHTML = '';
    matches.slice(0, 8).forEach((province) => {
      const isCovered = Boolean(COVERED_PROVINCES[province]);
      const item = document.createElement('li');
      item.setAttribute('role', 'option');

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'suggestion-item';
      button.innerHTML =
        '<span class="suggestion-icon" aria-hidden="true">' + ICONS.pin + '</span>' +
        '<span class="suggestion-text">' +
        '<span class="suggestion-title">' + escapeHtml(province) + '</span>' +
        '<span class="suggestion-subtitle' + (isCovered ? ' is-available' : '') + '">' +
        (isCovered ? 'Rutas disponibles' : 'Sin rutas por ahora') +
        '</span></span>';

      button.addEventListener('click', () => {
        input.value = province;
        hideSuggestions();
        showProvince(province, true);
      });

      item.appendChild(button);
      suggestionsEl.appendChild(item);
    });

    suggestionsEl.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }

  function hideSuggestions() {
    suggestionsEl.hidden = true;
    suggestionsEl.innerHTML = '';
    input.setAttribute('aria-expanded', 'false');
  }

  function showCoveredProvince(province) {
    coveredView.hidden = false;
    emptyView.hidden = true;
    provinceTitle.textContent = province;
    showAllButton.hidden = !selectedRouteId;

    if (map) {
      window.setTimeout(() => map.invalidateSize(false), 0);
    }
  }

  function showEmptyState(name, isKnownProvince) {
    coveredView.hidden = true;
    emptyView.hidden = false;

    if (isKnownProvince) {
      emptyTitle.textContent = `Aún no hay rutas en ${name}`;
      emptyMessage.textContent =
        `Por ahora RUTA solo tiene rutas disponibles en La Romana y San Pedro de Macorís. ` +
        `Ayúdanos a agregar ${name}: consulta las indicaciones y comparte el trazado de sus rutas en GitHub.`;
    } else {
      emptyTitle.textContent = `Aún no hay rutas para “${name}”`;
      emptyMessage.textContent =
        'Por ahora RUTA solo tiene rutas disponibles en La Romana y San Pedro de Macorís. ' +
        'Si conoces rutas de esta zona, puedes contribuirlas en el repositorio de GitHub.';
    }
  }

  async function showProvince(province, isUserAction) {
    const routes = COVERED_PROVINCES[province];

    if (!routes) {
      currentProvince = null;
      selectedRouteId = null;
      showEmptyState(province, true);
      if (isUserAction && input.value.trim() === '') input.value = province;
      return;
    }

    const requestId = ++loadSequence;
    currentProvince = province;
    selectedRouteId = null;
    showCoveredProvince(province);
    provinceMeta.textContent = '';
    routesList.innerHTML = '<p class="loading-routes">Cargando rutas...</p>';
    showMapStatus('Cargando mapa...');

    if (!map) initMap();

    try {
      if (!map) {
        throw new Error('No se pudo cargar el mapa.');
      }

      await Promise.all(routes.map((route) => getRouteData(route)));
      if (requestId !== loadSequence) return;

      const stopTotal = routes.reduce((total, route) => {
        const parsed = routeCache.get(route.id);
        return total + (parsed ? parsed.stops.length : 0);
      }, 0);
      provinceMeta.textContent =
        `${routes.length} ${routes.length === 1 ? 'ruta disponible' : 'rutas disponibles'} · ` +
        `${stopTotal} ${stopTotal === 1 ? 'parada' : 'paradas'}`;

      renderRoutesList(routes);
      drawRoutes(routes);
      hideMapStatus();
      window.setTimeout(() => {
        if (requestId !== loadSequence) return;
        if (map) map.invalidateSize(false);
        fitMap(routes);
      }, 0);
    } catch (error) {
      if (requestId !== loadSequence) return;
      routesList.innerHTML = '<p class="loading-routes">No se pudieron cargar las rutas.</p>';
      showMapStatus('No se pudieron cargar las rutas. Verifica tu conexión.', true);
      console.error(error);
    }
  }

  // ---------- Buscador ----------

  function updateClearButton() {
    clearButton.hidden = input.value.length === 0;
  }

  input.addEventListener('input', () => {
    updateClearButton();
    renderSuggestions(input.value);
  });

  input.addEventListener('focus', () => {
    if (input.value.trim()) renderSuggestions(input.value);
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      hideSuggestions();
    }
  });

  input.addEventListener('blur', () => {
    window.setTimeout(() => {
      if (!suggestionsEl.contains(document.activeElement)) hideSuggestions();
    }, 120);
  });

  clearButton.addEventListener('click', () => {
    input.value = '';
    updateClearButton();
    hideSuggestions();
    input.focus();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    hideSuggestions();

    const query = input.value.trim();
    if (!query) {
      input.focus();
      return;
    }

    const province = resolveProvince(query);
    if (province) {
      input.value = province;
      updateClearButton();
      showProvince(province, true);
    } else {
      currentProvince = null;
      selectedRouteId = null;
      hideSuggestions();
      showEmptyState(query, false);
    }
  });

  document.querySelectorAll('[data-province]').forEach((button) => {
    button.addEventListener('click', () => {
      const province = button.getAttribute('data-province');
      input.value = province;
      updateClearButton();
      hideSuggestions();
      showProvince(province, true);
    });
  });

  showAllButton.addEventListener('click', () => {
    if (!currentProvince) return;
    selectedRouteId = null;
    updateRouteSelection(COVERED_PROVINCES[currentProvince]);
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.search-wrapper')) hideSuggestions();
  });

  // ---------- Modal de contribución ----------

  function openModal(trigger) {
    lastFocusedElement = trigger || document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const closeButton = modal.querySelector('.modal-close');
    if (closeButton) closeButton.focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  document.querySelectorAll('.js-open-contribute').forEach((button) => {
    button.addEventListener('click', () => openModal(button));
  });

  modal.querySelectorAll('[data-close-modal]').forEach((element) => {
    element.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) closeModal();
  });

  // ---------- Inicio ----------

  initMap();
  updateClearButton();
  showProvince('La Romana', false);
})();

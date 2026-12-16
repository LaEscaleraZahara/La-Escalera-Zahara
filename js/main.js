(() => {
  'use strict';

  document.documentElement.classList.add('has-js');

  const config = window.SITE_CONFIG || {};
  const urls = {
    booking: config.bookingUrl || 'https://www.booking.com/hotel/es/la-escalera-zahara-de-la-sierra.es.html',
    airbnb: config.airbnbUrl || 'https://www.airbnb.es/rooms/1451979739905839541',
    instagram: config.instagramUrl || 'https://www.instagram.com/alojamiento_rural_la_escalera/'
  };
  const whatsappNumber = String(config.whatsappNumber || '').replace(/\D/g, '');
  const makeWhatsAppUrl = (
    message = '¡Hola! Me gustaría consultar disponibilidad y el descuento por reserva directa para La Escalera, en Zahara de la Sierra. ¡Muchas gracias!'
  ) => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  // Enlaces externos y WhatsApp
  document.querySelectorAll('[data-external]').forEach(link => {
    const key = link.dataset.external;
    if (urls[key]) link.href = urls[key];
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });

  document.querySelectorAll('[data-whatsapp-link]').forEach(link => {
    link.href = makeWhatsAppUrl();
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });

  const promoMessage = '¡Hola! Estoy interesado/a en alojarme en La Escalera, en Zahara de la Sierra. Me gustaría consultar la disponibilidad y el descuento promocional de entre el 10 % y el 15 % por reserva directa. ¿Podríais informarme de las condiciones y el precio de mi estancia?';
  document.querySelectorAll('[data-promo-whatsapp]').forEach(link => {
    link.href = makeWhatsAppUrl(promoMessage);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });

  // Cabecera transparente -> crema al hacer scroll + menú móvil accesible
  const header = document.querySelector('.site-header');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#main-nav');
  const progressBar = document.querySelector('#scroll-progress-bar');

  const setMenuOpen = open => {
    if (!nav || !menuButton || !header) return;
    nav.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.style.overflow = open ? 'hidden' : '';
  };

  menuButton?.addEventListener('click', () => {
    const isOpen = nav?.classList.contains('open');
    setMenuOpen(!isOpen);
  });

  nav?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav?.classList.contains('open')) {
      setMenuOpen(false);
      menuButton?.focus();
    }
  });

  const updateScrollUI = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 40);
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) {
      const pct = scrollable > 0 ? Math.min(100, Math.max(0, (y / scrollable) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    }
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  window.addEventListener('resize', updateScrollUI, { passive: true });
  updateScrollUI();

  // Año dinámico del footer
  const year = document.querySelector('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Animaciones de entrada suaves al desplazarse (respetando prefers-reduced-motion)
  const reveals = [...document.querySelectorAll('.reveal')];
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach(el => revealObserver.observe(el));
  }

  // Explorador interactivo de habitaciones y espacios (#espacios)
  const spaceTabs = [...document.querySelectorAll('.space-tab')];
  const spacePanels = [...document.querySelectorAll('.space-panel')];
  const activateSpace = targetKey => {
    spaceTabs.forEach(tab => {
      const active = tab.dataset.space === targetKey;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    spacePanels.forEach(panel => {
      const active = panel.dataset.spacePanel === targetKey;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });
  };
  spaceTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateSpace(tab.dataset.space));
    tab.addEventListener('keydown', event => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const nextIndex = (index + (event.key === 'ArrowRight' ? 1 : -1) + spaceTabs.length) % spaceTabs.length;
      spaceTabs[nextIndex].focus();
      activateSpace(spaceTabs[nextIndex].dataset.space);
    });
  });

  // Galería filtrable y Lightbox interactivo con contador y soporte táctil
  const tiles = [...document.querySelectorAll('.gallery-tile')];
  const dialog = document.querySelector('#lightbox');
  const lightboxImage = document.querySelector('#lightbox-image');
  const caption = document.querySelector('#lightbox-caption');
  const counter = document.querySelector('#lightbox-counter');
  let current = 0;

  const visibleTiles = () => tiles.filter(tile => !tile.hidden);

  function showImage(index) {
    const available = visibleTiles();
    if (!available.length || !lightboxImage || !caption) return;
    current = (index + available.length) % available.length;
    const tile = available[current];
    lightboxImage.src = tile.dataset.full;
    lightboxImage.alt = tile.querySelector('img')?.alt || '';
    caption.textContent = tile.dataset.caption || '';
    if (counter) {
      counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(available.length).padStart(2, '0')}`;
    }
  }

  tiles.forEach(tile => {
    tile.addEventListener('click', () => {
      const index = visibleTiles().indexOf(tile);
      showImage(index);
      if (dialog && typeof dialog.showModal === 'function') dialog.showModal();
    });
  });

  document.querySelector('.lightbox-close')?.addEventListener('click', () => dialog?.close());
  document.querySelector('.lightbox-prev')?.addEventListener('click', () => showImage(current - 1));
  document.querySelector('.lightbox-next')?.addEventListener('click', () => showImage(current + 1));
  dialog?.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog?.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showImage(current - 1);
    if (event.key === 'ArrowRight') showImage(current + 1);
  });

  let touchStartX = 0;
  dialog?.addEventListener('touchstart', event => {
    touchStartX = event.changedTouches[0]?.clientX || 0;
  }, { passive: true });
  dialog?.addEventListener('touchend', event => {
    const delta = (event.changedTouches[0]?.clientX || 0) - touchStartX;
    if (Math.abs(delta) > 45) showImage(delta < 0 ? current + 1 : current - 1);
  }, { passive: true });

  const galleryFilters = [...document.querySelectorAll('[data-gallery-filter]')];
  const applyGalleryFilter = category => {
    galleryFilters.forEach(filter => {
      const active = filter.dataset.galleryFilter === category;
      filter.classList.toggle('is-active', active);
      filter.setAttribute('aria-pressed', String(active));
    });
    tiles.forEach(tile => {
      tile.hidden = category !== 'all' && tile.dataset.category !== category;
    });
  };
  galleryFilters.forEach(button => {
    button.addEventListener('click', () => applyGalleryFilter(button.dataset.galleryFilter));
  });
  applyGalleryFilter('alojamiento');

  // Evita que una fotografía externa rota deje un hueco vacío
  document.querySelectorAll('.gallery-tile img').forEach(img => {
    img.addEventListener('error', () => {
      if (img.dataset.fallbackTried) return;
      img.dataset.fallbackTried = '1';
      img.src = 'https://commons.wikimedia.org/wiki/Special:FilePath/Zahara%20de%20la%20Sierra%2C%20Spain.jpg';
    });
  });

  // Utilidades de fechas
  const now = new Date();
  const toLocalDateStr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const todayString = toLocalDateStr(now);

  function nextDay(dateString) {
    const d = new Date(`${dateString}T12:00:00`);
    d.setDate(d.getDate() + 1);
    return toLocalDateStr(d);
  }

  function diffNights(startStr, endStr) {
    if (!startStr || !endStr) return 0;
    const startDate = new Date(`${startStr}T12:00:00`);
    const endDate = new Date(`${endStr}T12:00:00`);
    return Math.round((endDate - startDate) / 86400000);
  }

  function formatDateES(value) {
    if (!value) return '';
    const [y, m, d] = value.split('-');
    return `${d}/${m}/${y}`;
  }

  // Elementos compartidos entre Hero Bar, Calendario iCal y Formulario WhatsApp
  const heroForm = document.querySelector('#hero-booking-bar');
  const heroIn = document.querySelector('#hero-checkin');
  const heroOut = document.querySelector('#hero-checkout');
  const heroGuests = document.querySelector('#hero-guests');

  const checkin = document.querySelector('#checkin');
  const checkout = document.querySelector('#checkout');
  const guestSelect = document.querySelector('#guests');
  const form = document.querySelector('#contact-form');
  const formStatus = document.querySelector('#form-status');

  const calendar = document.querySelector('#availability-calendar');
  const calendarNextGrid = document.querySelector('#availability-calendar-next');
  const calIn = document.querySelector('#calendar-checkin');
  const calOut = document.querySelector('#calendar-checkout');
  const calGuests = document.querySelector('#calendar-guests');

  // Inicializar mínimos de fecha
  [heroIn, checkin, calIn].forEach(el => {
    if (el) el.min = todayString;
  });
  [heroOut, checkout, calOut].forEach(el => {
    if (el) el.min = todayString;
  });

  // Selector inteligente de camas en el formulario (#contacto)
  const bedInputs = [...document.querySelectorAll('input[name="beds"]')];
  const bedStatus = document.querySelector('#bed-status');

  function updateBedStatus() {
    if (!guestSelect || !bedInputs.length || !bedStatus) return;
    const guests = Number(guestSelect.value || 1);
    const selected = bedInputs.filter(input => input.checked);
    const capacity = selected.reduce((total, input) => total + Number(input.dataset.capacity || 0), 0);
    const totalCapacity = bedInputs.reduce((total, input) => total + Number(input.dataset.capacity || 0), 0);

    bedInputs.forEach(input => {
      if (input.checked) {
        input.disabled = false;
        return;
      }
      input.disabled = capacity >= guests;
    });

    if (!selected.length) {
      bedStatus.textContent = 'Selecciona al menos una opción de cama.';
      bedStatus.dataset.state = 'invalid';
    } else if (guests > totalCapacity) {
      bedStatus.textContent = `La distribución indicada permite seleccionar hasta ${totalCapacity} plazas. Para ${guests} huéspedes, consulta otra configuración con el alojamiento.`;
      bedStatus.dataset.state = 'invalid';
    } else if (capacity < guests) {
      bedStatus.textContent = `Las camas seleccionadas ofrecen ${capacity} plaza${capacity === 1 ? '' : 's'} para ${guests} huésped${guests === 1 ? '' : 'es'}. Añade otra opción para continuar.`;
      bedStatus.dataset.state = 'invalid';
    } else if (capacity > guests) {
      bedStatus.textContent = `Hay ${capacity} plazas seleccionadas para ${guests} huésped${guests === 1 ? '' : 'es'}. Puedes desmarcar una opción si no necesitas todas esas camas.`;
      bedStatus.dataset.state = 'notice';
    } else {
      bedStatus.textContent = `Configuración seleccionada: ${capacity} plaza${capacity === 1 ? '' : 's'} para ${guests} huésped${guests === 1 ? '' : 'es'}.`;
      bedStatus.dataset.state = 'valid';
    }
  }

  bedInputs.forEach(input => {
    input.addEventListener('change', () => {
      const guests = Number(guestSelect?.value || 1);
      const otherSelected = bedInputs.filter(item => item !== input && item.checked);
      const otherCapacity = otherSelected.reduce((total, item) => total + Number(item.dataset.capacity || 0), 0);
      if (input.checked && otherCapacity >= guests) {
        input.checked = false;
        if (bedStatus) {
          bedStatus.textContent = 'La selección actual ya tiene suficientes plazas. Desmarca una opción antes de elegir otra.';
          bedStatus.dataset.state = 'notice';
        }
      }
      updateBedStatus();
    });
  });

  // Sincronización bidireccional de fechas y huéspedes entre los 3 bloques
  function syncStayValues({ start, end, guests, source }) {
    const cleanStart = start ?? '';
    const cleanEnd = end ?? '';
    const minOut = cleanStart ? nextDay(cleanStart) : todayString;

    if (source !== 'hero' && heroIn && heroOut) {
      heroIn.value = cleanStart;
      heroOut.min = minOut;
      heroOut.value = cleanEnd;
    }
    if (source !== 'calendar' && calIn && calOut) {
      calIn.value = cleanStart;
      calOut.min = minOut;
      calOut.value = cleanEnd;
    }
    if (source !== 'form' && checkin && checkout) {
      checkin.value = cleanStart;
      checkout.min = minOut;
      checkout.value = cleanEnd;
    }
    if (guests) {
      if (source !== 'hero' && heroGuests) heroGuests.value = guests;
      if (source !== 'calendar' && calGuests) calGuests.value = guests;
      if (source !== 'form' && guestSelect) guestSelect.value = guests;
      updateBedStatus();
    }
  }

  if (checkin && checkout) {
    checkin.addEventListener('change', () => {
      const minOut = checkin.value ? nextDay(checkin.value) : todayString;
      checkout.min = minOut;
      if (checkout.value && checkout.value <= checkin.value) checkout.value = '';
      syncStayValues({ start: checkin.value, end: checkout.value, source: 'form' });
      calendarSyncHook?.();
    });
    checkout.addEventListener('change', () => {
      syncStayValues({ start: checkin.value, end: checkout.value, source: 'form' });
      calendarSyncHook?.();
    });
  }

  guestSelect?.addEventListener('change', () => {
    syncStayValues({
      start: checkin?.value || calIn?.value || '',
      end: checkout?.value || calOut?.value || '',
      guests: guestSelect.value,
      source: 'form'
    });
    calendarSyncHook?.();
  });

  if (heroIn && heroOut) {
    heroIn.addEventListener('change', () => {
      const minOut = heroIn.value ? nextDay(heroIn.value) : todayString;
      heroOut.min = minOut;
      if (heroOut.value && heroOut.value <= heroIn.value) heroOut.value = '';
    });
  }

  // Envío del formulario personalizado hacia WhatsApp
  form?.addEventListener('submit', event => {
    event.preventDefault();
    if (formStatus) formStatus.textContent = '';

    if (!checkin?.value || !checkout?.value) {
      if (formStatus) formStatus.textContent = 'Selecciona las fechas de entrada y salida.';
      (!checkin?.value ? checkin : checkout)?.focus();
      return;
    }
    if (checkin.value < todayString) {
      if (formStatus) formStatus.textContent = 'La fecha de entrada no puede estar en el pasado.';
      checkin.focus();
      return;
    }
    if (checkout.value <= checkin.value) {
      if (formStatus) formStatus.textContent = 'La salida debe ser posterior a la entrada.';
      checkout.focus();
      return;
    }

    const selectedBeds = bedInputs.filter(input => input.checked);
    const bedCapacity = selectedBeds.reduce((total, input) => total + Number(input.dataset.capacity || 0), 0);
    const guestCount = Number(guestSelect?.value || 1);
    if (!selectedBeds.length || bedCapacity < guestCount) {
      if (formStatus) {
        formStatus.textContent = 'Selecciona una combinación de camas suficiente para el número de huéspedes. La configuración actual no cubre todas las plazas.';
      }
      bedStatus?.focus?.();
      return;
    }
    if (!whatsappNumber || whatsappNumber.length < 10) {
      if (formStatus) formStatus.textContent = 'El teléfono de WhatsApp no está configurado correctamente. Revisa js/config.js.';
      return;
    }

    const data = new FormData(form);
    const nights = diffNights(data.get('checkin'), data.get('checkout'));
    const lines = [
      '¡Hola! Estoy interesado/a en reservar La Escalera, en Zahara de la Sierra.',
      '',
      `Fecha de entrada: ${formatDateES(data.get('checkin'))}`,
      `Fecha de salida: ${formatDateES(data.get('checkout'))} (${nights} ${nights === 1 ? 'noche' : 'noches'})`,
      `Número de huéspedes: ${data.get('guests')}`,
      `Camas solicitadas: ${data.getAll('beds').length ? data.getAll('beds').join(', ') : 'por confirmar'}`,
      data.get('name')?.trim() ? `Nombre: ${data.get('name').trim()}` : '',
      data.get('message')?.trim() ? `Mensaje adicional: ${data.get('message').trim()}` : '',
      '',
      'Me gustaría consultar la disponibilidad, el precio de la estancia y las condiciones del descuento promocional de entre un 10 % y un 15 % por reserva directa.',
      'Entiendo que el descuento está sujeto a confirmación y que este mensaje no confirma una reserva.',
      '',
      '¡Muchas gracias!'
    ].filter(Boolean).join('\n');

    window.open(makeWhatsAppUrl(lines), '_blank', 'noopener,noreferrer');
    if (formStatus) {
      formStatus.textContent = 'Se ha preparado el mensaje en WhatsApp. Revísalo y envíalo desde la aplicación; el alojamiento debe confirmar disponibilidad, precio y condiciones.';
    }
  });

  updateBedStatus();

  // Calendario de disponibilidad iCal conectado a /api/availability
  let calendarSyncHook = null;

  if (calendar && calIn && calOut && calGuests) {
    const monthLabel = document.querySelector('#calendar-month');
    const monthPrimaryLabel = document.querySelector('#calendar-month-primary');
    const monthSecondaryLabel = document.querySelector('#calendar-month-secondary');
    const calendarStatus = document.querySelector('#calendar-status');
    const validation = document.querySelector('#calendar-validation');
    const staySummary = document.querySelector('#calendar-stay-summary');
    const nightsLabel = document.querySelector('#calendar-nights-label');
    const whatsappLink = document.querySelector('#calendar-whatsapp');
    const prev = document.querySelector('#calendar-prev');
    const next = document.querySelector('#calendar-next');

    let monthCursor = new Date(now.getFullYear(), now.getMonth(), 1);
    let hoverDate = '';
    let availability = { status: 'pending', busy: [], message: '' };

    const isBusy = value => availability.busy.some(range => value >= range.start && value < range.end);
    const intervalIsBusy = (start, end) => availability.busy.some(range => start < range.end && end > range.start);

    function selectionState() {
      const start = calIn.value;
      const end = calOut.value;
      if (!start || !end) return 'incomplete';
      if (end <= start) return 'invalid';
      if (intervalIsBusy(start, end)) return 'busy';
      return availability.status === 'synced' ? 'clear' : 'unknown';
    }

    function formatMonthTitle(dateObj) {
      const raw = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(dateObj);
      return raw.charAt(0).toLocaleUpperCase('es-ES') + raw.slice(1);
    }

    function renderSingleMonth(container, dateObj) {
      if (!container) return;
      container.replaceChildren();
      const firstDay = new Date(dateObj.getFullYear(), dateObj.getMonth(), 1);
      const offset = (firstDay.getDay() + 6) % 7;
      const daysInMonth = new Date(dateObj.getFullYear(), dateObj.getMonth() + 1, 0).getDate();
      const monthName = formatMonthTitle(dateObj);

      for (let blank = 0; blank < offset; blank++) {
        const spacer = document.createElement('span');
        spacer.className = 'calendar-empty';
        spacer.setAttribute('aria-hidden', 'true');
        container.append(spacer);
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), day);
        const value = toLocalDateStr(d);
        const busy = isBusy(value);
        const selected = value === calIn.value || value === calOut.value;
        const within = calIn.value && calOut.value && value > calIn.value && value < calOut.value;
        const hoverWithin = calIn.value && !calOut.value && hoverDate > calIn.value && value > calIn.value && value <= hoverDate;
        const past = value < todayString;

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'calendar-day';
        button.dataset.date = value;

        if (availability.status === 'synced') {
          button.classList.add(busy ? 'day-busy' : 'day-free');
        } else {
          button.classList.add(busy ? 'day-busy' : 'day-unknown');
        }
        if (selected) button.classList.add('day-selected');
        if (within) button.classList.add('day-in-range');
        if (hoverWithin) button.classList.add('day-hover-range');
        if (past) button.classList.add('day-past');

        button.textContent = String(day);
        button.disabled = past;

        const stateText = busy
          ? 'ocupado'
          : availability.status === 'synced'
            ? 'sin evento ocupado importado'
            : 'disponibilidad sin verificar';
        button.setAttribute('aria-label', `${day} de ${monthName}, ${stateText}${selected ? ', seleccionado' : ''}`);
        button.setAttribute('aria-pressed', String(Boolean(selected)));

        button.addEventListener('click', () => chooseDate(value));
        button.addEventListener('mouseenter', () => {
          if (calIn.value && !calOut.value && value > calIn.value) {
            hoverDate = value;
            updateHoverClasses();
          }
        });
        container.append(button);
      }
    }

    function updateHoverClasses() {
      document.querySelectorAll('.calendar-day[data-date]').forEach(btn => {
        const val = btn.dataset.date;
        const hoverWithin = Boolean(calIn.value && !calOut.value && hoverDate > calIn.value && val > calIn.value && val <= hoverDate);
        btn.classList.toggle('day-hover-range', hoverWithin);
      });
    }

    function renderCalendar() {
      const nextMonth = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1);
      const primaryTitle = formatMonthTitle(monthCursor);
      const secondaryTitle = formatMonthTitle(nextMonth);

      if (monthLabel) monthLabel.textContent = primaryTitle;
      if (monthPrimaryLabel) monthPrimaryLabel.textContent = primaryTitle;
      if (monthSecondaryLabel) monthSecondaryLabel.textContent = secondaryTitle;

      renderSingleMonth(calendar, monthCursor);
      renderSingleMonth(calendarNextGrid, nextMonth);
    }

    function updateSelectionMessage() {
      const start = calIn.value;
      const end = calOut.value;
      const state = selectionState();
      const valid = state === 'clear' || state === 'unknown';

      whatsappLink?.setAttribute('aria-disabled', String(!valid));
      whatsappLink?.classList.toggle('is-disabled', !valid);

      if (staySummary && nightsLabel) {
        const nights = valid ? diffNights(start, end) : 0;
        if (nights > 0) {
          nightsLabel.textContent = `${nights} ${nights === 1 ? 'noche' : 'noches'} · ${formatDateES(start)} – ${formatDateES(end)}`;
          staySummary.hidden = false;
        } else {
          staySummary.hidden = true;
        }
      }

      if (validation) {
        if (state === 'incomplete') {
          validation.textContent = 'Selecciona una fecha de entrada y otra de salida.';
        } else if (state === 'invalid') {
          validation.textContent = 'La salida debe ser posterior a la entrada.';
        } else if (state === 'busy') {
          validation.textContent = 'Ese intervalo coincide con fechas ocupadas en los calendarios importados. Elige otras fechas.';
        } else if (state === 'unknown') {
          validation.textContent = 'Fechas seleccionadas, pero la disponibilidad aún no está verificada. Puedes consultarla por WhatsApp.';
        } else {
          validation.textContent = 'No se detectan eventos ocupados en ese intervalo en los calendarios sincronizados. La confirmación final depende del alojamiento.';
        }
      }

      renderCalendar();

      if (valid && whatsappLink) {
        const nights = diffNights(start, end);
        const message = [
          '¡Hola! Quiero consultar una estancia en La Escalera.',
          '',
          `Entrada: ${formatDateES(start)}`,
          `Salida: ${formatDateES(end)} (${nights} ${nights === 1 ? 'noche' : 'noches'})`,
          `Huéspedes: ${calGuests.value}`,
          '',
          'Me gustaría confirmar la disponibilidad y conocer el precio final con el descuento promocional por reserva directa.',
          ...(state === 'unknown' ? ['La disponibilidad del calendario web no está sincronizada/verificada.'] : []),
          '¡Gracias!'
        ].join('\n');
        whatsappLink.href = makeWhatsAppUrl(message);
      } else if (whatsappLink) {
        whatsappLink.href = makeWhatsAppUrl();
      }
    }

    function chooseDate(value) {
      if (value < todayString) return;
      if (!calIn.value || calOut.value || value <= calIn.value) {
        if (isBusy(value)) {
          if (validation) {
            validation.textContent = 'Esta fecha de entrada figura como ocupada en los calendarios importados. Elige otra fecha.';
          }
          return;
        }
        calIn.value = value;
        calOut.value = '';
        calOut.min = nextDay(value);
        hoverDate = '';
      } else {
        calOut.value = value;
        hoverDate = '';
      }
      syncStayValues({ start: calIn.value, end: calOut.value, guests: calGuests.value, source: 'calendar' });
      updateSelectionMessage();
    }

    calIn.addEventListener('change', () => {
      if (calIn.value < todayString || (calOut.value && calOut.value <= calIn.value) || (calIn.value && isBusy(calIn.value))) {
        if (validation) validation.textContent = 'La entrada debe ser futura y no coincidir con una fecha ocupada.';
        calIn.value = '';
        calOut.value = '';
      }
      calOut.min = calIn.value ? nextDay(calIn.value) : todayString;
      if (calIn.value) {
        const d = new Date(`${calIn.value}T12:00:00`);
        monthCursor = new Date(d.getFullYear(), d.getMonth(), 1);
      }
      syncStayValues({ start: calIn.value, end: calOut.value, source: 'calendar' });
      updateSelectionMessage();
    });

    calOut.addEventListener('change', () => {
      syncStayValues({ start: calIn.value, end: calOut.value, source: 'calendar' });
      updateSelectionMessage();
    });

    calGuests.addEventListener('change', () => {
      syncStayValues({ start: calIn.value, end: calOut.value, guests: calGuests.value, source: 'calendar' });
      updateSelectionMessage();
    });

    prev?.addEventListener('click', () => {
      monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1);
      renderCalendar();
    });

    next?.addEventListener('click', () => {
      monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1);
      renderCalendar();
    });

    whatsappLink?.addEventListener('click', event => {
      const state = selectionState();
      if (state !== 'clear' && state !== 'unknown') {
        event.preventDefault();
        updateSelectionMessage();
        validation?.focus?.();
      }
    });

    heroForm?.addEventListener('submit', event => {
      event.preventDefault();
      const start = heroIn?.value || '';
      const end = heroOut?.value || '';
      const guests = heroGuests?.value || '2';

      if (start && start >= todayString && !isBusy(start)) {
        calIn.value = start;
        calOut.min = nextDay(start);
        calOut.value = end && end > start ? end : '';
        const d = new Date(`${start}T12:00:00`);
        monthCursor = new Date(d.getFullYear(), d.getMonth(), 1);
      }
      calGuests.value = guests;
      syncStayValues({ start: calIn.value, end: calOut.value, guests, source: 'calendar' });
      updateSelectionMessage();
      document.querySelector('#disponibilidad')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });

    calendarSyncHook = () => {
      if (calIn.value) {
        const d = new Date(`${calIn.value}T12:00:00`);
        monthCursor = new Date(d.getFullYear(), d.getMonth(), 1);
      }
      updateSelectionMessage();
    };

    renderCalendar();
    updateSelectionMessage();

    // Usar el backend local si se sirve en localhost/127.0.0.1, o Render en producción (GitHub Pages)
    const isLocalHost = ['127.0.0.1', 'localhost'].includes(window.location.hostname);
    const apiBase = isLocalHost ? window.location.origin : (window.SITE_CONFIG?.apiBase || window.location.origin);

    fetch(new URL('/api/availability', apiBase), {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    })
      .then(response => {
        if (!response.ok) throw new Error('API no disponible');
        return response.json();
      })
      .then(data => {
        if (!data || !['synced', 'degraded', 'pending'].includes(data.status) || !Array.isArray(data.busy)) {
          throw new Error('Respuesta no válida');
        }
        availability = data;
        if (calendarStatus) {
          calendarStatus.dataset.state = data.status;
          calendarStatus.textContent =
            data.status === 'synced'
              ? 'Calendario actualizado. La reserva se confirma con el alojamiento.'
              : data.status === 'degraded'
                ? 'No podemos confirmar todas las fechas en este momento. Consúltanos y lo revisamos contigo.'
                : 'Disponibilidad pendiente de sincronización. Consulta las fechas por WhatsApp.';
          calendarStatus.hidden = false;
        }
        updateSelectionMessage();
      })
      .catch(() => {
        availability = { status: 'pending', busy: [], message: '' };
        if (calendarStatus) {
          calendarStatus.textContent = 'No podemos verificar ahora todas las fechas. Consúltanos y te ayudaremos a confirmarlas.';
          calendarStatus.dataset.state = 'pending';
          calendarStatus.hidden = false;
        }
        updateSelectionMessage();
      });
  }
})();

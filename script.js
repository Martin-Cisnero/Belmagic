document.addEventListener('DOMContentLoaded', () => {
  const sections = document.querySelectorAll('.view-section');
  const desktopButtons = document.querySelectorAll('.nav-btn[data-target]');
  const mobileButtons = document.querySelectorAll('.mobile-nav-item[data-target]');
  const logoLink = document.querySelector('.brand-logo');
  const quickCards = document.querySelectorAll('[data-go]');
  const scheduleDialog = document.querySelector('.schedule-dialog');
  const scheduleOpenButtons = document.querySelectorAll('.schedule-open');
  const scheduleCloseButton = document.querySelector('.schedule-close');
//--------------------------------------------------------------------
// Conexión a Supabase
  const SUPABASE_URL = 'https://rntfyirbunyurhxuhrsr.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_fZqMNjmf90nrxJIui6ptDw_aEMN8MAv';
  const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  const worksGrid = document.getElementById('works-grid');
  const filterButtons = document.querySelectorAll('.filter-chip');
  let allWorks = [];

  const categoryLabels = {
    alisados: 'Alisados definitivos y progresivos',
    colorimetria: 'Colorimetría, balayage y reflejos',
    hidratacion: 'Botox capilar, keratina e hidratación',
    cortes: 'Cortes y asesoramiento de imagen'
  };

  function renderWorks(filter = 'all') {
    if (!worksGrid) return;

    const filtered = filter === 'all'
      ? allWorks
      : allWorks.filter(item => item.categoria === filter);

    if (filtered.length === 0) {
      worksGrid.innerHTML = '<p class="works-status">Aún no hay fotos cargadas en esta categoría.</p>';
      return;
    }

    worksGrid.innerHTML = '';
    filtered.forEach(item => {
      const figure = document.createElement('figure');
      figure.className = 'work-card';

      const img = document.createElement('img');
      img.src = item.imagen_url;
      img.alt = item.titulo || categoryLabels[item.categoria] || 'Trabajo realizado en Belmagic';
      img.loading = 'lazy';

      figure.appendChild(img);

      const captionText = item.titulo || categoryLabels[item.categoria];
      if (captionText) {
        const figcaption = document.createElement('figcaption');
        figcaption.textContent = captionText;
        figure.appendChild(figcaption);
      }

      worksGrid.appendChild(figure);
    });
  }

  async function loadWorksFromSupabase() {
    if (!worksGrid) return;

    const { data, error } = await supabaseClient
      .from('trabajos')
      .select('id, titulo, categoria, imagen_url, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error al cargar trabajos desde Supabase:', error);
      worksGrid.innerHTML = '<p class="works-status">No se pudieron cargar los trabajos en este momento.</p>';
      return;
    }

    allWorks = data || [];
    renderWorks('all');
  }

  filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    renderWorks(btn.dataset.filter);
  });
});

loadWorksFromSupabase(); // dentro: renderWorks('all');

  const filterToggleBtn = document.getElementById("filter-toggle-btn");
const filterPanel = document.getElementById("filter-panel");

if (filterToggleBtn && filterPanel) {
  filterToggleBtn.addEventListener("click", () => {
    const isOpen = filterToggleBtn.getAttribute("aria-expanded") === "true";
    const nextState = !isOpen;

    filterToggleBtn.setAttribute("aria-expanded", String(nextState));

    if (nextState) {
      filterPanel.hidden = false;
      requestAnimationFrame(() => {
        filterPanel.classList.add("is-open");
      });
    } else {
      filterPanel.classList.remove("is-open");
      filterPanel.addEventListener(
        "transitionend",
        () => {
          if (!filterPanel.classList.contains("is-open")) {
            filterPanel.hidden = true;
          }
        },
        { once: true }
      );
    }
  });
}

const VIDEO_EXTENSIONS = new Set(['mp4', 'mov', 'webm', 'avi', 'mkv', 'm4v', '3gp', '3gpp', 'ogv', 'ogg']);

  function isVideoUrl(url) {
    const clean = String(url || '').split('?')[0].toLowerCase();
    const ext = clean.includes('.') ? clean.split('.').pop() : '';
    return VIDEO_EXTENSIONS.has(ext);
  }

  function renderWorks(filter = 'all') {
    if (!worksGrid) return;

    const filtered = filter === 'all'
      ? allWorks
      : allWorks.filter(item => item.categoria === filter);

    if (filtered.length === 0) {
      worksGrid.innerHTML = '<p class="works-status">Aún no hay trabajos cargados en esta categoría.</p>';
      return;
    }

    worksGrid.innerHTML = '';
    filtered.forEach(item => {
      const figure = document.createElement('figure');
      figure.className = 'work-card';

      if (isVideoUrl(item.imagen_url)) {
        const video = document.createElement('video');
        video.src = item.imagen_url;
        video.controls = true;
        video.playsInline = true;
        video.preload = 'metadata';
        figure.appendChild(video);
      } else {
        const img = document.createElement('img');
        img.src = item.imagen_url;
        img.alt = item.titulo || categoryLabels[item.categoria] || 'Trabajo realizado en Belmagic';
        img.loading = 'lazy';
        figure.appendChild(img);
      }

      const captionText = item.titulo || categoryLabels[item.categoria];
      if (captionText) {
        const figcaption = document.createElement('figcaption');
        figcaption.textContent = captionText;
        figure.appendChild(figcaption);
      }

      worksGrid.appendChild(figure);
    });
  }

  //------------------------------------------------------------------
  function switchView(targetId) {
    // Mostrar la sección elegida y ocultar las demás
    sections.forEach(sec => {
      sec.classList.toggle('active', sec.id === targetId);
    });

    // Actualizar estado activo en botones de PC
    desktopButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.target === targetId);
    });

    // Actualizar estado activo en botones fijos de móvil
    mobileButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.target === targetId);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Clicks en menú de escritorio
  desktopButtons.forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.target));
  });

  // Clicks en menú inferior móvil
  mobileButtons.forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.target));
  });

  // Click en el logo vuelve a Inicio
  logoLink.addEventListener('click', (e) => {
    e.preventDefault();
    switchView('inicio');
  });

  // Click en las tarjetas de Inicio ("Lo que realizo" o "Ubicación") lleva a su pestaña
  quickCards.forEach(card => {
    card.addEventListener('click', () => switchView(card.dataset.go));
  });

  scheduleOpenButtons.forEach(button => {
    button.addEventListener('click', () => scheduleDialog.showModal());
  });

  scheduleCloseButton.addEventListener('click', () => scheduleDialog.close());

  scheduleDialog.addEventListener('click', event => {
    if (event.target === scheduleDialog) {
      scheduleDialog.close();
    }
  });
});
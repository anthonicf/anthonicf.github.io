(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================================================
     1. PROJECT TECHNICAL DETAILS DATA (Recruiter-Focused)
     ========================================================================== */
  const PROJECTS_DATA = {
    agrotrack: {
      category: 'Sector Agroindustrial · Web + SQL Server',
      title: 'AgroTrack Ica — Trazabilidad de Cosecha y Empaque',
      summary:
        'Aplicación web empresarial diseñada para registrar y auditar lotes agrícolas desde la cosecha en fundo hasta el empaque y despacho de exportación.',
      challenge:
        'Digitalizar el registro manual de guías de campo y packing eliminando inconsistencias en pesos, calibres y códigos de lote.',
      impact:
        'Trazabilidad en tiempo real por lote, validación automática en formularios HTML5/JS y consultas consolidadas en menos de 120 ms.',
      sql: `-- Procedimiento almacenado optimizado para trazabilidad de lotes
CREATE PROCEDURE dbo.sp_ObtenerTrazabilidadLote
    @CodigoLote VARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT l.CodigoLote, f.NombreFundo, c.Variedad,
           e.FechaEmpaque, e.PesoNetoKg, e.EstadoCalidad
    FROM dbo.LotesCosecha l WITH (NOLOCK)
    INNER JOIN dbo.Fundos f ON l.FundoId = f.FundoId
    INNER JOIN dbo.Cultivos c ON l.CultivoId = c.CultivoId
    LEFT JOIN dbo.EmpaquePacking e ON l.LoteId = e.LoteId
    WHERE l.CodigoLote = @CodigoLote;
END;`,
      tags: ['Visual Studio', 'SQL Server', 'T-SQL', 'HTML5', 'Bootstrap 5', 'JavaScript']
    },
    sqlmonitor: {
      category: 'SQL Server & Arquitectura de Datos',
      title: 'SQLMonitor & Reportes Gerenciales BI',
      summary:
        'Módulo web de visualización de KPIs operativos respaldado por vistas indexadas, índices no agrupados y procedimientos almacenados en SQL Server.',
      challenge:
        'Consultas de reportes mensuales demoraban varios segundos debido a escaneos completos de tablas históricas sin indexación adecuada.',
      impact:
        'Reducción del 60% en el tiempo de respuesta mediante índices compuestos, particionamiento lógico y carga asíncrona con Fetch API.',
      sql: `-- Índice compuesto para acelerar reportes por campaña y fundo
CREATE NONCLUSTERED INDEX IX_Produccion_Campana_Fundo
ON dbo.RegistroProduccion (CampanaId, FechaRegistro DESC)
INCLUDE (FundoId, ToneladasCosechadas, MermaKg);`,
      tags: ['SQL Server', 'Optimización de Consultas', 'Arquitectura de Datos', 'HTML5', 'CSS3']
    },
    inventario: {
      category: 'Almacén & Kardex Agrícola',
      title: 'Sistema Web de Control de Inventarios e Insumos',
      summary:
        'Plataforma web responsiva para la gestión de almacenes de fertilizantes, envases y suministros con control automático de kardex y alertas de stock mínimo.',
      challenge:
        'Evitar quiebres de stock en campaña agrícola y mantener trazabilidad exacta de ingresos y salidas por centro de costo.',
      impact:
        'Actualización transaccional segura con control de concurrencia en SQL Server y dashboard responsive construido con Bootstrap 5.',
      sql: `-- Control transaccional de salida de insumos (Kardex)
BEGIN TRANSACTION;
    UPDATE dbo.StockAlmacen
    SET CantidadActual = CantidadActual - @Cantidad
    WHERE InsumoId = @InsumoId AND CantidadActual >= @Cantidad;

    IF @@ROWCOUNT = 0
        ROLLBACK TRANSACTION;
    ELSE
    BEGIN
        INSERT INTO dbo.KardexMovimientos (InsumoId, Tipo, Cantidad, Fecha)
        VALUES (@InsumoId, 'SALIDA', @Cantidad, SYSDATETIME());
        COMMIT TRANSACTION;
    END`,
      tags: ['Bootstrap 5', 'JavaScript', 'CSS3', 'SQL Server', 'Transacciones ACID']
    },
    turnos: {
      category: 'Operaciones & Recursos Humanos',
      title: 'Portal de Gestión de Personal y Turnos de Campo',
      summary:
        'Sistema web para la programación de cuadrillas, registro diario de asistencia por turno y cálculo preliminar de horas trabajadas para planilla.',
      challenge:
        'Centralizar el control de asistencia de múltiples cuadrillas con una interfaz intuitiva utilizable desde tablets y escritorio.',
      impact:
        'Interfaz responsiva de rápida captura en Bootstrap 5 e integración directa con SQL Server para consolidación diaria sin reprocesos.',
      sql: `-- Vista consolidada de horas por cuadrilla y turno
CREATE VIEW dbo.vw_ResumenAsistenciaDiaria AS
SELECT a.Fecha, c.NombreCuadrilla, t.DescripcionTurno,
       COUNT(a.TrabajadorId) AS TotalAsistentes,
       SUM(DATEDIFF(MINUTE, a.HoraIngreso, a.HoraSalida) / 60.0) AS HorasTotales
FROM dbo.Asistencias a
INNER JOIN dbo.Cuadrillas c ON a.CuadrillaId = c.CuadrillaId
INNER JOIN dbo.Turnos t ON a.TurnoId = t.TurnoId
GROUP BY a.Fecha, c.NombreCuadrilla, t.DescripcionTurno;`,
      tags: ['Visual Studio', 'HTML5', 'Bootstrap 5', 'SQL Server', 'Vistas SQL']
    },
    logistica: {
      category: 'Arquitectura de Datos & Logística',
      title: 'Arquitectura de Datos para Despachos y Logística',
      summary:
        'Diseño de base de datos relacional normalizada (3FN) y módulo web de seguimiento para guías de remisión, contenedores y cadena de frío.',
      challenge:
        'Garantizar integridad referencial estricta y auditoría automática ante cambios de estado en despachos de exportación.',
      impact:
        'Esquema relacional limpio con triggers de auditoría y consultas filtrables en tiempo real desde la interfaz web.',
      sql: `-- Trigger de auditoría automática en cambios de estado de despacho
CREATE TRIGGER dbo.trg_AuditoriaEstadoDespacho
ON dbo.Despachos
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF UPDATE(EstadoDespacho)
    INSERT INTO dbo.HistorialDespachos (DespachoId, EstadoAnterior, EstadoNuevo, FechaCambio)
    SELECT d.DespachoId, d.EstadoDespacho, i.EstadoDespacho, SYSDATETIME()
    FROM deleted d
    INNER JOIN inserted i ON d.DespachoId = i.DespachoId;
END;`,
      tags: ['Arquitectura de Datos', 'Modelado ER', 'SQL Server', 'JavaScript', 'CSS3']
    },
    helpdesk: {
      category: 'Gestión Interna TI',
      title: 'Mesa de Ayuda TI & Gestión de Incidencias',
      summary:
        'Aplicación web interna desarrollada en Visual Studio para canalizar solicitudes de soporte técnico, prioridades SLA y base de conocimiento.',
      challenge:
        'Ordenar las solicitudes de soporte de distintas áreas operativas y medir tiempos de atención con métricas claras.',
      impact:
        'Flujo estructurado de tickets con filtros dinámicos en JavaScript, alertas visuales de SLA y persistencia confiable en SQL Server.',
      sql: `-- Consulta de cumplimiento de SLA por técnico asignado
SELECT u.NombreCompleto AS Tecnico,
       COUNT(t.TicketId) AS TicketsResueltos,
       AVG(DATEDIFF(MINUTE, t.FechaCreacion, t.FechaCierre)) AS PromedioMinutos
FROM dbo.TicketsTI t
INNER JOIN dbo.Usuarios u ON t.TecnicoId = u.UsuarioId
WHERE t.Estado = 'CERRADO'
GROUP BY u.NombreCompleto
ORDER BY PromedioMinutos ASC;`,
      tags: ['HTML5', 'CSS3', 'Bootstrap 5', 'Visual Studio', 'SQL Server']
    }
  };

  /* ==========================================================================
     1.5 DARK / LIGHT THEME TOGGLE (PERSISTED IN LOCALSTORAGE)
     ========================================================================== */
  const themeToggleBtns = document.querySelectorAll('[data-theme-toggle]');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const isDark = theme === 'dark';
    themeToggleBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      btn.setAttribute('title', isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    });
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {
      /* storage unavailable */
    }
  }

  const initialTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  applyTheme(initialTheme);

  themeToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  });

  /* ==========================================================================
     2. SMOOTH SECTION SCROLLING, WHEEL SNAP & RIGHT-SIDE DOT NAVIGATION
     ========================================================================== */
  const navbar = document.getElementById('mainNav');
  const navCollapse = document.getElementById('navbarContent');
  const SECTION_IDS = ['inicio', 'sobre-mi', 'habilidades', 'proyectos', 'contacto'];
  const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean);
  const dotLinks = document.querySelectorAll('.section-dot');
  const navLinks = document.querySelectorAll('#navbarContent .nav-link');

  let currentSectionIndex = 0;
  let isSnapping = false;
  let wheelLockTimer = null;

  function setActiveIndicators(index) {
    currentSectionIndex = index;
    const activeId = SECTION_IDS[index];

    dotLinks.forEach((dot) => {
      const isMatch = dot.dataset.section === activeId;
      dot.classList.toggle('active', isMatch);
      if (isMatch) {
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.removeAttribute('aria-current');
      }
    });

    navLinks.forEach((link) => {
      const hrefId = (link.getAttribute('href') || '').replace('#', '');
      link.classList.toggle('active', hrefId === activeId);
    });
  }

  function scrollToSection(index) {
    if (index < 0 || index >= sections.length) return;
    const targetSection = sections[index];
    const targetY = index === 0 ? 0 : targetSection.offsetTop;

    setActiveIndicators(index);
    isSnapping = true;

    if (!prefersReducedMotion && typeof gsap !== 'undefined' && typeof ScrollToPlugin !== 'undefined') {
      gsap.killTweensOf(window);
      gsap.to(window, {
        duration: 0.45,
        scrollTo: { y: targetY, autoKill: false },
        ease: 'power3.out',
        onComplete: () => {
          isSnapping = false;
        }
      });
    } else {
      window.scrollTo({ top: targetY, behavior: 'auto' });
      isSnapping = false;
    }
  }

  // Smooth scroll for dots, navbar links, and internal anchor buttons
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href').slice(1);
      const targetIndex = SECTION_IDS.indexOf(targetId);
      if (targetIndex === -1) return;

      e.preventDefault();
      scrollToSection(targetIndex);

      if (navCollapse && navCollapse.classList.contains('show')) {
        const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navCollapse);
        bsCollapse.hide();
      }
    });
  });

  // Sync active section while scrolling naturally
  function detectCurrentSection() {
    const scrollCenter = window.scrollY + window.innerHeight * 0.42;
    let foundIndex = 0;
    sections.forEach((sec, idx) => {
      if (scrollCenter >= sec.offsetTop - 40) {
        foundIndex = idx;
      }
    });
    if (foundIndex !== currentSectionIndex) {
      setActiveIndicators(foundIndex);
    }
  }

  let isTopZoneHovered = false;
  let lastScrollY = window.scrollY;

  function updateNavbarVisibility() {
    if (!navbar) return;
    const isScrolled = window.scrollY > 40;
    const isMenuOpen = navCollapse && navCollapse.classList.contains('show');
    const isMobile = window.innerWidth < 992;

    navbar.classList.toggle('navbar-elevated', isScrolled);

    if (isMobile) {
      // On mobile/touch: hide only when scrolling down, show immediately when scrolling up
      const scrollingDown = window.scrollY > lastScrollY + 4;
      if (isScrolled && scrollingDown && !isMenuOpen) {
        navbar.classList.add('navbar-hidden');
      } else if (!scrollingDown || !isScrolled || isMenuOpen) {
        navbar.classList.remove('navbar-hidden');
      }
    } else if (isScrolled && !isTopZoneHovered && !isMenuOpen) {
      navbar.classList.add('navbar-hidden');
    } else {
      navbar.classList.remove('navbar-hidden');
    }

    lastScrollY = window.scrollY;
  }

  window.addEventListener('mousemove', (e) => {
    const revealThreshold = 68;
    const hideThreshold = (navbar ? navbar.offsetHeight : 72) + 20;

    if (!isTopZoneHovered && e.clientY <= revealThreshold) {
      isTopZoneHovered = true;
      updateNavbarVisibility();
    } else if (isTopZoneHovered && e.clientY > hideThreshold) {
      isTopZoneHovered = false;
      updateNavbarVisibility();
    }
  }, { passive: true });

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40 && !isTopZoneHovered && navCollapse && navCollapse.classList.contains('show')) {
      bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
    }
    updateNavbarVisibility();
    if (!isSnapping) {
      detectCurrentSection();
    }
  }, { passive: true });

  // Direct section-to-section wheel snap (smart handling for tall sections & open modals)
  let wheelCooldown = false;

  window.addEventListener('wheel', (e) => {
    if (prefersReducedMotion || window.innerWidth < 992) return;
    if (document.querySelector('.modal.show')) return;
    if (Math.abs(e.deltaY) < 18) return;

    const direction = e.deltaY > 0 ? 1 : -1;
    const currentSec = sections[currentSectionIndex];
    if (!currentSec) return;

    // If current section is taller than viewport, let user scroll inside it first before snapping
    const secRect = currentSec.getBoundingClientRect();
    const isTaller = currentSec.offsetHeight > window.innerHeight + 80;
    if (isTaller) {
      if (direction > 0 && secRect.bottom > window.innerHeight + 24) return;
      if (direction < 0 && secRect.top < -24) return;
    }

    const nextIndex = currentSectionIndex + direction;
    if (nextIndex < 0 || nextIndex >= sections.length) return;

    e.preventDefault();
    if (isSnapping || wheelCooldown) return;

    wheelCooldown = true;
    clearTimeout(wheelLockTimer);
    scrollToSection(nextIndex);
    wheelLockTimer = setTimeout(() => {
      wheelCooldown = false;
    }, 520);
  }, { passive: false });

  // Keyboard PageDown / PageUp / ArrowDown / ArrowUp smooth section navigation
  window.addEventListener('keydown', (e) => {
    if (document.querySelector('.modal.show')) return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'PageDown') {
      e.preventDefault();
      if (!isSnapping) scrollToSection(currentSectionIndex + 1);
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      if (!isSnapping) scrollToSection(currentSectionIndex - 1);
    }
  });

  /* ==========================================================================
     3. SKILLS / TOOLS TAB SWITCHER
     ========================================================================== */
  const skillsTabBtns = document.querySelectorAll('[data-skills-tab]');
  const skillsPanelSkills = document.getElementById('skillsPanelSkills');
  const skillsPanelTools = document.getElementById('skillsPanelTools');

  skillsTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.skillsTab;
      skillsTabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      const showSkills = targetTab === 'skills';
      if (skillsPanelSkills && skillsPanelTools) {
        skillsPanelSkills.classList.toggle('d-none', !showSkills);
        skillsPanelTools.classList.toggle('d-none', showSkills);

        const activeGrid = showSkills ? skillsPanelSkills : skillsPanelTools;
        if (!prefersReducedMotion && typeof gsap !== 'undefined') {
          gsap.fromTo(
            activeGrid.querySelectorAll('.skill-tile'),
            { opacity: 0, y: 18, scale: 0.9 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.38,
              stagger: 0.035,
              ease: 'back.out(1.4)',
              overwrite: true,
              clearProps: 'transform'
            }
          );
        }
      }
    });
  });

  /* ==========================================================================
     4. PROJECTS CATEGORY FILTER
     ========================================================================== */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectItems = document.querySelectorAll('.project-item');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const selected = btn.dataset.filter;
      const visibleCards = [];

      projectItems.forEach((item) => {
        const categories = item.dataset.category.split(' ');
        const match = selected === 'all' || categories.includes(selected);
        if (match) {
          item.classList.remove('d-none');
          visibleCards.push(item);
        } else {
          item.classList.add('d-none');
        }
      });

      if (!prefersReducedMotion && typeof gsap !== 'undefined') {
        gsap.fromTo(
          visibleCards,
          { opacity: 0, y: 18, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.42,
            stagger: 0.06,
            ease: 'power2.out',
            overwrite: true,
            clearProps: 'transform',
            onComplete: () => {
              if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
            }
          }
        );
      }
    });
  });

  /* ==========================================================================
     5. PROJECT DETAILS MODAL
     ========================================================================== */
  const modalEl = document.getElementById('projectModal');
  const projectModal = modalEl ? new bootstrap.Modal(modalEl) : null;

  document.querySelectorAll('[data-project-id]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const id = trigger.dataset.projectId;
      const data = PROJECTS_DATA[id];
      if (!data || !projectModal) return;

      document.getElementById('modalCategory').textContent = data.category;
      document.getElementById('projectModalLabel').textContent = data.title;
      document.getElementById('modalSummary').textContent = data.summary;
      document.getElementById('modalChallenge').textContent = data.challenge;
      document.getElementById('modalImpact').textContent = data.impact;
      document.getElementById('modalSqlSnippet').textContent = data.sql;

      const tagsContainer = document.getElementById('modalTechTags');
      tagsContainer.replaceChildren(
        ...data.tags.map((tag) => {
          const span = document.createElement('span');
          span.className = 'tech-pill tech-pill-featured';
          span.textContent = tag;
          return span;
        })
      );

      projectModal.show();
    });
  });

  /* ==========================================================================
     6. CONTACT FORM SUBMISSION (GITHUB PAGES READY VIA FORMSUBMIT AJAX)
     ========================================================================== */
  const CONTACT_EMAIL = 'anthoni27cf@gmail.com';
  const contactForm = document.getElementById('contactForm');
  const contactSubmitBtn = document.getElementById('contactSubmitBtn');
  const formFeedback = document.getElementById('formFeedback');

  if (contactForm && formFeedback) {
    const defaultBtnHtml = contactSubmitBtn ? contactSubmitBtn.innerHTML : 'Enviar Mensaje';

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const honey = document.getElementById('contactHoney');
      if (honey && honey.value) return; // Silently drop bot submissions

      const name = document.getElementById('contactName').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const message = document.getElementById('contactMessage').value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name || !emailRegex.test(email) || message.length < 8) {
        formFeedback.textContent = 'Por favor completa tu nombre, un correo válido y un mensaje breve (mín. 8 caracteres).';
        formFeedback.className = 'form-feedback error mt-3';
        return;
      }

      if (contactSubmitBtn) {
        contactSubmitBtn.disabled = true;
        contactSubmitBtn.innerHTML =
          '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Enviando mensaje...';
      }
      formFeedback.className = 'form-feedback d-none';

      try {
        const response = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            name,
            email,
            message,
            _subject: `Portafolio Web — Mensaje de ${name}`,
            _template: 'table',
            _captcha: 'false'
          })
        });

        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.success === 'false' || result.success === false) {
          throw new Error(result.message || 'No se pudo enviar el formulario.');
        }

        formFeedback.textContent = `¡Gracias, ${name}! Tu mensaje fue enviado directamente a mi correo. Te responderé a la brevedad.`;
        formFeedback.className = 'form-feedback success mt-3';
        contactForm.reset();
      } catch {
        // Fallback to direct mailto so no recruiter message is ever lost
        const subject = encodeURIComponent(`Contacto desde Portafolio Web — ${name}`);
        const body = encodeURIComponent(`Nombre: ${name}\nCorreo: ${email}\n\nMensaje:\n${message}`);
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

        formFeedback.textContent =
          'Abriendo tu cliente de correo para enviar el mensaje directamente a anthoni27cf@gmail.com.';
        formFeedback.className = 'form-feedback success mt-3';
      } finally {
        if (contactSubmitBtn) {
          contactSubmitBtn.disabled = false;
          contactSubmitBtn.innerHTML = defaultBtnHtml;
        }
      }
    });
  }

  /* ==========================================================================
     7. COPY EMAIL HELPER
     ========================================================================== */
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyStatus = document.getElementById('copyStatus');

  if (copyEmailBtn && copyStatus) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        copyStatus.textContent = `Correo copiado: ${CONTACT_EMAIL}`;
      } catch {
        copyStatus.textContent = `Correo de contacto: ${CONTACT_EMAIL}`;
      }
      setTimeout(() => {
        copyStatus.textContent = '';
      }, 4000);
    });
  }

  /* ==========================================================================
     8. GSAP ENTRANCE, SCROLL-REVEAL & 3D TILT ANIMATIONS
     ========================================================================== */
  if (!prefersReducedMotion && typeof gsap !== 'undefined') {
    if (typeof ScrollToPlugin !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
    } else {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Hero Entrance Timeline
    gsap.from('.hero-animate', {
      opacity: 0,
      y: 32,
      duration: 0.75,
      stagger: 0.12,
      ease: 'power3.out',
      clearProps: 'transform'
    });

    // Helper for choreographed per-section scroll reveals
    const REVEAL_TOGGLE = 'play none none reset';

    // 1) SOBRE MÍ — Title, paragraphs & Rabbid mascot
    const aboutTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#sobre-mi',
        start: 'top 78%',
        toggleActions: REVEAL_TOGGLE
      }
    });
    aboutTl
      .from('#sobre-mi .section-title', { opacity: 0, y: 28, duration: 0.5, ease: 'power3.out' })
      .from('#sobre-mi .about-text', { opacity: 0, y: 24, duration: 0.5, stagger: 0.1, ease: 'power2.out' }, '-=0.3')
      .from('#sobre-mi .mascot-stage', {
        opacity: 0,
        x: 44,
        scale: 0.9,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform'
      }, '-=0.5');

    // 2) HABILIDADES — Left Split Column + 4x3 Icon Grid Reveal
    const skillsTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#habilidades',
        start: 'top 78%',
        toggleActions: REVEAL_TOGGLE
      }
    });
    skillsTl
      .from('#habilidades .skills-heading-wrap', { opacity: 0, x: -30, duration: 0.52, ease: 'power3.out' })
      .from('#habilidades .skills-split-desc', { opacity: 0, y: 20, duration: 0.45, ease: 'power2.out' }, '-=0.3')
      .from('#habilidades .skills-toggle-box', { opacity: 0, y: 16, scale: 0.95, duration: 0.4, ease: 'back.out(1.4)' }, '-=0.25')
      .from('#habilidades .skills-icon-grid:not(.d-none) .skill-tile', {
        opacity: 0,
        y: 26,
        scale: 0.88,
        duration: 0.45,
        stagger: 0.045,
        ease: 'back.out(1.35)',
        clearProps: 'transform'
      }, '-=0.45');

    // 3) PROYECTOS — Heading, Filter Pills & Staggered Batch Project Cards
    const projHeaderTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#proyectos',
        start: 'top 80%',
        toggleActions: REVEAL_TOGGLE
      }
    });
    projHeaderTl
      .from('#proyectos .section-title, #proyectos .section-subtitle', {
        opacity: 0,
        y: 26,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power3.out'
      })
      .from('#proyectos .filter-btn', {
        opacity: 0,
        y: 16,
        scale: 0.94,
        duration: 0.38,
        stagger: 0.07,
        ease: 'back.out(1.4)',
        clearProps: 'transform'
      }, '-=0.25');

    gsap.set('#proyectos .project-item', { opacity: 0, y: 42, scale: 0.96 });
    ScrollTrigger.batch('#proyectos .project-item', {
      start: 'top 86%',
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.58,
          stagger: 0.11,
          ease: 'power3.out',
          overwrite: true,
          clearProps: 'transform'
        });
      },
      onLeaveBack: (batch) => {
        gsap.set(batch, { opacity: 0, y: 42, scale: 0.96, overwrite: true });
      }
    });

    // 4) CONTACTO — Heading, Form Card from left & Info/Social Cards from right
    const contactTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#contacto',
        start: 'top 80%',
        toggleActions: REVEAL_TOGGLE
      }
    });
    contactTl
      .from('#contacto .section-title, #contacto .section-subtitle', {
        opacity: 0,
        y: 26,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power3.out'
      })
      .from('#contacto .col-lg-6:first-child .contact-card', {
        opacity: 0,
        x: -38,
        y: 20,
        duration: 0.58,
        ease: 'power3.out',
        clearProps: 'transform'
      }, '-=0.22')
      .from('#contacto .col-lg-6:last-child .contact-card', {
        opacity: 0,
        x: 38,
        y: 20,
        duration: 0.55,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform'
      }, '-=0.45');

    // Subtle 3D Tilt on Mascot Card
    const visualCard = document.getElementById('aboutVisualCard');

    if (visualCard) {
      visualCard.addEventListener('mousemove', (e) => {
        const rect = visualCard.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
        const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
        gsap.to(visualCard, {
          rotateY: x * 7,
          rotateX: -y * 7,
          duration: 0.35,
          ease: 'power1.out',
          transformPerspective: 900
        });
      });

      visualCard.addEventListener('mouseleave', () => {
        gsap.to(visualCard, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.7,
          ease: 'power3.out'
        });
      });
    }
  }
})();

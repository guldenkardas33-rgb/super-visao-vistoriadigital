/* ============================================
   SUPER VISÃO — Script principal
   Autor: Programador Sênior
   Funcionalidades:
   - Menu mobile acessível
   - Header com sombra ao rolar
   - Scroll suave e link ativo por seção
   - Animações de entrada (reveal)
   - Ano do rodapé dinâmico
   - Fechar menu ao clicar fora / ESC
   ============================================ */

(function () {
  'use strict';

  /* ---------- Utilidades ---------- */
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================
     1) MENU MOBILE
     ============================================ */
  const menuToggle = $('#menuToggle');
  const nav = $('#nav');
  const navLinks = $$('.nav-link');

  function openMenu() {
    nav.classList.add('open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Fechar menu');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu');
    document.body.style.overflow = '';
  }

  function toggleMenu() {
    const isOpen = nav.classList.contains('open');
    isOpen ? closeMenu() : openMenu();
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', toggleMenu);

    // Fecha o menu ao clicar em um link
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (nav.classList.contains('open')) closeMenu();
      });
    });

    // Fecha o menu ao clicar fora dele
    document.addEventListener('click', (event) => {
      const clickedInsideNav = nav.contains(event.target);
      const clickedToggle = menuToggle.contains(event.target);
      if (nav.classList.contains('open') && !clickedInsideNav && !clickedToggle) {
        closeMenu();
      }
    });

    // Fecha o menu com ESC
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
        menuToggle.focus();
      }
    });

    // Fecha o menu ao redimensionar para desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth > 820 && nav.classList.contains('open')) {
        closeMenu();
      }
    });
  }

  /* ============================================
     2) HEADER COM SOMBRA AO ROLAR
     ============================================ */
  const header = $('#header');

  function handleHeaderScroll() {
    if (!header) return;
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  /* ============================================
     3) LINK ATIVO CONFORME SEÇÃO VISÍVEL
     ============================================ */
  const sections = $$('section[id]');

  function setActiveLink() {
    if (!sections.length) return;

    const scrollPos = window.scrollY + 120;
    let currentId = '';

    sections.forEach((section) => {
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      if (scrollPos >= top && scrollPos < bottom) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      const isActive = href === `#${currentId}`;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(() => {
          setActiveLink();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  setActiveLink();

  /* ============================================
     4) SCROLL SUAVE COM COMPENSAÇÃO DO HEADER
     ============================================ */
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();

      const headerHeight = header ? header.offsetHeight : 0;
      const targetPosition =
        target.getBoundingClientRect().top + window.scrollY - headerHeight - 16;

      if (prefersReducedMotion) {
        window.scrollTo(0, targetPosition);
      } else {
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });

  /* ============================================
     5) ANIMAÇÕES DE ENTRADA (REVEAL)
     ============================================ */
  const revealSelectors = [
    '.section-header',
    '.sobre-card',
    '.servico-card',
    '.info-item',
    '.endereco-card',
    '.contato-text',
    '.contato-card',
    '.privacidade-bloco',
    '.hero-card',
    '.stat',
  ];

  const revealElements = $$(revealSelectors.join(', '));

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    // Sem animação: apenas exibe tudo
    revealElements.forEach((el) => el.classList.add('reveal', 'visible'));
  } else {
    revealElements.forEach((el, index) => {
      el.classList.add('reveal');
      // Pequeno atraso escalonado para elementos dentro de grids
      el.style.transitionDelay = `${Math.min(index * 40, 320)}ms`;
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -60px 0px',
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  }

  /* ============================================
     6) ANO DINÂMICO NO RODAPÉ
     ============================================ */
  const footerText = $('.footer-bottom p');
  if (footerText) {
    const currentYear = new Date().getFullYear();
    footerText.innerHTML = footerText.innerHTML.replace(/©\s*\d{4}/, `© ${currentYear}`);
  }

  /* ============================================
     7) MENSAGENS PERSONALIZADAS NO WHATSAPP
     (por seção de origem, para melhorar o atendimento)
     ============================================ */
  const whatsappFloat = $('.whatsapp-float');
  const whatsappHeader = $('.header-cta');
  const whatsappContato = $('.contato-botoes .btn-whatsapp');

  function buildWhatsappLink(message) {
    const base = 'https://wa.me/5512982880435';
    return `${base}?text=${encodeURIComponent(message)}`;
  }

  if (whatsappFloat) {
    whatsappFloat.href = buildWhatsappLink(
      'Olá! Vim pelo site da Super Visão e gostaria de mais informações sobre perícias e vistorias.'
    );
  }
  if (whatsappHeader) {
    whatsappHeader.href = buildWhatsappLink(
      'Olá! Estou no site da Super Visão e gostaria de falar com um especialista.'
    );
  }
  if (whatsappContato) {
    whatsappContato.href = buildWhatsappLink(
      'Olá! Gostaria de solicitar uma proposta de perícia/vistoria com a Super Visão.'
    );
  }

  /* ============================================
     8) LOG DE INICIALIZAÇÃO (apenas dev)
     ============================================ */
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    console.log('%cSuper Visão — Site inicializado ✔', 'color:#2563eb;font-weight:bold;');
  }
})();

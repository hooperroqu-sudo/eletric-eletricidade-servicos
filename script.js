/* =========================================================
   ELETRIC ELETRICIDADE — script.js
   Vanilla JS · ES6+ · sem dependências
   ========================================================= */

(function () {
  'use strict';

  /* =========================================================
     CONFIGURAÇÕES GLOBAIS
     ========================================================= */
  const CONFIG = {
    whatsapp: '5527982273015',
    whatsappMsgPadrao: 'Olá! Gostaria de solicitar um orçamento.',
    ano: new Date().getFullYear(),
  };

  /* =========================================================
     HELPERS
     ========================================================= */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* =========================================================
     1. HEADER — sombra ao rolar
     ========================================================= */
  const header = $('#header');
  let lastScroll = 0;

  function handleHeaderScroll() {
    const y = window.scrollY;
    if (!header) return;

    if (y > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    lastScroll = y;
  }

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });

  /* =========================================================
     2. MENU MOBILE
     ========================================================= */
  const menuToggle = $('#menuToggle');
  const nav = $('#nav');

  // Cria overlay dinamicamente (não existe no HTML)
  let navOverlay = $('.nav-overlay');
  if (!navOverlay) {
    navOverlay = document.createElement('div');
    navOverlay.className = 'nav-overlay';
    document.body.appendChild(navOverlay);
  }

  function openMenu() {
    if (!nav) return;
    nav.classList.add('open');
    navOverlay.classList.add('show');
    document.body.style.overflow = 'hidden';
    if (menuToggle) menuToggle.innerHTML = '<i class="fa-solid fa-xmark"></i>';
  }

  function closeMenu() {
    if (!nav) return;
    nav.classList.remove('open');
    navOverlay.classList.remove('show');
    document.body.style.overflow = '';
    if (menuToggle) menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
  }

  function toggleMenu() {
    if (nav.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', toggleMenu);
  }

  navOverlay.addEventListener('click', closeMenu);

  // Fecha o menu ao clicar em qualquer link de navegação
  if (nav) {
    $$('a', nav).forEach((link) => {
      link.addEventListener('click', () => {
        if (nav.classList.contains('open')) closeMenu();
      });
    });
  }

  // Fecha o menu com a tecla ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav && nav.classList.contains('open')) {
      closeMenu();
    }
  });

  // Fecha o menu ao redimensionar para desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && nav && nav.classList.contains('open')) {
      closeMenu();
    }
  });

  /* =========================================================
     3. SCROLL SUAVE (fallback p/ navegadores antigos)
     ========================================================= */
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const headerHeight = header ? header.offsetHeight : 80;
      const targetPos = target.getBoundingClientRect().top + window.scrollY - headerHeight - 10;

      window.scrollTo({
        top: targetPos,
        behavior: 'smooth',
      });

      // Atualiza o hash sem causar salto
      history.pushState(null, '', href);
    });
  });

  /* =========================================================
     4. BOTÃO "VOLTAR AO TOPO"
     ========================================================= */
  const topBtn = $('#topBtn');

  function handleTopBtn() {
    if (!topBtn) return;
    if (window.scrollY > 500) {
      topBtn.classList.add('show');
    } else {
      topBtn.classList.remove('show');
    }
  }

  window.addEventListener('scroll', handleTopBtn, { passive: true });

  if (topBtn) {
    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* =========================================================
     5. SCROLL REVEAL (IntersectionObserver)
     ========================================================= */
  function initScrollReveal() {
    const targets = [
      '.section-head',
      '.servico-card',
      '.diferencial-item',
      '.depoimento-card',
      '.trust-item',
      '.sobre-content',
      '.sobre-visual',
      '.contato-info',
      '.contato-form',
      '.politica-content',
      '.cta-inner',
      '.info-card',
    ];

    const elements = targets.flatMap((sel) => $$(sel));
    if (!elements.length) return;

    // Se não houver suporte, mostra tudo
    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('reveal', 'visible'));
      return;
    }

    elements.forEach((el, i) => {
      el.classList.add('reveal');
      // Stagger suave por índice (limitado pra não demorar muito)
      el.style.transitionDelay = `${Math.min(i * 60, 400)}ms`;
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
        rootMargin: '0px 0px -40px 0px',
      }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* =========================================================
     6. MÁSCARA DE TELEFONE
     ========================================================= */
  function maskPhone(value) {
    const digits = value.replace(/\D/g, '').slice(0, 11);

    if (digits.length <= 2) {
      return digits.length ? `(${digits}` : '';
    }
    if (digits.length <= 6) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    }
    if (digits.length <= 10) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    // 11 dígitos (celular)
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  const telInput = $('#telefone');
  if (telInput) {
    telInput.addEventListener('input', (e) => {
      const cursorPos = e.target.selectionStart;
      const before = e.target.value;
      e.target.value = maskPhone(e.target.value);
      // Se não mudou de tamanho, mantém o cursor
      if (before.length === e.target.value.length) {
        e.target.setSelectionRange(cursorPos, cursorPos);
      }
    });

    // Bloqueia caracteres não numéricos
    telInput.addEventListener('keypress', (e) => {
      const char = String.fromCharCode(e.which);
      if (!/[0-9()\-\s+]/.test(char)) {
        e.preventDefault();
      }
    });
  }

  /* =========================================================
     7. VALIDAÇÃO + ENVIO DO FORMULÁRIO
     ========================================================= */
  const form = $('#contatoForm');

  const validators = {
    nome: (v) => {
      if (!v.trim()) return 'Informe seu nome completo.';
      if (v.trim().length < 3) return 'Nome muito curto.';
      return null;
    },
    telefone: (v) => {
      const digits = v.replace(/\D/g, '');
      if (!digits) return 'Informe seu telefone.';
      if (digits.length < 10) return 'Telefone incompleto.';
      return null;
    },
    email: (v) => {
      if (!v.trim()) return null; // e-mail é opcional
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!re.test(v.trim())) return 'E-mail inválido.';
      return null;
    },
    servico: (v) => {
      if (!v) return 'Selecione um serviço.';
      return null;
    },
    mensagem: (v) => {
      if (!v.trim()) return 'Descreva o que você precisa.';
      if (v.trim().length < 10) return 'Mensagem muito curta.';
      return null;
    },
  };

  function setError(field, message) {
    const group = field.closest('.form-group');
    if (!group) return;

    // Remove erro anterior
    const existing = group.querySelector('.field-error');
    if (existing) existing.remove();

    if (message) {
      group.classList.add('error');
      const err = document.createElement('small');
      err.className = 'field-error';
      err.style.cssText = 'color:#E53935; font-size:0.78rem; margin-top:4px; display:block;';
      err.textContent = message;
      group.appendChild(err);
    } else {
      group.classList.remove('error');
    }
  }

  function validateForm() {
    let isValid = true;
    const data = {};

    Object.keys(validators).forEach((name) => {
      const field = form.elements[name];
      if (!field) return;

      const value = field.value;
      const error = validators[name](value);
      setError(field, error);

      if (error) isValid = false;
      data[name] = value.trim();
    });

    return { isValid, data };
  }

  // Limpa o erro ao corrigir o campo
  if (form) {
    $$('input, select, textarea', form).forEach((field) => {
      const clearError = () => {
        if (field.closest('.form-group')?.classList.contains('error')) {
          setError(field, null);
        }
      };
      field.addEventListener('input', clearError);
      field.addEventListener('change', clearError);
    });
  }

  /* =========================================================
     8. ENVIO VIA WHATSAPP (sem backend)
     ========================================================= */
  function enviarWhatsApp(data) {
    const linhas = [
      '*Novo contato pelo site — Eletric Eletricidade*',
      '',
      `*Nome:* ${data.nome}`,
      `*Telefone:* ${data.telefone}`,
    ];

    if (data.email) linhas.push(`*E-mail:* ${data.email}`);
    linhas.push(`*Serviço:* ${data.servico}`);
    linhas.push('');
    linhas.push(`*Mensagem:*`);
    linhas.push(data.mensagem);

    const msg = encodeURIComponent(linhas.join('\n'));
    const url = `https://wa.me/${CONFIG.whatsapp}?text=${msg}`;

    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function showToast(message, type = 'success') {
    // Remove toast anterior se existir
    const existing = $('.el-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'el-toast';
    const bg = type === 'success' ? '#25D366' : '#E53935';
    const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation';

    toast.style.cssText = `
      position: fixed;
      top: 90px;
      right: 20px;
      z-index: 9999;
      background: ${bg};
      color: #fff;
      padding: 14px 20px;
      border-radius: 10px;
      font-size: 0.92rem;
      font-weight: 600;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
      display: flex;
      align-items: center;
      gap: 10px;
      max-width: 340px;
      transform: translateX(120%);
      transition: transform 0.35s cubic-bezier(0.4,0,0.2,1);
      font-family: 'Inter', sans-serif;
    `;

    toast.innerHTML = `<i class="fa-solid ${icon}" style="font-size:1.1rem"></i><span>${message}</span>`;
    document.body.appendChild(toast);

    // Anima entrada
    requestAnimationFrame(() => {
      toast.style.transform = 'translateX(0)';
    });

    // Anima saída
    setTimeout(() => {
      toast.style.transform = 'translateX(120%)';
      setTimeout(() => toast.remove(), 350);
    }, 4500);
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const { isValid, data } = validateForm();

      if (!isValid) {
        // Foca no primeiro campo com erro
        const firstError = $('.form-group.error input, .form-group.error select, .form-group.error textarea');
        if (firstError) {
          firstError.focus();
          firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        showToast('Por favor, corrija os campos destacados.', 'error');
        return;
      }

      // Feedback visual no botão
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalHTML = submitBtn ? submitBtn.innerHTML : '';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enviando...';
      }

      // Simula um pequeno delay e abre o WhatsApp
      setTimeout(() => {
        enviarWhatsApp(data);
        showToast('Mensagem pronta! Continue o envio no WhatsApp.', 'success');

        // Restaura botão
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalHTML;
        }

        // Limpa o formulário
        form.reset();
        $$('.form-group.error', form).forEach((g) => g.classList.remove('error'));
      }, 500);
    });
  }

  /* =========================================================
     9. ANO DINÂMICO NO FOOTER
     ========================================================= */
  const anoEl = $('#ano');
  if (anoEl) anoEl.textContent = CONFIG.ano;

  /* =========================================================
     10. LINK ATIVO NA NAVEGAÇÃO (opcional, UX)
     ========================================================= */
  function highlightActiveNav() {
    const sections = $$('section[id]');
    if (!sections.length || !nav) return;

    const scrollPos = window.scrollY + 120;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      const id = section.getAttribute('id');
      const link = nav.querySelector(`a[href="#${id}"]`);

      if (!link) return;

      if (scrollPos >= top && scrollPos < bottom) {
        $$('a', nav).forEach((a) => a.style.color = '');
        link.style.color = 'var(--azul)';
        link.style.fontWeight = '700';
      } else {
        link.style.color = '';
        link.style.fontWeight = '';
      }
    });
  }

  window.addEventListener('scroll', highlightActiveNav, { passive: true });

  /* =========================================================
     11. WHATSAPP — mensagem personalizada por contexto
     ========================================================= */
  function initWhatsappLinks() {
    // Botão flutuante padrão
    const floatBtn = $('.whatsapp-float');
    if (floatBtn && !floatBtn.href.includes('text=')) {
      const msg = encodeURIComponent(CONFIG.whatsappMsgPadrao);
      floatBtn.href = `https://wa.me/${CONFIG.whatsapp}?text=${msg}`;
    }
  }

  /* =========================================================
     12. INICIALIZAÇÃO
     ========================================================= */
  function init() {
    handleHeaderScroll();
    handleTopBtn();
    initScrollReveal();
    initWhatsappLinks();
    highlightActiveNav();

    console.log('%c⚡ Eletric Eletricidade — site carregado com sucesso', 'color:#0D47A1;font-weight:bold;font-size:14px;');
  }

  // Aguarda DOM pronto
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

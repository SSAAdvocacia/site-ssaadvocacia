/*
 * Medição de visitas do site.
 * 1. Cloudflare Web Analytics: sem cookies, carregado sempre (não exige consentimento).
 * 2. Google Analytics 4: usa cookies, só carrega se o visitante aceitar no aviso (LGPD).
 * A escolha fica salva no navegador e pode ser alterada pelo link "Preferências de cookies" no rodapé.
 */
(function () {
  var GA_ID = 'G-R4DES21FEF';            // ID de métrica do Google Analytics 4
  var CF_TOKEN = 'a89a0b8edbbb4a0daf170e520cc50ac1'; // token do Cloudflare Web Analytics
  var CHAVE = 'ssa-cookies';              // 'aceito' ou 'recusado'

  function configurado(valor) { return valor && valor.indexOf('XXXX') === -1 && valor.indexOf('COLE_') === -1; }

  // --- Cloudflare Web Analytics (sem cookies) ---
  if (configurado(CF_TOKEN)) {
    var cf = document.createElement('script');
    cf.defer = true;
    cf.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    cf.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_TOKEN }));
    document.head.appendChild(cf);
  }

  // --- Google Analytics 4 com modo de consentimento ---
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  var gaCarregado = false;
  function carregarGA() {
    if (gaCarregado || !configurado(GA_ID)) return;
    gaCarregado = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID);
  }

  function apagarCookiesGA() {
    document.cookie.split(';').forEach(function (c) {
      var nome = c.split('=')[0].trim();
      if (nome.indexOf('_ga') === 0) {
        ['', '; domain=.ssaadvocacia.com', '; domain=ssaadvocacia.com'].forEach(function (d) {
          document.cookie = nome + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  function ler() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
  function salvar(v) { try { localStorage.setItem(CHAVE, v); } catch (e) {} }

  var estilo =
    '#ssa-cookies{position:fixed;left:16px;right:16px;bottom:16px;z-index:100;max-width:760px;margin:0 auto;' +
    'background:#26331d;color:#eef0e7;border:1px solid rgba(182,151,99,.5);box-shadow:0 18px 40px -18px rgba(0,0,0,.55);' +
    'padding:20px 22px;font:400 14.5px/1.55 Inter,Arial,sans-serif;display:flex;gap:18px;align-items:center;flex-wrap:wrap}' +
    '#ssa-cookies p{margin:0;flex:1 1 320px;color:#d4dbc8}' +
    '#ssa-cookies a{color:#b69763}' +
    '#ssa-cookies .acoes{display:flex;gap:10px;flex-wrap:wrap}' +
    '#ssa-cookies button{font:600 14px Inter,Arial,sans-serif;padding:11px 18px;cursor:pointer;border:1px solid #b69763}' +
    '#ssa-cookies .aceitar{background:#b69763;color:#26331d}' +
    '#ssa-cookies .recusar{background:transparent;color:#eef0e7;border-color:rgba(238,240,231,.4)}' +
    '@media (max-width:560px){#ssa-cookies{left:10px;right:10px;bottom:10px}#ssa-cookies .acoes{width:100%}#ssa-cookies button{flex:1}}';

  function mostrarAviso() {
    var antigo = document.getElementById('ssa-cookies');
    if (antigo) antigo.remove();
    if (!document.getElementById('ssa-cookies-estilo')) {
      var st = document.createElement('style');
      st.id = 'ssa-cookies-estilo';
      st.textContent = estilo;
      document.head.appendChild(st);
    }
    var box = document.createElement('div');
    box.id = 'ssa-cookies';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Aviso de cookies');
    box.innerHTML =
      '<p>Usamos cookies do Google Analytics apenas para entender, de forma estatística, como o site é utilizado. ' +
      'Você pode aceitar ou recusar. Saiba mais na <a href="/privacidade.html">Política de Privacidade</a>.</p>' +
      '<div class="acoes"><button type="button" class="recusar">Recusar</button>' +
      '<button type="button" class="aceitar">Aceitar</button></div>';
    box.querySelector('.aceitar').addEventListener('click', function () {
      salvar('aceito');
      box.remove();
      carregarGA();
    });
    box.querySelector('.recusar').addEventListener('click', function () {
      var mudouDeIdeia = ler() === 'aceito';
      salvar('recusado');
      box.remove();
      apagarCookiesGA();
      if (mudouDeIdeia) location.reload();
    });
    document.body.appendChild(box);
  }

  // Link "Preferências de cookies" no rodapé
  window.abrirPreferenciasCookies = mostrarAviso;

  var escolha = ler();
  if (escolha === 'aceito') {
    carregarGA();
  } else if (!escolha && configurado(GA_ID)) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mostrarAviso);
    else mostrarAviso();
  }
})();

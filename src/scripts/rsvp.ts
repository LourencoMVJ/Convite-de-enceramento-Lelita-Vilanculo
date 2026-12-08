import { EVENT } from '../config';
import { submitRsvp, type RsvpRow } from './supabase';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const guest = (new URLSearchParams(location.search).get('nome') ?? '').trim().slice(0, 100);
if (guest) $<HTMLInputElement>('name').value = guest;

/* ---------- RSVP ---------- */
let companions = 0;
const plus = $<HTMLButtonElement>('plus');
const minus = $<HTMLButtonElement>('minus');
function renderCompanions() {
  $('number').textContent = String(companions);
  minus.disabled = companions === 0;
  plus.disabled = companions === EVENT.maxCompanions;
}
minus.addEventListener('click', () => { companions = Math.max(0, companions - 1); renderCompanions(); });
plus.addEventListener('click', () => { companions = Math.min(EVENT.maxCompanions, companions + 1); renderCompanions(); });
renderCompanions();

const form = $<HTMLFormElement>('rsvp');
const radios = form.querySelectorAll<HTMLInputElement>('[name=attendance]');
radios.forEach((r) => r.addEventListener('change', () => {
  const declined = form.querySelector<HTMLInputElement>('[name=attendance]:checked')?.value === 'no';
  $('companions').hidden = declined;
  if (declined) { companions = 0; renderCompanions(); }
}));

const showError = (msg: string) => { const e = $('error'); e.textContent = msg; e.hidden = false; };

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  $('error').hidden = true;
  const name = $<HTMLInputElement>('name').value.trim();
  const attendance = form.querySelector<HTMLInputElement>('[name=attendance]:checked')?.value as 'yes' | 'no' | undefined;
  if (name.length < 2) { showError('Indique o seu nome completo.'); $('name').focus(); return; }
  if (!attendance) { showError('Indique se estará presente.'); return; }

  // Honeypot: robôs preenchem o campo oculto; finge sucesso sem enviar.
  if ($<HTMLInputElement>('website').value) return finish(attendance, true);

  const row: RsvpRow = {
    name, attendance,
    companions: attendance === 'no' ? 0 : companions,
    notes: $<HTMLTextAreaElement>('notes').value.trim() || null,
  };
  const btn = $<HTMLButtonElement>('submit');
  btn.disabled = true;
  try {
    const { demo } = await submitRsvp(row);
    finish(attendance, demo);
  } catch (err) {
    console.error('Falha ao enviar RSVP', err);
    showError('Não foi possível enviar a sua resposta. Tente novamente dentro de instantes.');
    btn.disabled = false;
  }
});

function finish(attendance: 'yes' | 'no', demo: boolean) {
  const yes = attendance === 'yes';
  $('success-title').textContent = yes ? 'Presença confirmada!' : 'Resposta registada.';
  $('success-text').textContent = demo
    ? 'Modo de demonstração: a resposta não foi enviada à organização.'
    : yes ? 'Obrigado pela sua resposta, Estaremos à sua espera!' : 'Obrigado por avisar. Vai fazer-nos falta!';
  $('success-when').hidden = !yes;
  $('rsvp-head').hidden = true;
  form.hidden = true;
  $('success').hidden = false;
  $('success').focus();
  $<HTMLButtonElement>('submit').disabled = false;
}


/* ---------- Encaixe no ecrã (sem scroll em qualquer telemóvel) ---------- */
// A altura é medida UMA vez (sem teclado) e só volta a ser medida se a largura mudar (rodar o telemóvel).
// O teclado virtual só altera a altura, por isso nunca provoca novo ajuste.
const MIN_ZOOM = 0.5;
const SIGNATURE_H = 22; // espaço reservado à assinatura "Powered by" no fundo
const fitEl = document.getElementById('fit') as HTMLElement | null;
const root = document.documentElement;
let stableWidth = 0;
let stableHeight = 0;

function measureViewport() {
  stableWidth = innerWidth;
  stableHeight = root.clientHeight;
  root.style.setProperty('--stable-h', `${stableHeight}px`);
  root.dataset.density = stableHeight <= 720 ? 'tight' : stableHeight <= 1080 ? 'compact' : 'roomy';
}

function fitToScreen() {
  if (!fitEl) return;
  fitEl.style.zoom = '1';
  const frame = stableWidth >= 700 ? 48 : 0; // margem do cartão em ecrãs largos
  const available = stableHeight - frame - 2 - SIGNATURE_H; // folga de 2px contra arredondamentos
  const needed = fitEl.getBoundingClientRect().height;
  const zoom = needed > available ? Math.max(MIN_ZOOM, available / needed) : 1;
  fitEl.style.zoom = String(Math.floor(zoom * 1000) / 1000);
}

function remeasure() { measureViewport(); fitToScreen(); }

remeasure();
document.fonts?.ready.then(fitToScreen);
addEventListener('load', fitToScreen);
addEventListener('orientationchange', () => setTimeout(remeasure, 300));
addEventListener('resize', () => { if (innerWidth !== stableWidth) remeasure(); }); // altura (teclado) é ignorada
new MutationObserver(fitToScreen).observe(document.getElementById('rsvp-section')!, { attributes: true, subtree: true, attributeFilter: ['hidden'] });

/* ---------- Teclado virtual: o ecrã mantém o tamanho e o campo ativo fica visível ---------- */
const isField = (el: Element | null): el is HTMLInputElement | HTMLTextAreaElement =>
  !!el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && (el as HTMLInputElement).type === 'text'));

function revealActiveField() {
  const el = document.activeElement;
  if (!isField(el)) return;
  el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
}
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// O teclado demora a abrir: repete quando a área visível muda e, por segurança, após um instante.
document.addEventListener('focusin', (e) => {
  if (!isField(e.target as Element)) return;
  setTimeout(revealActiveField, 120);
  setTimeout(revealActiveField, 450);
});
window.visualViewport?.addEventListener('resize', () => { if (isField(document.activeElement)) revealActiveField(); });

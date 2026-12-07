import { EVENT } from '../config';
import { submitRsvp, type RsvpRow } from './supabase';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const params = new URLSearchParams(location.search);
const guest = (params.get('nome') ?? '').trim().slice(0, 100);
if (guest) {
  $('greeting').textContent = `Para ${guest}, com especial consideração.`;
  $<HTMLInputElement>('name').value = guest;
}

/* ---------- Data, local e contagem decrescente ---------- */
const eventDate = new Date(EVENT.date);
const fmt = (o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('pt-PT', { timeZone: EVENT.timeZone, ...o }).format(eventDate);

$('weekday').textContent = fmt({ weekday: 'long' });
$('day').textContent = fmt({ day: '2-digit' });
$('month').textContent = fmt({ month: 'short' }).replace('.', '');
$('year').textContent = fmt({ year: 'numeric' });
$('hour').textContent = fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
$('venueName').textContent = EVENT.venue;
$('address').textContent = EVENT.address;
const mapQuery = EVENT.venue === 'Local a confirmar' ? EVENT.address : `${EVENT.venue}, ${EVENT.address}`;
$<HTMLAnchorElement>('map').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

function tick() {
  const s = Math.max(0, Math.floor((eventDate.getTime() - Date.now()) / 1000));
  const parts: Array<[string, number]> = [
    ['days', Math.floor(s / 86400)], ['hours', Math.floor((s % 86400) / 3600)],
    ['mins', Math.floor((s % 3600) / 60)], ['secs', s % 60],
  ];
  for (const [id, v] of parts) $(id).textContent = String(v).padStart(2, '0');
  $('countnote').textContent = s === 0 ? 'A data do evento chegou.' : 'Data demonstrativa';
}
tick();
setInterval(tick, 1000);

/* ---------- Abertura do convite ---------- */
const OPEN_MS = reduceMotion ? 0 : 1700;   // selo + aba + carta
const LEAVE_MS = reduceMotion ? 0 : 600;   // esmaecer para a página seguinte
let opened = false;
function openInvitation() {
  if (opened) return;
  opened = true;
  ($('open') as HTMLButtonElement).disabled = true;
  ($('envelope') as HTMLButtonElement).disabled = true;
  $('opening').classList.add('opening-out');
  setTimeout(() => {
    $('opening').classList.add('opening-leave');
    setTimeout(() => {
      $('opening').hidden = true;
      $('invitation').hidden = false;
      $('invitation').classList.add('enter');
      window.scrollTo(0, 0);
      $('invitation').focus({ preventScroll: true });
    }, LEAVE_MS);
  }, OPEN_MS);
}
$('open').addEventListener('click', openInvitation);
$('envelope').addEventListener('click', openInvitation);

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
  $('success-title').textContent = attendance === 'yes' ? 'Presença confirmada!' : 'Resposta registada.';
  $('success-text').textContent = demo
    ? 'Modo de demonstração: a resposta não foi enviada à organização.'
    : attendance === 'yes' ? 'Obrigado! Contamos consigo.' : 'Obrigado pela sua resposta.';
  form.hidden = true;
  $('success').hidden = false;
  $('success').focus();
  $<HTMLButtonElement>('submit').disabled = false;
}

$('edit').addEventListener('click', () => { $('success').hidden = true; form.hidden = false; });

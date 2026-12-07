import { EVENT } from '../config';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const params = new URLSearchParams(location.search);
const guest = (params.get('nome') ?? '').trim().slice(0, 100);
if (guest) {
  $('greeting').textContent = `Para ${guest}, com especial consideração.`;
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
  const note = $('countnote');
  note.hidden = s !== 0;
  if (s === 0) note.textContent = 'A data do evento chegou.';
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

/* ---------- Ligação para a página de confirmação ---------- */
const rsvpLink = document.getElementById('rsvp-link') as HTMLAnchorElement | null;
if (rsvpLink && guest) rsvpLink.href += `?nome=${encodeURIComponent(guest)}`;

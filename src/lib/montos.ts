/**
 * Campos de dinero: mientras se escribe se ponen solos el "$" y las comas de miles,
 * y al salir del campo se completan los centavos (.00).
 * Aplica a cualquier <input data-monto>. Con data-monto="sin-signo" no agrega "$"
 * (para campos que ya muestran el signo por fuera).
 * Se carga una sola vez desde el Layout.
 */

const esMonto = (el: EventTarget | null): el is HTMLInputElement => el instanceof HTMLInputElement && el.hasAttribute('data-monto');
const signo = (el: HTMLInputElement) => (el.dataset.monto === 'sin-signo' ? '' : '$');

/** "1234567.5" → "$1,234,567.5" (respeta lo que se lleva escrito de centavos, máximo 2). */
export function formatearMonto(texto: string, conSigno = '$'): string {
  let s = texto.replace(/[^\d.]/g, '');
  const punto = s.indexOf('.');
  if (punto >= 0) s = s.slice(0, punto + 1) + s.slice(punto + 1).replace(/\./g, '').slice(0, 2);
  const [entero, centavos] = s.split('.');
  if (!entero && centavos === undefined) return '';
  const limpio = (entero.replace(/^0+(?=\d)/, '') || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return conSigno + limpio + (centavos !== undefined ? `.${centavos}` : '');
}

// Al escribir: formatea y deja el cursor junto al mismo dígito en el que iba.
document.addEventListener('input', (e) => {
  const el = e.target;
  if (!esMonto(el)) return;
  const cursor = el.selectionStart ?? el.value.length;
  const significativos = el.value.slice(0, cursor).replace(/[^\d.]/g, '').length;
  const nuevo = formatearMonto(el.value, signo(el));
  if (nuevo === el.value) return;
  el.value = nuevo;
  let pos = 0;
  for (let vistos = 0; pos < nuevo.length && vistos < significativos; pos++) if (/[\d.]/.test(nuevo[pos])) vistos++;
  el.setSelectionRange(pos, pos);
});

// Al salir: completa los centavos ("$1,500" → "$1,500.00").
document.addEventListener(
  'blur',
  (e) => {
    const el = e.target;
    if (!esMonto(el) || !/\d/.test(el.value)) return;
    const n = parseFloat(el.value.replace(/[^\d.]/g, ''));
    if (Number.isNaN(n)) return;
    el.value = signo(el) + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  },
  true,
);

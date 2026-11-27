/** Pregunta con el modal de confirmación de la app (ConfirmDialog.astro). Resuelve true si acepta. */
export interface OpcionesConfirmar {
  titulo: string;
  mensaje: string;
  /** Texto del botón de aceptar, p. ej. "Eliminar" */
  aceptar: string;
  /** "peligro" (rojo, para borrar) o "normal" (azul) */
  tono?: 'peligro' | 'normal';
  /** Datos que se muestran en un recuadro, p. ej. [['Monto', '$300.00']] */
  detalle?: [string, string][];
}

export function confirmar({ titulo, mensaje, aceptar, tono = 'peligro', detalle = [] }: OpcionesConfirmar): Promise<boolean> {
  const dlg = document.querySelector<HTMLDialogElement>('[data-confirmar]');
  if (!dlg) return Promise.resolve(window.confirm(`${titulo}\n\n${mensaje}`));
  const $ = (s: string) => dlg.querySelector<HTMLElement>(s)!;

  $('[data-tono]').dataset.tono = tono;
  $('[data-confirmar-titulo]').textContent = titulo;
  $('[data-confirmar-mensaje]').textContent = mensaje;
  $('[data-confirmar-si]').textContent = aceptar;
  const dl = $('[data-confirmar-detalle]');
  dl.replaceChildren(
    ...detalle.map(([k, v]) => {
      const fila = document.createElement('div');
      fila.className = 'flex justify-between gap-4';
      const dt = document.createElement('dt');
      dt.className = 'text-fg-2';
      dt.textContent = k;
      const dd = document.createElement('dd');
      dd.className = 'm-0 text-right font-semibold tabular-nums';
      dd.textContent = v;
      fila.append(dt, dd);
      return fila;
    }),
  );
  dl.hidden = !detalle.length;

  const previo = document.activeElement as HTMLElement | null;
  return new Promise((resolver) => {
    let respuesta = false;
    const si = () => {
      respuesta = true;
      dlg.close();
    };
    const no = () => dlg.close();
    const fuera = (e: MouseEvent) => e.target === dlg && dlg.close();
    $('[data-confirmar-si]').addEventListener('click', si);
    $('[data-confirmar-no]').addEventListener('click', no);
    dlg.addEventListener('click', fuera);
    dlg.addEventListener(
      'close',
      () => {
        $('[data-confirmar-si]').removeEventListener('click', si);
        $('[data-confirmar-no]').removeEventListener('click', no);
        dlg.removeEventListener('click', fuera);
        previo?.focus();
        resolver(respuesta);
      },
      { once: true },
    );
    dlg.showModal();
    // Por seguridad, el foco empieza en "Cancelar" (Enter no borra por accidente).
    $('[data-confirmar-no]').focus();
  });
}

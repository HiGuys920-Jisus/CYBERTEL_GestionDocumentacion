import { Directive, ElementRef, OnDestroy, OnInit, Renderer2, inject } from '@angular/core';

/**
 * appDraggable
 * -----------------------------------------------------------------------------
 * Hace que una «ventana» / modal (`.card.modal`) se pueda mover por la pantalla:
 * el usuario hace clic sostenido sobre la barra de título (el primer encabezado
 * del modal) y la arrastra siguiendo el ratón. Soporta ratón y pantallas
 * táctiles mediante Pointer Events.
 *
 * - El arrastre solo se inicia desde el «handle» (el <h3>/<h2>/<h1> del modal),
 *   así los campos del formulario (inputs, selects, textarea, botones) siguen
 *   funcionando con normalidad.
 * - El desplazamiento se aplica con `transform: translate(...)`, acumulando la
 *   posición entre arrastres sucesivos.
 */
@Directive({
  selector: '[appDraggable]',
  standalone: true,
})
export class DraggableDirective implements OnInit, OnDestroy {
  private host = inject(ElementRef<HTMLElement>);
  private r = inject(Renderer2);

  private handle!: HTMLElement;
  private dragging = false;

  // Posición del puntero al iniciar el arrastre
  private startX = 0;
  private startY = 0;

  // Desplazamiento ya consolidado (de arrastres anteriores)
  private offsetX = 0;
  private offsetY = 0;

  // Desplazamiento actual mientras se arrastra
  private curX = 0;
  private curY = 0;

  // Funciones para quitar los listeners globales
  private unMove?: () => void;
  private unUp?: () => void;
  private unDown?: () => void;

  ngOnInit(): void {
    const el = this.host.nativeElement as HTMLElement;

    // El handle de arrastre es el primer encabezado del modal (la «barra de título»).
    this.handle = (el.querySelector('h1, h2, h3') as HTMLElement) ?? el;

    // Pistas visuales + evitar selección de texto / scroll táctil al arrastrar.
    this.r.setStyle(this.handle, 'cursor', 'move');
    this.r.setStyle(this.handle, 'user-select', 'none');
    this.r.setStyle(this.handle, 'touch-action', 'none');
    this.r.setStyle(el, 'will-change', 'transform');

    this.unDown = this.r.listen(this.handle, 'pointerdown', (ev: PointerEvent) => this.onDown(ev));
  }

  private onDown(ev: PointerEvent): void {
    // Solo con el botón principal del ratón (o toque).
    if (ev.button !== undefined && ev.button !== 0) return;

    this.dragging = true;
    this.startX = ev.clientX;
    this.startY = ev.clientY;

    try {
      (ev.target as HTMLElement).setPointerCapture?.(ev.pointerId);
    } catch {
      /* noop */
    }
    ev.preventDefault();

    this.unMove = this.r.listen('document', 'pointermove', (e: PointerEvent) => this.onMove(e));
    this.unUp = this.r.listen('document', 'pointerup', () => this.onUp());
  }

  private onMove(ev: PointerEvent): void {
    if (!this.dragging) return;
    const dx = ev.clientX - this.startX;
    const dy = ev.clientY - this.startY;
    this.curX = this.offsetX + dx;
    this.curY = this.offsetY + dy;
    this.r.setStyle(
      this.host.nativeElement as HTMLElement,
      'transform',
      `translate(${this.curX}px, ${this.curY}px)`,
    );
  }

  private onUp(): void {
    if (!this.dragging) return;
    this.dragging = false;
    // Consolidamos la posición para el siguiente arrastre.
    this.offsetX = this.curX;
    this.offsetY = this.curY;
    this.unMove?.();
    this.unUp?.();
    this.unMove = undefined;
    this.unUp = undefined;
  }

  ngOnDestroy(): void {
    this.unMove?.();
    this.unUp?.();
    this.unDown?.();
  }
}

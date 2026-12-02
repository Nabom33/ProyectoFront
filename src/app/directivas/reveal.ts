import { Directive, ElementRef, afterNextRender, inject } from '@angular/core';

@Directive({ selector: '[appReveal]' })
export class Reveal {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterNextRender(() => {
      const nodo = this.elemento.nativeElement;
      nodo.classList.add('reveal');
      const observador = new IntersectionObserver(
        ([entrada]) => {
          if (entrada.isIntersecting) {
            nodo.classList.add('visible');
            observador.disconnect();
          }
        },
        { threshold: 0.15 },
      );
      observador.observe(nodo);
    });
  }
}

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DonutComponent, BarsComponent, LineComponent, Segmento } from './charts.component';

describe('Componentes de graficos (SVG)', () => {

  describe('DonutComponent', () => {
    let fixture: ComponentFixture<DonutComponent>;
    let comp: DonutComponent;

    beforeEach(() => {
      TestBed.configureTestingModule({ imports: [DonutComponent] });
      fixture = TestBed.createComponent(DonutComponent);
      comp = fixture.componentInstance;
    });

    it('se crea', () => expect(comp).toBeTruthy());

    it('calcula el total y un arco por cada segmento', () => {
      const data: Segmento[] = [
        { label: 'Terminados', value: 3, color: '#34d399' },
        { label: 'En curso', value: 1, color: '#5b8cff' }
      ];
      comp.data = data;
      comp.ngOnChanges();
      expect(comp.total).toBe(4);
      expect(comp.arcos.length).toBe(2);
      expect(comp.pct(3)).toBe(75);
      expect(comp.pct(1)).toBe(25);
    });

    it('con datos vacios el total es 0 y el porcentaje no divide por cero', () => {
      comp.data = [];
      comp.ngOnChanges();
      expect(comp.total).toBe(0);
      expect(comp.pct(5)).toBe(0);
      expect(comp.arcos.length).toBe(0);
    });

    it('renderiza el total dentro del SVG', () => {
      comp.data = [{ label: 'A', value: 7, color: '#fff' }];
      fixture.detectChanges();
      const texto: string = (fixture.nativeElement as HTMLElement).textContent ?? '';
      expect(texto).toContain('7');
    });
  });

  describe('BarsComponent', () => {
    it('escala la altura de las barras respecto al maximo', () => {
      const comp = new BarsComponent();
      comp.data = [{ label: 'A', value: 10 }, { label: 'B', value: 5 }];
      comp.ngOnChanges();
      expect(comp.alto(10)).toBe(100);
      expect(comp.alto(5)).toBe(50);
    });

    it('evita division por cero cuando todos los valores son 0', () => {
      const comp = new BarsComponent();
      comp.data = [{ label: 'A', value: 0 }];
      comp.ngOnChanges();
      expect(comp.alto(0)).toBe(0);
    });
  });

  describe('LineComponent', () => {
    it('genera un punto por dato y los paths de linea y area', () => {
      const comp = new LineComponent();
      comp.data = [
        { label: 'ene', value: 2 },
        { label: 'feb', value: 8 },
        { label: 'mar', value: 5 }
      ];
      comp.ngOnChanges();
      expect(comp.pts.length).toBe(3);
      expect(comp.linePath.startsWith('M')).toBeTrue();
      expect(comp.areaPath.endsWith('Z')).toBeTrue();
      // El valor maximo (8) debe quedar mas arriba (y menor) que el minimo (2).
      const yMax = comp.pts[1].y;
      const yMin = comp.pts[0].y;
      expect(yMax).toBeLessThan(yMin);
    });
  });
});

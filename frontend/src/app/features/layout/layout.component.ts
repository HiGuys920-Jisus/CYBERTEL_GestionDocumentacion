import { Component, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface NavItem { label: string; icon: string; link: string; adminOnly?: boolean; }

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  styles: [`
    .shell { display: grid; grid-template-columns: 260px 1fr; min-height: 100vh; }
    .side { background: rgba(10,14,30,.6); border-right: 1px solid var(--border); backdrop-filter: blur(14px); padding: 22px 16px; display: flex; flex-direction: column; position: relative; }
    .side::before { content: ''; position: absolute; inset: 0; z-index: -1; opacity: .10; pointer-events: none;
      background: url('/assets/img/cybertel_fibra_optica.jpg') center/cover no-repeat;
      -webkit-mask-image: linear-gradient(180deg, transparent, #000 40%, #000 70%, transparent);
              mask-image: linear-gradient(180deg, transparent, #000 40%, #000 70%, transparent); }
    .brand { display: flex; align-items: center; gap: 11px; padding: 6px 8px 20px; }
    .brand .logo { width: 44px; height: 44px; border-radius: 12px; overflow: hidden; background: var(--grad); display: grid; place-items: center; font-family: 'Sora'; font-weight: 800; box-shadow: 0 8px 20px rgba(124,92,255,.45); }
    .brand .logo img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .brand .name { font-family: 'Sora'; font-weight: 700; font-size: 18px; }
    .brand .name small { display: block; font-size: 11px; color: var(--muted); font-weight: 500; }
    nav { display: flex; flex-direction: column; gap: 4px; margin-top: 8px; }
    .nav-link { display: flex; align-items: center; gap: 12px; padding: 11px 13px; border-radius: 11px; color: var(--muted); font-weight: 500; font-size: 14.5px; transition: all .16s; cursor: pointer; }
    .nav-link:hover { background: var(--surface); color: var(--text); }
    .nav-link.active { background: var(--grad); color: #fff; box-shadow: 0 8px 20px rgba(91,140,255,.35); }
    .nav-link .ic { font-size: 17px; width: 22px; text-align: center; }
    .spacer { flex: 1; }
    .user { border-top: 1px solid var(--border); padding-top: 16px; }
    .user .who { display: flex; align-items: center; gap: 11px; margin-bottom: 12px; }
    .avatar { width: 38px; height: 38px; border-radius: 50%; background: var(--grad-accent); display: grid; place-items: center; font-weight: 700; }
    .who .nm { font-size: 14px; font-weight: 600; } .who .rl { font-size: 12px; color: var(--muted); }
    .main { overflow-y: auto; max-height: 100vh; }
    .topbar { position: sticky; top: 0; z-index: 10; display: flex; justify-content: space-between; align-items: center; padding: 16px 28px; background: rgba(11,16,32,.7); backdrop-filter: blur(12px); border-bottom: 1px solid var(--border); }
    .topbar h2 { font-size: 17px; }
    @media (max-width: 860px) { .shell { grid-template-columns: 1fr; } .side { position: fixed; z-index: 40; width: 240px; height: 100%; transform: translateX(-100%); transition: .25s; } .side.open { transform: none; } .menu-btn { display: inline-flex !important; } }
    .menu-btn { display: none; }
  `],
  template: `
    <div class="shell">
      <aside class="side" [class.open]="menuOpen">
        <div class="brand">
          <div class="logo"><img src="/assets/img/logo.png" alt="CYBERTEL"></div>
          <div class="name">CYBERTEL<small>Seguimiento documental</small></div>
        </div>
        <nav>
          <ng-container *ngFor="let item of items">
            <a *ngIf="!item.adminOnly || auth.isAdmin()"
               class="nav-link" [routerLink]="item.link" routerLinkActive="active"
               (click)="menuOpen = false">
              <span class="ic">{{ item.icon }}</span>{{ item.label }}
            </a>
          </ng-container>
        </nav>
        <div class="spacer"></div>
        <div class="user">
          <div class="who">
            <div class="avatar">{{ inicial }}</div>
            <div><div class="nm">{{ auth.nombre() }}</div><div class="rl">{{ auth.user()?.rol }}</div></div>
          </div>
          <button class="btn ghost sm" style="width:100%" (click)="salir()">Cerrar sesi\u00f3n</button>
        </div>
      </aside>

      <div class="main">
        <div class="topbar">
          <button class="btn ghost sm menu-btn" (click)="menuOpen = !menuOpen">\u2630</button>
          <h2>{{ auth.isAdmin() ? 'Panel de administraci\u00f3n' : 'Mi espacio de trabajo' }}</h2>
          <span class="badge">{{ hoy }}</span>
        </div>
        <div class="container fade-in" #outletWrap>
          <router-outlet (activate)="onActivate()"></router-outlet>
        </div>
      </div>
    </div>
  `
})
export class LayoutComponent {
  auth = inject(AuthService);
  private router = inject(Router);
  @ViewChild('outletWrap') outletWrap?: ElementRef<HTMLElement>;
  menuOpen = false;
  hoy = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });

  items: NavItem[] = [
    { label: 'Inicio', icon: '\u25C9', link: '/app/inicio', adminOnly: true },
    { label: 'Anal\u00edtica', icon: '\u{1F4CA}', link: '/app/analitica', adminOnly: true },
    { label: 'Trabajadores', icon: '\u{1F465}', link: '/app/usuarios', adminOnly: true },
    { label: 'Proyectos', icon: '\u{1F4C1}', link: '/app/proyectos', adminOnly: true },
    { label: 'Revisi\u00f3n', icon: '\u2714', link: '/app/revision', adminOnly: true },
    { label: 'Mis proyectos', icon: '\u{1F4C2}', link: '/app/mis-proyectos' }
  ];

  get inicial(): string { return (this.auth.nombre()[0] ?? 'U').toUpperCase(); }

  /** Re-dispara la animacion de transicion de ruta en cada navegacion. */
  onActivate(): void {
    const el = this.outletWrap?.nativeElement;
    if (!el) return;
    el.classList.remove('route-anim');
    void el.offsetWidth; // forzar reflow para reiniciar la animacion CSS
    el.classList.add('route-anim');
  }

  salir(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}

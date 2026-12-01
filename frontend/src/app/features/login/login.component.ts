import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styles: [`
    .stage { min-height: 100vh; display: grid; place-items: center; padding: 24px; position: relative; overflow: hidden; }
    .bg { position: absolute; inset: 0; z-index: 0; background: url('/assets/img/cybertel_datacenter.jpg') center/cover no-repeat; opacity: .22; }
    .bg::after { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at center, transparent, rgba(5,8,20,.85) 75%); }
    .orb { position: absolute; border-radius: 50%; filter: blur(50px); opacity: .55; animation: floaty 9s ease-in-out infinite; }
    .o1 { width: 340px; height: 340px; background: #7c5cff; top: -80px; left: -60px; }
    .o2 { width: 300px; height: 300px; background: #22d3ee; bottom: -90px; right: -40px; animation-delay: 2s; }
    .panel { width: min(420px, 100%); position: relative; z-index: 2; padding: 34px; }
    .logo { width: 58px; height: 58px; border-radius: 16px; overflow: hidden; background: var(--grad); display: grid; place-items: center; font-family: 'Sora'; font-weight: 800; font-size: 24px; box-shadow: 0 10px 30px rgba(124,92,255,.5); }
    .logo img { width: 100%; height: 100%; object-fit: cover; display: block; }
    h1 { font-size: 26px; margin-top: 16px; }
    .sub { color: var(--muted); font-size: 14px; margin-top: 4px; }
    .err { color: var(--danger); font-size: 13px; margin-top: -6px; margin-bottom: 10px; }
    .hint { margin-top: 18px; font-size: 12.5px; color: var(--muted); text-align: center; }
    .hint code { color: var(--accent); background: rgba(34,211,238,.1); padding: 2px 7px; border-radius: 6px; }
  `],
  template: `
    <div class="stage">
      <div class="bg"></div>
      <div class="orb o1"></div>
      <div class="orb o2"></div>
      <div class="card panel rise sheen">
        <div class="logo"><img src="/assets/img/logo.png" alt="CYBERTEL"></div>
        <h1>CYBERTEL</h1>
        <p class="sub">Plataforma de seguimiento documental</p>

        <form (ngSubmit)="entrar()" class="mt-3">
          <div class="field">
            <label>Usuario</label>
            <input [(ngModel)]="username" name="username" placeholder="admin" autocomplete="username" required />
          </div>
          <div class="field">
            <label>Contrase\u00f1a</label>
            <input [(ngModel)]="password" name="password" type="password" placeholder="\u2022\u2022\u2022\u2022\u2022" autocomplete="current-password" required />
          </div>
          <p class="err" *ngIf="error()">{{ error() }}</p>
          <button class="btn" style="width:100%" [disabled]="cargando()">
            {{ cargando() ? 'Ingresando\u2026' : 'Iniciar sesi\u00f3n' }}
          </button>
        </form>

        <p class="hint">
          Demo: <code>admin / admin</code> \u00b7 <code>tecnico / tecnico</code>
        </p>
      </div>
    </div>
  `
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  username = 'admin';
  password = 'admin';
  cargando = signal(false);
  error = signal('');

  entrar(): void {
    this.error.set('');
    this.cargando.set(true);
    this.auth.login(this.username.trim(), this.password).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigate([this.auth.isAdmin() ? '/app/inicio' : '/app/mis-proyectos']);
      },
      error: (e) => {
        this.cargando.set(false);
        this.error.set(e?.error?.mensaje ?? 'No se pudo iniciar sesi\u00f3n.');
      }
    });
  }
}

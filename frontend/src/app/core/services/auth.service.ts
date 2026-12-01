import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse } from '../models/models';

const KEY = 'cybertel_auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<AuthResponse | null>(this.leer());
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => !!this._user());
  readonly isAdmin = computed(() => this._user()?.rol === 'Administrador');
  readonly nombre = computed(() => this._user()?.nombreCompleto ?? '');

  constructor(private http: HttpClient) {}

  login(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, { username, password })
      .pipe(tap((res) => this.guardar(res)));
  }

  logout(): void {
    localStorage.removeItem(KEY);
    this._user.set(null);
  }

  get token(): string | null {
    return this._user()?.token ?? null;
  }

  private guardar(res: AuthResponse): void {
    localStorage.setItem(KEY, JSON.stringify(res));
    this._user.set(res);
  }

  private leer(): AuthResponse | null {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as AuthResponse;
      if (new Date(parsed.expiraEn) < new Date()) {
        localStorage.removeItem(KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }
}

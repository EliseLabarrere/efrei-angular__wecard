import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap, switchMap } from 'rxjs';
import { ApiService } from '../../../shared/services/api.service';
import { TokenService } from '../../../shared/services/token.service';
import { User, AuthResponse, RegisterPayload } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(ApiService);
  private tokenService = inject(TokenService);

  currentUser = signal<User | null>(null);

  constructor() {
    const token = this.tokenService.getToken();

    if (token) {
      this.fetchCurrentUser().subscribe({
        next: user => this.currentUser.set(user),
        error: err => {
          console.warn('Erreur lors de la récupération du profil:', err);
          this.logout();
        },
      });
    }
  }

  register(payload: RegisterPayload): Observable<User> {
    return this.api.post<User>('auth/register', payload);
  }

  login(credentials: { email: string; password: string }): Observable<User> {
    return this.api.post<AuthResponse>('auth/login', credentials).pipe(
      tap(response => this.tokenService.setToken(response.token)),
      switchMap(() => this.fetchCurrentUser())
    );
  }

  logout(): void {
    this.tokenService.clearToken();
    this.currentUser.set(null);
  }

  fetchCurrentUser(): Observable<User> {
    return this.api.get<User>('user/me').pipe(tap(user => this.currentUser.set(user)));
  }

  isLoggedIn(): boolean {
    return !!this.tokenService.getToken();
  }
}

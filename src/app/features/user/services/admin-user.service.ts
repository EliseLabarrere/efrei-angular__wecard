import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from '../../../shared/services/api.service';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AdminUserService {
  private api = inject(ApiService);

  setAdmin(userId: number, role: string | null): Observable<User> {
    return this.api
      .put<{ success: boolean; message: string; user: User }>(`user/admin/${userId}`, { role })
      .pipe(map(res => res.user));
  }

  deleteUser(userId: number): Observable<void> {
    return this.api.delete<void>(`user/${userId}`);
  }
}

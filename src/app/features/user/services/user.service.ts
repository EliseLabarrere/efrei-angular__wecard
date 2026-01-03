import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from '../../../shared/services/api.service';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private api = inject(ApiService);

  getUsers(): Observable<User[]> {
    return this.api.get<{ success: boolean; data: User[] }>('user/all').pipe(map(res => res.data));
  }

  updateUser(user: User): Observable<User> {
    return this.api.put<User>('user/', user);
  }

  getMyInfos(): Observable<User> {
    return this.api.get<User>('user/me');
  }
}

import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminUserService } from '../../../user/services/admin-user.service';
import { UserService } from '../../../user/services/user.service';
import { User } from '../../../user/models/user.model';
import { FormsModule } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faTrash, faCirclePlus, faCircleMinus } from '@fortawesome/free-solid-svg-icons';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-manage-users',
  standalone: true,
  imports: [CommonModule, FormsModule, FontAwesomeModule, TranslateModule],
  templateUrl: './manage-users.component.html',
})
export class ManageUsersComponent implements OnInit {
  private adminUserService = inject(AdminUserService);
  private userService = inject(UserService);
  private translate = inject(TranslateService);

  users = signal<User[]>([]);
  loading = signal(true);
  error = signal<string>('');

  faTrash = faTrash;
  faCirclePlus = faCirclePlus;
  faCircleMinus = faCircleMinus;

  private roles: (string | null)[] = [null, 'admin', 'super-admin'];

  constructor() {
    this.translate.setDefaultLang('fr');
    this.translate.use('fr');
  }

  ngOnInit() {
    this.fetchUsers();
  }

  fetchUsers() {
    this.loading.set(true);
    this.userService.getUsers().subscribe({
      next: users => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: err => {
        console.error(err);
        this.error.set('Impossible de récupérer les utilisateurs');
        this.loading.set(false);
      },
    });
  }

  getNextRole(currentRole: string | null): string | null {
    const index = this.roles.indexOf(currentRole);
    return this.roles[(index + 1) % this.roles.length];
  }

  getPreviousRole(currentRole: string | null): string | null {
    const index = this.roles.indexOf(currentRole);
    return index > 0 ? this.roles[index - 1] : null;
  }

  changeRole(user: User, promote: boolean) {
    const previousRole = user.role;
    const newRole = promote ? this.getNextRole(user.role) : this.getPreviousRole(user.role);

    if (newRole === previousRole) return;

    user.role = newRole;
    this.adminUserService.setAdmin(user.id, newRole).subscribe({
      next: updatedUser => {
        const updated = this.users().map(u =>
          u.id === updatedUser.id ? { ...u, role: updatedUser.role } : u
        );
        this.users.set(updated);
      },
      error: err => {
        console.error('Erreur API setAdmin :', err);
        user.role = previousRole;
      },
    });
  }

  deleteUser(user: User) {
    if (!confirm(`Supprimer l'utilisateur ${user.firstname} ?`)) return;
    this.adminUserService.deleteUser(user.id).subscribe({
      next: () => {
        this.users.set(this.users().filter(u => u.id !== user.id));
      },
      error: err => console.error(err),
    });
  }

  getRoleLabel(role: string | null): string {
    switch (role) {
      case 'admin':
        return 'Administrateur';
      case 'super-admin':
        return 'Gigatchad';
      default:
        return 'Utilisateur';
    }
  }

  getRoleClass(role: string | null): string {
    switch (role) {
      case 'admin':
        return 'bg-primary/20 text-primary-800 dark:text-primary-200';
      case 'super-admin':
        return 'bg-yellow-200 text-yellow-800 dark:text-yellow-300';
      default:
        return 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  }
}

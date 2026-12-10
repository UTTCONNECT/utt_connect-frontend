import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, finalize, forkJoin, of } from 'rxjs';
import {
  Department,
  Permission,
  Role,
  UserListItem,
  UserStatusCode,
  labelForRole,
  labelForStatus,
} from '../../core/models';
import { DepartmentService } from '../departments/department.service';
import { RbacService } from '../../core/services/rbac.service';
import { UsersService } from '../../core/services/users.service';
import { apiErrorMessage } from '../../core/utils/api-error.util';
import { IconsModule } from '../../shared/ui/icons.module';
import { NotificationBellComponent } from '../../shared/ui/notification-bell/notification-bell.component';
import { PageHeadingComponent } from '../../shared/ui/page-heading/page-heading.component';

type RoleFilter = 'all' | string;

@Component({
  selector: 'app-accounts',
  imports: [FormsModule, IconsModule, PageHeadingComponent, NotificationBellComponent],
  templateUrl: './accounts.component.html',
})
export class AccountsComponent implements OnInit {
  private readonly users = inject(UsersService);
  private readonly rbac = inject(RbacService);
  private readonly departments = inject(DepartmentService);

  readonly items = signal<UserListItem[]>([]);
  readonly rolesByUser = signal<Record<string, Role[]>>({});
  readonly roles = signal<Role[]>([]);
  readonly permissions = signal<Permission[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly actionError = signal('');
  readonly search = signal('');
  readonly statusFilter = signal<'' | UserStatusCode>('');
  readonly roleFilter = signal<RoleFilter>('all');
  readonly page = signal(1);
  readonly total = signal(0);
  readonly totalPages = signal(0);
  readonly limit = 20;
  readonly busyId = signal<string | null>(null);

  readonly editing = signal<UserListItem | null>(null);
  readonly editingRoles = signal<Role[]>([]);
  readonly roleToAssign = signal('');
  readonly roleBusy = signal(false);

  readonly showCreate = signal(false);
  readonly creating = signal(false);
  readonly createError = signal('');
  readonly departmentsList = signal<Department[]>([]);
  readonly newEmail = signal('');
  readonly newDisplayName = signal('');
  readonly newRoleCode = signal('departamento');
  readonly newDepartmentId = signal('');

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    const role = this.roleFilter();

    return this.items().filter((user) => {
      if (term) {
        const haystack = `${user.displayName ?? ''} ${user.email}`.toLowerCase();
        if (!haystack.includes(term)) {
          return false;
        }
      }

      if (role !== 'all') {
        const codes = (this.rolesByUser()[user.id] ?? []).map((item) => item.code);
        if (!codes.includes(role)) {
          return false;
        }
      }

      return true;
    });
  });

  readonly availableRole = computed(() =>
    this.roles().filter((role) => !this.editingRoles().some((current) => current.id === role.id)),
  );

  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.loadRoles();
    this.loadDepartments();
    this.load();
  }

  loadDepartments(): void {
    this.departments.list({ includeInactive: true, page: 1, limit: 100 }).subscribe({
      next: (res) => this.departmentsList.set(res.data ?? []),
      error: () => this.departmentsList.set([]),
    });
  }

  openCreate(): void {
    this.createError.set('');
    this.newEmail.set('');
    this.newDisplayName.set('');
    this.newRoleCode.set('departamento');
    this.newDepartmentId.set('');
    this.showCreate.set(true);
  }

  closeCreate(): void {
    if (this.creating()) return;
    this.showCreate.set(false);
  }

  createAccount(): void {
    const email = this.newEmail().trim().toLowerCase();
    if (!email) {
      this.createError.set('El correo es obligatorio.');
      return;
    }
    const roleCode = this.newRoleCode();
    const departmentId = this.newDepartmentId();
    if (roleCode === 'departamento' && !departmentId) {
      this.createError.set('Selecciona un departamento para la cuenta departamental.');
      return;
    }
    this.creating.set(true);
    this.createError.set('');
    this.users.create({
      email,
      displayName: this.newDisplayName().trim() || undefined,
      roleCode: roleCode || undefined,
      departmentId: roleCode === 'departamento' ? departmentId : undefined,
    }).pipe(finalize(() => this.creating.set(false))).subscribe({
      next: () => {
        this.showCreate.set(false);
        this.page.set(1);
        this.load();
      },
      error: (error: unknown) => {
        this.createError.set(apiErrorMessage(error, 'No pudimos crear la cuenta.'));
      },
    });
  }

  onSearch(value: string): void {
    this.search.set(value);
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
    this.searchTimer = setTimeout(() => {
      this.page.set(1);
      this.load();
    }, 350);
  }

  onStatusChange(value: string): void {
    const next =
      value === 'active' || value === 'pending' || value === 'suspended' || value === 'disabled'
        ? (value as UserStatusCode)
        : '';
    this.statusFilter.set(next);
    this.page.set(1);
    this.load();
  }

  selectRole(value: string): void {
    this.roleFilter.set(value || 'all');
  }

  goToPage(page: number): void {
    const target = Math.min(Math.max(page, 1), Math.max(this.totalPages(), 1));
    if (target === this.page()) {
      return;
    }
    this.page.set(target);
    this.load();
  }

  retry(): void {
    this.load();
  }

  openRoles(user: UserListItem): void {
    this.actionError.set('');
    this.editing.set(user);
    this.roleToAssign.set('');
    this.editingRoles.set(this.rolesByUser()[user.id] ?? []);
    this.roleBusy.set(true);

    this.rbac
      .listUserRoles(user.id)
      .pipe(finalize(() => this.roleBusy.set(false)))
      .subscribe({
        next: (roles) => this.editingRoles.set(roles),
        error: (error: unknown) => {
          this.actionError.set(apiErrorMessage(error, 'No pudimos cargar los roles del usuario.'));
        },
      });
  }

  closeRoles(): void {
    if (this.roleBusy()) {
      return;
    }
    this.editing.set(null);
    this.roleToAssign.set('');
  }

  assignRole(): void {
    const user = this.editing();
    const roleId = this.roleToAssign();
    if (!user || !roleId || this.roleBusy()) {
      return;
    }

    this.roleBusy.set(true);
    this.actionError.set('');

    this.rbac
      .assignRole(user.id, roleId)
      .pipe(finalize(() => this.roleBusy.set(false)))
      .subscribe({
        next: () => {
          this.roleToAssign.set('');
          this.refreshRoles(user.id);
        },
        error: (error: unknown) => {
          this.actionError.set(apiErrorMessage(error, 'No pudimos asignar el rol.'));
        },
      });
  }

  revokeRole(role: Role): void {
    const user = this.editing();
    if (!user || this.roleBusy()) {
      return;
    }

    const confirmed =
      typeof window === 'undefined' ||
      window.confirm(`¿Quitar el rol ${role.name || role.code} a este usuario?`);

    if (!confirmed) {
      return;
    }

    this.roleBusy.set(true);
    this.actionError.set('');

    this.rbac
      .revokeRole(user.id, role.id)
      .pipe(finalize(() => this.roleBusy.set(false)))
      .subscribe({
        next: () => this.refreshRoles(user.id),
        error: (error: unknown) => {
          this.actionError.set(apiErrorMessage(error, 'No pudimos quitar el rol.'));
        },
      });
  }

  toggleStatus(user: UserListItem): void {
    if (this.busyId()) {
      return;
    }

    const next: UserStatusCode = user.statusCode === 'active' ? 'suspended' : 'active';
    const verb = next === 'active' ? 'activar' : 'suspender';
    const confirmed =
      typeof window === 'undefined' ||
      window.confirm(`¿Deseas ${verb} la cuenta de ${user.displayName || user.email}?`);

    if (!confirmed) {
      return;
    }

    this.busyId.set(user.id);
    this.actionError.set('');

    this.users
      .updateStatus(user.id, next)
      .pipe(finalize(() => this.busyId.set(null)))
      .subscribe({
        next: (updated) => {
          this.items.update((items) =>
            items.map((item) =>
              item.id === updated.id ? { ...item, statusCode: updated.statusCode } : item,
            ),
          );
        },
        error: (error: unknown) => {
          this.actionError.set(apiErrorMessage(error, 'No pudimos actualizar la cuenta.'));
        },
      });
  }

  remove(user: UserListItem): void {
    if (this.busyId()) {
      return;
    }

    const confirmed =
      typeof window === 'undefined' ||
      window.confirm(
        `¿Eliminar la cuenta de ${user.displayName || user.email}? Esta acción no se puede deshacer.`,
      );

    if (!confirmed) {
      return;
    }

    this.busyId.set(user.id);
    this.actionError.set('');

    this.users
      .remove(user.id)
      .pipe(finalize(() => this.busyId.set(null)))
      .subscribe({
        next: () => {
          this.items.update((items) => items.filter((item) => item.id !== user.id));
          this.total.update((total) => Math.max(0, total - 1));
        },
        error: (error: unknown) => {
          this.actionError.set(apiErrorMessage(error, 'No pudimos eliminar la cuenta.'));
        },
      });
  }

  roleLabel(user: UserListItem): string {
    const roles = this.rolesByUser()[user.id] ?? [];
    const primary =
      roles.find((role) => role.code === 'administrador') ??
      roles.find((role) => role.code === 'departamento') ??
      roles.find((role) => role.code === 'lector') ??
      roles[0];

    return primary ? labelForRole(primary.code) : 'Sin rol';
  }

  statusLabel(status: UserStatusCode): string {
    return labelForStatus(status);
  }

  initials(user: UserListItem): string {
    const source = user.displayName?.trim() || user.email;
    return (
      source
        .split(/[\s@.]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase() ?? '')
        .join('') || 'UT'
    );
  }

  roleName(role: Role): string {
    return role.name || labelForRole(role.code);
  }

  private refreshRoles(userId: string): void {
    this.rbac.listUserRoles(userId).subscribe({
      next: (roles) => {
        this.editingRoles.set(roles);
        this.rolesByUser.update((map) => ({ ...map, [userId]: roles }));
      },
      error: (error: unknown) => {
        this.actionError.set(apiErrorMessage(error, 'No pudimos actualizar los roles.'));
      },
    });
  }

  private loadRoles(): void {
    this.rbac.listRoles().subscribe({
      next: (roles) => this.roles.set(roles),
      error: () => this.roles.set([]),
    });
    this.rbac.listPermissions().subscribe({
      next: (permissions) => this.permissions.set(permissions),
      error: () => this.permissions.set([]),
    });
  }

  private load(): void {
    this.loading.set(true);
    this.error.set('');

    this.users
      .list({
        search: this.search().trim() || undefined,
        status: this.statusFilter() || undefined,
        page: this.page(),
        limit: this.limit,
      })
      .pipe(
        catchError((error: unknown) => {
          this.error.set(
            apiErrorMessage(error, 'No pudimos cargar las cuentas. Intenta de nuevo.'),
          );
          return of({ data: [], total: 0, page: 1, limit: this.limit, totalPages: 0 });
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((result) => {
        this.items.set(result.data);
        this.total.set(result.total);
        this.totalPages.set(result.totalPages);
        this.loadRolesFor(result.data);
      });
  }

  private loadRolesFor(users: UserListItem[]): void {
    if (users.length === 0) {
      this.rolesByUser.set({});
      return;
    }

    forkJoin(
      users.map((user) =>
        this.rbac.listUserRoles(user.id).pipe(catchError(() => of([] as Role[]))),
      ),
    ).subscribe((roleLists) => {
      const map: Record<string, Role[]> = {};
      users.forEach((user, index) => {
        map[user.id] = roleLists[index] ?? [];
      });
      this.rolesByUser.set(map);
    });
  }
}

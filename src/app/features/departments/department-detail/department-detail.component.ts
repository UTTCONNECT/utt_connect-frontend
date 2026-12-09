import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Announcement, Department, DepartmentManager } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import { AvatarComponent } from '../../../shared/components/avatar/avatar.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SpinnerComponent } from '../../../shared/components/spinner/spinner.component';
import { AnnouncementService } from '../../posts/announcement.service';
import { PostCardComponent } from '../../posts/post-card/post-card.component';
import { DepartmentService } from '../department.service';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@Component({
  selector: 'app-department-detail',
  imports: [RouterLink, AvatarComponent, PostCardComponent, EmptyStateComponent, SpinnerComponent],
  templateUrl: './department-detail.component.html',
})
export class DepartmentDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly departments = inject(DepartmentService);
  private readonly announcements = inject(AnnouncementService);
  readonly auth = inject(AuthService);

  readonly department = signal<Department | null>(null);
  readonly managers = signal<DepartmentManager[]>([]);
  readonly recentAnnouncements = signal<Announcement[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly managersLoading = signal(false);
  readonly managersError = signal('');
  readonly announcementsLoading = signal(false);
  readonly managerUserId = signal('');
  readonly assigning = signal(false);
  readonly removingManagerId = signal<string | null>(null);
  readonly actionError = signal('');
  readonly canManage = computed(() => this.auth.hasPermission('departamentos.gestionar'));
  readonly initials = computed(() => {
    const name = this.department()?.name ?? 'UTT';
    return (
      name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase() ?? '')
        .join('') || 'UTT'
    );
  });

  private departmentId = '';

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      void this.router.navigateByUrl('/departamentos');
      return;
    }

    this.departmentId = id;
    this.loadDepartment(id);
    this.loadAnnouncements(id);
    if (this.auth.isAuthenticated()) {
      this.loadManagers(id);
    }
  }

  assignManager(): void {
    const userId = this.managerUserId().trim();
    this.actionError.set('');

    if (!UUID_PATTERN.test(userId)) {
      this.actionError.set('Escribe un UUID de usuario válido.');
      return;
    }

    this.assigning.set(true);

    this.departments
      .assignManager(this.departmentId, userId)
      .pipe(finalize(() => this.assigning.set(false)))
      .subscribe({
        next: (managers) => {
          this.managers.set(managers);
          this.managerUserId.set('');
        },
        error: (error: unknown) => {
          this.actionError.set(apiErrorMessage(error, 'No pudimos asignar al gestor.'));
        },
      });
  }

  removeManager(manager: DepartmentManager): void {
    const confirmed =
      typeof window === 'undefined' ||
      window.confirm(
        `¿Quitar a ${manager.displayName || manager.email} como gestor del departamento?`,
      );

    if (!confirmed) {
      return;
    }

    this.removingManagerId.set(manager.id);
    this.actionError.set('');

    this.departments
      .removeManager(this.departmentId, manager.id)
      .pipe(finalize(() => this.removingManagerId.set(null)))
      .subscribe({
        next: () => {
          this.managers.update((current) => current.filter((item) => item.id !== manager.id));
        },
        error: (error: unknown) => {
          this.actionError.set(apiErrorMessage(error, 'No pudimos quitar al gestor.'));
        },
      });
  }

  archiveDepartment(): void {
    const department = this.department();
    if (!department) {
      return;
    }

    const confirmed =
      typeof window === 'undefined' ||
      window.confirm(
        `¿Archivar el departamento ${department.name}? Dejará de aparecer en el directorio.`,
      );

    if (!confirmed) {
      return;
    }

    this.departments.remove(department.id).subscribe({
      next: () => {
        void this.router.navigateByUrl('/departamentos');
      },
      error: (error: unknown) => {
        this.actionError.set(apiErrorMessage(error, 'No pudimos archivar el departamento.'));
      },
    });
  }

  reloadManagers(): void {
    if (this.auth.isAuthenticated()) {
      this.loadManagers(this.departmentId);
    }
  }

  private loadDepartment(id: string): void {
    this.loading.set(true);
    this.error.set('');

    this.departments
      .get(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (department) => this.department.set(department),
        error: (error: unknown) => {
          this.error.set(
            apiErrorMessage(error, 'No pudimos cargar el departamento. Puede que ya no exista.'),
          );
        },
      });
  }

  private loadManagers(id: string): void {
    this.managersLoading.set(true);
    this.managersError.set('');

    this.departments
      .listManagers(id)
      .pipe(finalize(() => this.managersLoading.set(false)))
      .subscribe({
        next: (managers) => this.managers.set(managers),
        error: (error: unknown) => {
          this.managersError.set(apiErrorMessage(error, 'No pudimos cargar los gestores.'));
        },
      });
  }

  private loadAnnouncements(id: string): void {
    this.announcementsLoading.set(true);

    this.announcements
      .list({ departmentId: id, limit: 6 })
      .pipe(finalize(() => this.announcementsLoading.set(false)))
      .subscribe({
        next: (result) => this.recentAnnouncements.set(result.data),
        error: () => this.recentAnnouncements.set([]),
      });
  }
}

import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Department } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { DepartmentCardComponent } from '../department-card/department-card.component';
import { DepartmentService } from '../department.service';

@Component({
  selector: 'app-departments-list',
  imports: [
    FormsModule,
    RouterLink,
    DepartmentCardComponent,
    PaginationComponent,
    EmptyStateComponent,
  ],
  templateUrl: './departments-list.component.html',
})
export class DepartmentsListComponent implements OnInit {
  private readonly departments = inject(DepartmentService);
  private readonly route = inject(ActivatedRoute);
  readonly auth = inject(AuthService);

  readonly items = signal<Department[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly total = signal(0);
  readonly totalPages = signal(0);
  readonly page = signal(1);
  readonly limit = 9;
  readonly search = signal('');
  readonly includeInactive = signal(false);
  readonly denied = signal(this.route.snapshot.queryParamMap.get('denied') === '1');
  readonly canManage = computed(() => this.auth.hasPermission('departamentos.gestionar'));

  ngOnInit(): void {
    this.load();
  }

  applyFilters(): void {
    this.page.set(1);
    this.load();
  }

  clearFilters(): void {
    this.search.set('');
    this.includeInactive.set(false);
    this.page.set(1);
    this.load();
  }

  goToPage(page: number): void {
    this.page.set(page);
    this.load();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  toggleInactive(): void {
    if (!this.canManage()) {
      this.includeInactive.set(false);
      return;
    }

    this.includeInactive.set(!this.includeInactive());
    this.applyFilters();
  }

  retry(): void {
    this.load();
  }

  dismissDenied(): void {
    this.denied.set(false);
  }

  private load(): void {
    this.loading.set(true);
    this.error.set('');

    this.departments
      .list({
        search: this.search().trim() || undefined,
        includeInactive: this.includeInactive() || undefined,
        page: this.page(),
        limit: this.limit,
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          this.items.set(result.data);
          this.total.set(result.total);
          this.totalPages.set(result.totalPages);
        },
        error: (error: unknown) => {
          this.items.set([]);
          this.total.set(0);
          this.totalPages.set(0);
          this.error.set(
            apiErrorMessage(error, 'No pudimos cargar los departamentos. Intenta de nuevo.'),
          );
        },
      });
  }
}

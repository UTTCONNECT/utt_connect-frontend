import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Announcement, Department, PaginatedResult } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { DepartmentService } from '../../departments/department.service';
import { AnnouncementService } from '../announcement.service';
import { PostCardComponent } from '../post-card/post-card.component';

@Component({
  selector: 'app-posts-feed',
  imports: [FormsModule, RouterLink, PostCardComponent, PaginationComponent, EmptyStateComponent],
  templateUrl: './posts-feed.component.html',
})
export class PostsFeedComponent implements OnInit {
  private readonly announcements = inject(AnnouncementService);
  private readonly departments = inject(DepartmentService);
  readonly auth = inject(AuthService);

  readonly posts = signal<Announcement[]>([]);
  readonly departmentsList = signal<Department[]>([]);
  readonly loading = signal(true);
  readonly loadingDepartments = signal(true);
  readonly error = signal('');
  readonly total = signal(0);
  readonly totalPages = signal(0);
  readonly page = signal(1);
  readonly limit = 9;
  readonly search = signal('');
  readonly departmentId = signal('');
  readonly canPublish = computed(() => this.auth.hasPermission('avisos.crear'));

  ngOnInit(): void {
    this.loadDepartments();
    this.loadPosts();
  }

  applyFilters(): void {
    this.page.set(1);
    this.loadPosts();
  }

  clearFilters(): void {
    this.search.set('');
    this.departmentId.set('');
    this.page.set(1);
    this.loadPosts();
  }

  goToPage(page: number): void {
    this.page.set(page);
    this.loadPosts();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  retry(): void {
    this.loadPosts();
  }

  private loadPosts(): void {
    this.loading.set(true);
    this.error.set('');

    this.announcements
      .list({
        search: this.search().trim() || undefined,
        departmentId: this.departmentId() || undefined,
        page: this.page(),
        limit: this.limit,
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result: PaginatedResult<Announcement>) => {
          this.posts.set(result.data);
          this.total.set(result.total);
          this.totalPages.set(result.totalPages);
          if (result.page !== this.page()) {
            this.page.set(result.page);
          }
        },
        error: (error: unknown) => {
          this.posts.set([]);
          this.total.set(0);
          this.totalPages.set(0);
          this.error.set(apiErrorMessage(error, 'No pudimos cargar el muro. Intenta de nuevo.'));
        },
      });
  }

  private loadDepartments(): void {
    this.loadingDepartments.set(true);

    this.departments
      .list({ limit: 100 })
      .pipe(finalize(() => this.loadingDepartments.set(false)))
      .subscribe({
        next: (result) => this.departmentsList.set(result.data),
        error: () => this.departmentsList.set([]),
      });
  }
}

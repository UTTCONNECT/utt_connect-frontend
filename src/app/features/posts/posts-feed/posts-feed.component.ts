import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Announcement, Department, PaginatedResult } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { ChatService } from '../../../core/services/chat.service';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { IconsModule } from '../../../shared/ui/icons.module';
import { NotificationBellComponent } from '../../../shared/ui/notification-bell/notification-bell.component';
import { PageHeadingComponent } from '../../../shared/ui/page-heading/page-heading.component';
import { DepartmentService } from '../../departments/department.service';
import { AnnouncementService } from '../announcement.service';
import { PostCardComponent } from '../post-card/post-card.component';

type DateFilter = 'recent' | 'month';

@Component({
  selector: 'app-posts-feed',
  imports: [
    FormsModule,
    RouterLink,
    PostCardComponent,
    PaginationComponent,
    PageHeadingComponent,
    NotificationBellComponent,
    IconsModule,
  ],
  templateUrl: './posts-feed.component.html',
})
export class PostsFeedComponent implements OnInit, OnDestroy {
  private readonly announcements = inject(AnnouncementService);
  private readonly departments = inject(DepartmentService);
  private readonly chat = inject(ChatService);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);

  readonly posts = signal<Announcement[]>([]);
  readonly departmentsList = signal<Department[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly total = signal(0);
  readonly totalPages = signal(0);
  readonly page = signal(1);
  readonly limit = 8;
  readonly search = signal('');
  readonly departmentId = signal('');
  readonly dateFilter = signal<DateFilter>('recent');
  readonly actionError = signal('');
  readonly contacting = signal<string | null>(null);

  readonly canPublish = computed(() => !this.auth.isAdmin() && this.auth.hasPermission('avisos.crear'));
  readonly canManage = computed(
    () => !this.auth.isAdmin() && (this.auth.hasPermission('avisos.crear') || this.auth.hasPermission('avisos.moderar')),
  );
  readonly canContact = computed(
    () => this.auth.hasPermission('chat.iniciar') || this.auth.isManager(),
  );

  readonly headings = computed(() => {
    if (this.auth.isAdmin()) {
      return {
        eyebrow: 'Auditoría de contenido',
        title: 'Publicaciones del sistema',
      };
    }
    if (this.auth.isManager()) {
      return {
        eyebrow: 'Gestión departamental',
        title: 'Avisos del departamento',
      };
    }
    return { eyebrow: 'Comunidad UTT', title: 'Muro de avisos' };
  });

  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.loadDepartments();
    this.loadPosts();
  }

  ngOnDestroy(): void {
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
  }

  onSearch(value: string): void {
    this.search.set(value);
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
    this.searchTimer = setTimeout(() => this.applyFilters(), 350);
  }

  onDateChange(value: string): void {
    this.dateFilter.set(value === 'month' ? 'month' : 'recent');
    this.applyFilters();
  }

  selectDepartment(id: string): void {
    this.departmentId.set(id);
    this.applyFilters();
  }

  applyFilters(): void {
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

  contact(post: Announcement): void {
    if (this.contacting()) {
      return;
    }

    this.actionError.set('');
    this.contacting.set(post.id);

    this.chat
      .startConversation({ departmentId: post.departmentId, title: post.title })
      .pipe(finalize(() => this.contacting.set(null)))
      .subscribe({
        next: (conversation) => {
          void this.router.navigate(['/mensajes', conversation.id]);
        },
        error: (error: unknown) => {
          this.actionError.set(
            apiErrorMessage(error, 'No pudimos abrir la conversación con el departamento.'),
          );
        },
      });
  }

  archive(post: Announcement): void {
    const confirmed =
      typeof window === 'undefined' ||
      window.confirm(`¿Archivar el aviso “${post.title}”? Dejará de mostrarse en el muro.`);

    if (!confirmed) {
      return;
    }

    this.actionError.set('');
    this.announcements.remove(post.id).subscribe({
      next: () => this.loadPosts(),
      error: (error: unknown) => {
        this.actionError.set(apiErrorMessage(error, 'No pudimos archivar el aviso.'));
      },
    });
  }

  edit(post: Announcement): void {
    void this.router.navigate(['/muro', post.id, 'editar']);
  }

  private loadPosts(): void {
    this.loading.set(true);
    this.error.set('');

    this.announcements
      .list({
        search: this.search().trim() || undefined,
        departmentId: this.departmentId() || undefined,
        from: this.fromDate(),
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

  private fromDate(): string | undefined {
    if (this.dateFilter() !== 'month') {
      return undefined;
    }

    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    return first.toISOString();
  }

  private loadDepartments(): void {
    this.departments.list({ limit: 100 }).subscribe({
      next: (result) => this.departmentsList.set(result.data),
      error: () => this.departmentsList.set([]),
    });
  }
}

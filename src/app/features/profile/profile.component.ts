import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Announcement } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { apiErrorMessage } from '../../core/utils/api-error.util';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';
import { IconsModule } from '../../shared/ui/icons.module';
import { NotificationBellComponent } from '../../shared/ui/notification-bell/notification-bell.component';
import { PageHeadingComponent } from '../../shared/ui/page-heading/page-heading.component';
import { AnnouncementService } from '../posts/announcement.service';

@Component({
  selector: 'app-profile',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IconsModule,
    TimeAgoPipe,
    PageHeadingComponent,
    NotificationBellComponent,
  ],
  templateUrl: './profile.component.html',
})
export class ProfileComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly announcements = inject(AnnouncementService);
  private readonly formBuilder = inject(FormBuilder);

  readonly user = this.auth.user;
  readonly saving = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly myPosts = signal<Announcement[]>([]);
  readonly postsLoading = signal(true);
  readonly postsError = signal('');
  readonly removingId = signal<string | null>(null);

  readonly initials = computed(() => {
    const source = this.auth.displayName().trim() || this.user()?.email || 'UT';
    return (
      source
        .split(/[\s@.]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase() ?? '')
        .join('') || 'UT'
    );
  });

  readonly form = this.formBuilder.nonNullable.group({
    displayName: [
      this.user()?.displayName ?? '',
      [Validators.required, Validators.minLength(2), Validators.maxLength(160)],
    ],
  });

  ngOnInit(): void {
    if (this.auth.hasPermission('avisos.crear') && !this.auth.isAdmin()) {
      this.loadMyPosts();
      return;
    }

    this.postsLoading.set(false);
  }

  save(): void {
    this.error.set('');
    this.success.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Escribe un nombre válido (mínimo 2 caracteres).');
      return;
    }

    const displayName = this.form.controls.displayName.value.trim();
    this.saving.set(true);

    this.auth
      .updateDisplayName(displayName)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => this.success.set('Tu nombre se actualizó correctamente.'),
        error: (error: unknown) => {
          this.error.set(apiErrorMessage(error, 'No pudimos guardar tu nombre.'));
        },
      });
  }

  remove(post: Announcement): void {
    const confirmed =
      typeof window === 'undefined' ||
      window.confirm(`¿Archivar el aviso “${post.title}”? Dejará de mostrarse en el muro.`);

    if (!confirmed) {
      return;
    }

    this.postsError.set('');
    this.removingId.set(post.id);

    this.announcements
      .remove(post.id)
      .pipe(finalize(() => this.removingId.set(null)))
      .subscribe({
        next: () => {
          this.myPosts.update((posts) => posts.filter((item) => item.id !== post.id));
        },
        error: (error: unknown) => {
          this.postsError.set(apiErrorMessage(error, 'No pudimos archivar el aviso.'));
        },
      });
  }

  private loadMyPosts(): void {
    const userId = this.user()?.id;
    if (!userId) {
      this.postsLoading.set(false);
      return;
    }

    this.postsLoading.set(true);
    this.postsError.set('');

    this.announcements
      .list({ limit: 100 })
      .pipe(finalize(() => this.postsLoading.set(false)))
      .subscribe({
        next: (result) => {
          this.myPosts.set(result.data.filter((post) => post.authorUserId === userId));
        },
        error: (error: unknown) => {
          this.myPosts.set([]);
          this.postsError.set(apiErrorMessage(error, 'No pudimos cargar tus publicaciones.'));
        },
      });
  }
}

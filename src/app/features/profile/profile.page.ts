import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import type { UserProfile } from '../../core/models/auth.models';
import { extractApiError } from '../../core/utils/api-error.util';
import { formatDateTime, formatLongDate } from '../../core/utils/date-format.util';
import { describeRole, describePermission } from '../../core/utils/role-label.util';
import { describeUserStatus } from '../../core/utils/user-status.util';
import { AvatarComponent } from '../../shared/avatar/avatar.component';

@Component({
  selector: 'app-profile-page',
  imports: [ReactiveFormsModule, AvatarComponent],
  templateUrl: './profile.page.html',
  styleUrl: './profile.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly profile = signal<UserProfile | null>(null);
  protected readonly roles = signal<string[]>([]);
  protected readonly permissions = signal<string[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);
  protected readonly saveSuccess = signal<string | null>(null);
  protected readonly loggingOut = signal(false);

  protected readonly nameControl = this.fb.control('', {
    validators: [Validators.required, Validators.minLength(2), Validators.maxLength(160)],
  });

  protected readonly email = computed(() => this.profile()?.email ?? this.auth.user()?.email ?? '');
  protected readonly displayName = computed(
    () =>
      this.profile()?.displayName?.trim() || this.auth.user()?.displayName?.trim() || this.email(),
  );
  protected readonly status = computed(() =>
    describeUserStatus(this.profile()?.statusCode ?? this.auth.user()?.status ?? 'pending'),
  );
  protected readonly roleCodes = computed(() =>
    this.roles().length > 0 ? this.roles() : this.auth.roles(),
  );
  protected readonly roleLabels = computed(() =>
    this.roleCodes().map((role) => describeRole(role)),
  );
  protected readonly permissionCodes = computed(() =>
    this.permissions().length > 0 ? this.permissions() : this.auth.permissions(),
  );
  protected readonly permissionLabels = computed(() =>
    this.permissionCodes().map((permission) => describePermission(permission)),
  );
  protected readonly memberSince = computed(() => formatLongDate(this.profile()?.createdAt));
  protected readonly lastLogin = computed(() => formatDateTime(this.profile()?.lastLoginAt));
  protected readonly verifiedAt = computed(() => formatDateTime(this.profile()?.emailVerifiedAt));
  protected readonly emailVerified = computed(() =>
    Boolean(this.profile()?.emailVerifiedAt ?? this.auth.user()?.emailVerifiedAt),
  );

  ngOnInit(): void {
    void this.loadProfile();
  }

  protected get showNameError(): boolean {
    return this.nameControl.invalid && this.nameControl.touched;
  }

  protected get nameErrorMessage(): string {
    if (this.nameControl.hasError('required')) {
      return 'Escribe tu nombre.';
    }
    if (this.nameControl.hasError('minlength')) {
      return 'Usa al menos 2 caracteres.';
    }
    if (this.nameControl.hasError('maxlength')) {
      return 'El nombre no puede superar 160 caracteres.';
    }
    return 'Revisa tu nombre e inténtalo de nuevo.';
  }

  protected get canSave(): boolean {
    return (
      !this.saving() &&
      this.nameControl.valid &&
      this.nameControl.dirty &&
      this.nameControl.value.trim() !== (this.profile()?.displayName ?? '').trim()
    );
  }

  protected async loadProfile(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const result = await this.auth.getProfile();
      this.profile.set(result.user);
      this.roles.set(result.roles);
      this.permissions.set(result.permissions);
      this.nameControl.setValue(result.user.displayName ?? '');
      this.nameControl.markAsPristine();
      this.nameControl.markAsUntouched();
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        return;
      }
      this.loadError.set(extractApiError(error));
    } finally {
      this.loading.set(false);
    }
  }

  protected async save(event?: Event): Promise<void> {
    event?.preventDefault();
    if (!this.canSave) {
      this.nameControl.markAsTouched();
      return;
    }

    const name = this.nameControl.value.trim();
    this.saving.set(true);
    this.saveError.set(null);
    this.saveSuccess.set(null);

    try {
      const updated = await this.auth.updateDisplayName(name);
      this.profile.set(updated);
      this.nameControl.setValue(updated.displayName ?? '');
      this.nameControl.markAsPristine();
      this.saveSuccess.set('Tu nombre se actualizó correctamente.');
    } catch (error) {
      this.saveError.set(
        extractApiError(error, 'No pudimos guardar los cambios. Inténtalo de nuevo.'),
      );
    } finally {
      this.saving.set(false);
    }
  }

  protected resetName(): void {
    this.nameControl.setValue(this.profile()?.displayName ?? '');
    this.nameControl.markAsPristine();
    this.nameControl.markAsUntouched();
    this.saveError.set(null);
    this.saveSuccess.set(null);
  }

  protected async logout(): Promise<void> {
    if (this.loggingOut()) {
      return;
    }
    this.loggingOut.set(true);
    try {
      await this.auth.logout();
      await this.router.navigateByUrl('/login', { replaceUrl: true });
    } finally {
      this.loggingOut.set(false);
    }
  }
}

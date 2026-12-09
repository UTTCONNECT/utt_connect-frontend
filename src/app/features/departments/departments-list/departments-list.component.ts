import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Department } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import { IconsModule } from '../../../shared/ui/icons.module';
import { PageHeadingComponent } from '../../../shared/ui/page-heading/page-heading.component';
import { DepartmentService } from '../department.service';

const URL_PATTERN = /^https?:\/\/\S+$/i;

@Component({
  selector: 'app-departments-list',
  imports: [ReactiveFormsModule, RouterLink, IconsModule, PageHeadingComponent],
  templateUrl: './departments-list.component.html',
})
export class DepartmentsListComponent implements OnInit {
  private readonly departments = inject(DepartmentService);
  private readonly formBuilder = inject(FormBuilder);
  readonly auth = inject(AuthService);

  readonly items = signal<Department[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly search = signal('');
  readonly modalOpen = signal(false);
  readonly editing = signal<Department | null>(null);
  readonly submitting = signal(false);
  readonly formError = signal('');
  readonly removingId = signal<string | null>(null);
  readonly canManage = computed(() => this.auth.hasPermission('departamentos.gestionar'));

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    if (!term) {
      return this.items();
    }

    return this.items().filter(
      (item) =>
        item.name.toLowerCase().includes(term) || item.description.toLowerCase().includes(term),
    );
  });

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    description: ['', [Validators.maxLength(500)]],
    logoUrl: ['', [Validators.pattern(URL_PATTERN), Validators.maxLength(2048)]],
    contactEmail: ['', [Validators.email, Validators.maxLength(320)]],
    isActive: [true],
  });

  ngOnInit(): void {
    this.load();
  }

  openCreate(): void {
    this.editing.set(null);
    this.formError.set('');
    this.form.reset({
      name: '',
      description: '',
      logoUrl: '',
      contactEmail: '',
      isActive: true,
    });
    this.modalOpen.set(true);
  }

  openEdit(department: Department): void {
    this.editing.set(department);
    this.formError.set('');
    this.form.reset({
      name: department.name,
      description: department.description ?? '',
      logoUrl: department.logoUrl ?? '',
      contactEmail: department.contactEmail ?? '',
      isActive: department.isActive,
    });
    this.modalOpen.set(true);
  }

  closeModal(): void {
    if (this.submitting()) {
      return;
    }
    this.modalOpen.set(false);
    this.editing.set(null);
  }

  submit(): void {
    this.formError.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.formError.set('Revisa los campos marcados antes de continuar.');
      return;
    }

    const raw = this.form.getRawValue();
    const payload = {
      name: raw.name.trim(),
      description: raw.description.trim(),
      logoUrl: raw.logoUrl.trim() || undefined,
      contactEmail: raw.contactEmail.trim() || undefined,
      isActive: raw.isActive,
    };

    this.submitting.set(true);
    const editing = this.editing();
    const request = editing
      ? this.departments.update(editing.id, payload)
      : this.departments.create(payload);

    request.pipe(finalize(() => this.submitting.set(false))).subscribe({
      next: () => {
        this.modalOpen.set(false);
        this.editing.set(null);
        this.load();
      },
      error: (error: unknown) => {
        this.formError.set(
          apiErrorMessage(
            error,
            editing ? 'No pudimos guardar los cambios.' : 'No pudimos crear el departamento.',
          ),
        );
      },
    });
  }

  remove(department: Department): void {
    const confirmed =
      typeof window === 'undefined' ||
      window.confirm(
        `¿Archivar el departamento ${department.name}? Dejará de aparecer en el directorio.`,
      );

    if (!confirmed) {
      return;
    }

    this.error.set('');
    this.removingId.set(department.id);

    this.departments
      .remove(department.id)
      .pipe(finalize(() => this.removingId.set(null)))
      .subscribe({
        next: () => this.load(),
        error: (error: unknown) => {
          this.error.set(apiErrorMessage(error, 'No pudimos archivar el departamento.'));
        },
      });
  }

  initials(department: Department): string {
    return (
      department.name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase() ?? '')
        .join('') || 'UTT'
    );
  }

  private load(): void {
    this.loading.set(true);
    this.error.set('');

    this.departments
      .list({ limit: 100, includeInactive: this.canManage() || undefined })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => this.items.set(result.data),
        error: (error: unknown) => {
          this.items.set([]);
          this.error.set(
            apiErrorMessage(error, 'No pudimos cargar los departamentos. Intenta de nuevo.'),
          );
        },
      });
  }
}

import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { DepartmentPayload } from '../../../core/models';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import { IconsModule } from '../../../shared/ui/icons.module';
import { PageHeadingComponent } from '../../../shared/ui/page-heading/page-heading.component';
import { DepartmentService } from '../department.service';

const URL_PATTERN = /^https?:\/\/\S+$/i;

@Component({
  selector: 'app-department-form',
  imports: [ReactiveFormsModule, RouterLink, IconsModule, PageHeadingComponent],
  templateUrl: './department-form.component.html',
})
export class DepartmentFormComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly departments = inject(DepartmentService);

  readonly departmentId = this.route.snapshot.paramMap.get('id');
  readonly isEdit = Boolean(this.departmentId);
  readonly loading = signal(this.isEdit);
  readonly submitting = signal(false);
  readonly error = signal('');

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    description: ['', [Validators.maxLength(500)]],
    logoUrl: ['', [Validators.pattern(URL_PATTERN), Validators.maxLength(2048)]],
    contactEmail: ['', [Validators.email, Validators.maxLength(320)]],
    isActive: [true],
  });

  ngOnInit(): void {
    if (!this.departmentId) {
      return;
    }

    this.loading.set(true);

    this.departments
      .get(this.departmentId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (department) => {
          this.form.patchValue({
            name: department.name,
            description: department.description,
            logoUrl: department.logoUrl ?? '',
            contactEmail: department.contactEmail ?? '',
            isActive: department.isActive,
          });
        },
        error: (error: unknown) => {
          this.error.set(apiErrorMessage(error, 'No pudimos cargar el departamento.'));
        },
      });
  }

  submit(): void {
    this.error.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Revisa los campos marcados antes de continuar.');
      return;
    }

    const raw = this.form.getRawValue();
    const payload: DepartmentPayload = {
      name: raw.name.trim(),
      description: raw.description.trim(),
      logoUrl: raw.logoUrl.trim() || undefined,
      contactEmail: raw.contactEmail.trim() || undefined,
      isActive: raw.isActive,
    };

    this.submitting.set(true);

    const request =
      this.isEdit && this.departmentId
        ? this.departments.update(this.departmentId, payload)
        : this.departments.create(payload);

    request.pipe(finalize(() => this.submitting.set(false))).subscribe({
      next: (department) => {
        void this.router.navigate(['/departamentos', department.id], {
          replaceUrl: true,
        });
      },
      error: (error: unknown) => {
        this.error.set(
          apiErrorMessage(
            error,
            this.isEdit
              ? 'No pudimos guardar los cambios del departamento.'
              : 'No pudimos crear el departamento.',
          ),
        );
      },
    });
  }
}

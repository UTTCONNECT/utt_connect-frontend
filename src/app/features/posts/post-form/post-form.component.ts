import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import {
  Announcement,
  AnnouncementPayload,
  Department,
  MAX_ATTACHMENT_BYTES,
} from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import { environment } from '../../../../environments/environment';
import { IconsModule } from '../../../shared/ui/icons.module';
import { PageHeadingComponent } from '../../../shared/ui/page-heading/page-heading.component';
import { DepartmentService } from '../../departments/department.service';
import { AnnouncementService } from '../announcement.service';

interface AttachmentFormControls {
  url: FormControl<string>;
  name: FormControl<string>;
  sizeMb: FormControl<number | null>;
}

type AttachmentFormGroup = FormGroup<AttachmentFormControls>;

const URL_PATTERN = /^https?:\/\/\S+$/i;

@Component({
  selector: 'app-post-form',
  imports: [ReactiveFormsModule, RouterLink, PageHeadingComponent, IconsModule],
  templateUrl: './post-form.component.html',
})
export class PostFormComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly announcements = inject(AnnouncementService);
  private readonly departments = inject(DepartmentService);
  private readonly http = inject(HttpClient);
  readonly auth = inject(AuthService);

  readonly announcementId = this.route.snapshot.paramMap.get('id');
  readonly isEdit = Boolean(this.announcementId);
  readonly loading = signal(this.isEdit);
  readonly submitting = signal(false);
  readonly error = signal('');
  readonly departmentsList = signal<Department[]>([]);
  readonly post = signal<Announcement | null>(null);
  readonly maxAttachmentMb = MAX_ATTACHMENT_BYTES / 1024 / 1024;
  readonly lockedDepartment = signal<Department | null>(null);
  readonly savedId = signal<string | null>(null);
  readonly uploading = signal(false);

  readonly form = this.formBuilder.nonNullable.group({
    departmentId: ['', [Validators.required]],
    title: ['', [Validators.required, Validators.maxLength(200)]],
    body: ['', [Validators.required, Validators.maxLength(20_000)]],
    attachments: this.formBuilder.array<AttachmentFormGroup>([]),
  });

  readonly attachments = this.form.controls.attachments;
  readonly canEdit = computed(() => {
    if (!this.isEdit) {
      return true;
    }

    const post = this.post();
    const user = this.auth.user();
    if (!post || !user) {
      return false;
    }

    return post.authorUserId === user.id || this.auth.hasPermission('avisos.moderar');
  });

  ngOnInit(): void {
    this.loadDepartments();
    if (this.announcementId) {
      this.loadAnnouncement(this.announcementId);
    }
  }

  addAttachment(): void {
    // kept for compatibility
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    if (files.length === 0) return;
    this.uploading.set(true);
    this.error.set('');
    // upload sequentially
    const next = (i: number) => {
      if (i >= files.length) { this.uploading.set(false); input.value=''; return; }
      const fd = new FormData();
      fd.append('file', files[i]);
      this.http.post<{url:string; name:string; size:number}>(`${environment.apiUrl}/uploads`, fd).subscribe({
        next: (res) => {
          this.attachments.push(this.formBuilder.group<AttachmentFormControls>({
            url: this.formBuilder.nonNullable.control(res.url, [Validators.required, Validators.pattern(URL_PATTERN), Validators.maxLength(2048)]),
            name: this.formBuilder.nonNullable.control(res.name ?? files[i].name, [Validators.maxLength(255)]),
            sizeMb: this.formBuilder.control<number | null>(res.size ? Number((res.size/1024/1024).toFixed(2)) : null, [Validators.min(0.01), Validators.max(this.maxAttachmentMb)]),
          }));
          next(i+1);
        },
        error: () => { this.error.set('No se pudo subir uno de los archivos.'); this.uploading.set(false); input.value=''; }
      });
    };
    next(0);
  }

  removeAttachment(index: number): void {
    this.attachments.removeAt(index);
  }

  submit(): void {
    this.error.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Revisa los campos marcados antes de continuar.');
      return;
    }

    const raw = this.form.getRawValue();
    const attachments = raw.attachments.map((attachment) => ({
      url: attachment.url.trim(),
      name: attachment.name.trim() || undefined,
      size: attachment.sizeMb !== null ? Math.round(attachment.sizeMb * 1024 * 1024) : undefined,
    }));

    const payload: AnnouncementPayload = {
      departmentId: raw.departmentId,
      title: raw.title.trim(),
      body: raw.body.trim(),
      attachments,
    };

    this.submitting.set(true);

    const request =
      this.isEdit && this.announcementId
        ? this.announcements.update(this.announcementId, payload)
        : this.announcements.create(payload);

    request.pipe(finalize(() => this.submitting.set(false))).subscribe({
      next: (saved) => {
        if (this.isEdit) {
          void this.router.navigate(['/muro', saved.id], { replaceUrl: true });
          return;
        }
        this.savedId.set(saved.id);
      },
      error: (error: unknown) => {
        this.error.set(
          apiErrorMessage(
            error,
            this.isEdit
              ? 'No pudimos guardar los cambios del aviso.'
              : 'No pudimos publicar el aviso.',
          ),
        );
      },
    });
  }

  private loadAnnouncement(id: string): void {
    this.loading.set(true);

    this.announcements
      .get(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (post) => {
          this.post.set(post);

          const user = this.auth.user();
          if (
            !user ||
            (post.authorUserId !== user.id && !this.auth.hasPermission('avisos.moderar'))
          ) {
            this.error.set('No tienes permiso para editar este aviso.');
            return;
          }

          this.form.patchValue({
            departmentId: post.departmentId,
            title: post.title,
            body: post.body,
          });

          this.attachments.clear();
          for (const attachment of post.attachments ?? []) {
            this.attachments.push(
              this.formBuilder.group<AttachmentFormControls>({
                url: this.formBuilder.nonNullable.control(attachment.url, [
                  Validators.required,
                  Validators.pattern(URL_PATTERN),
                  Validators.maxLength(2048),
                ]),
                name: this.formBuilder.nonNullable.control(attachment.name ?? '', [
                  Validators.maxLength(255),
                ]),
                sizeMb: this.formBuilder.control<number | null>(
                  attachment.size ? Number((attachment.size / 1024 / 1024).toFixed(2)) : null,
                  [Validators.min(0.01), Validators.max(this.maxAttachmentMb)],
                ),
              }),
            );
          }
        },
        error: (error: unknown) => {
          this.error.set(apiErrorMessage(error, 'No pudimos cargar el aviso a editar.'));
        },
      });
  }

  private loadDepartments(): void {
    const isDeptUser = this.auth.hasRole('departamento') && !this.auth.isAdmin();
    if (isDeptUser) {
      this.departments.listMine().subscribe({
        next: (items) => {
          this.departmentsList.set(items);
          if (items.length === 1) {
            this.lockedDepartment.set(items[0]);
            this.form.controls.departmentId.setValue(items[0].id);
          }
        },
        error: () => this.departmentsList.set([]),
      });
      return;
    }

    this.departments.list({ limit: 100, includeInactive: true }).subscribe({
      next: (result) => this.departmentsList.set(result.data),
      error: () => this.departmentsList.set([]),
    });
  }
}

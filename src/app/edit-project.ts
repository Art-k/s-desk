import {ChangeDetectionStrategy, Component, inject, signal, OnInit} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {ProjectService} from './project';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';

@Component({
  selector: 'app-edit-project',
  imports: [ReactiveFormsModule, MatIconModule, RouterLink],
  template: `
    <div class="p-8 lg:p-12 max-w-3xl mx-auto">
      <div class="mb-8">
        <a routerLink="/admin/projects" class="inline-flex items-center gap-2 text-stone-500 hover:text-stone-900 mb-4 transition-colors">
          <mat-icon class="text-lg">arrow_back</mat-icon>
          <span class="text-sm font-medium">Назад до списку</span>
        </a>
        <h1 class="text-3xl font-sans font-medium tracking-tight text-stone-900 mb-2">Редагувати проект</h1>
        <p class="text-stone-500 text-sm">Оновіть інформацію про проект системи s-desk</p>
      </div>

      <div class="bg-white p-8 rounded-2xl border border-black/5 shadow-sm">
        @if (fetching()) {
          <div class="flex justify-center py-12">
            <mat-icon class="animate-spin text-stone-300">refresh</mat-icon>
          </div>
        } @else {
          <form [formGroup]="projectForm" (ngSubmit)="onSubmit()" class="space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="edit-code" class="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Код проекту</label>
                <input
                  id="edit-code"
                  type="text"
                  formControlName="code"
                  placeholder="Напр. HR, IT, OPS"
                  class="w-full px-4 h-11 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all"
                />
                @if (projectForm.get('code')?.touched && projectForm.get('code')?.invalid) {
                  <p class="mt-2 text-xs text-red-500">Код обов'язковий.</p>
                }
              </div>
              
              <div>
                <label for="edit-name" class="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Назва проекту</label>
                <input
                  id="edit-name"
                  type="text"
                  formControlName="name"
                  placeholder="Назва проекту"
                  class="w-full px-4 h-11 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all"
                />
                @if (projectForm.get('name')?.touched && projectForm.get('name')?.invalid) {
                  <p class="mt-2 text-xs text-red-500">Назва обов'язкова.</p>
                }
              </div>
            </div>

            @if (error()) {
              <div class="p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3">
                <mat-icon class="text-red-500 text-lg">error_outline</mat-icon>
                <p class="text-xs text-red-700 leading-relaxed">{{ error() }}</p>
              </div>
            }

            <div class="pt-4 flex justify-end gap-3">
              <button
                type="button"
                routerLink="/admin/projects"
                class="px-6 h-11 text-stone-500 hover:text-stone-900 transition-colors"
              >
                Скасувати
              </button>
              <button
                type="submit"
                [disabled]="projectForm.invalid || loading()"
                class="px-8 h-11 bg-stone-900 text-white rounded-xl font-medium hover:bg-stone-800 disabled:opacity-50 transition-all flex items-center gap-2"
              >
                @if (loading()) {
                  <mat-icon class="animate-spin text-sm">refresh</mat-icon>
                }
                <span>Зберегти зміни</span>
              </button>
            </div>
          </form>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditProject implements OnInit {
  private projectService = inject(ProjectService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  projectId: string | null = null;
  fetching = signal(true);
  loading = signal(false);
  error = signal<string | null>(null);

  projectForm = new FormGroup({
    code: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    name: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
  });

  ngOnInit() {
    this.projectId = this.route.snapshot.paramMap.get('id');
    if (this.projectId) {
      this.loadProject(this.projectId);
    } else {
      this.router.navigate(['/admin/projects']);
    }
  }

  loadProject(id: string) {
    this.projectService.getProject(id).subscribe({
      next: (res) => {
        this.projectForm.patchValue({
          code: res.data.code,
          name: res.data.name
        });
        this.fetching.set(false);
      },
      error: () => {
        this.error.set('Не вдалося завантажити дані проекту.');
        this.fetching.set(false);
      }
    });
  }

  onSubmit() {
    if (this.projectForm.invalid || !this.projectId) return;

    this.loading.set(true);
    this.error.set(null);
    const val = this.projectForm.getRawValue();

    this.projectService.updateProject(this.projectId, val).subscribe({
      next: () => {
        this.router.navigate(['/admin/projects']);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Не вдалося оновити проект.');
        this.loading.set(false);
      }
    });
  }
}

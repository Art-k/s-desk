import {ChangeDetectionStrategy, Component, inject, signal, OnInit} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {UserAdminService} from './user-admin';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';

@Component({
  selector: 'app-edit-user',
  imports: [ReactiveFormsModule, MatIconModule, RouterLink],
  template: `
    <div class="p-8 lg:p-12 max-w-3xl mx-auto">
      <div class="mb-8">
        <a routerLink="/admin/users" class="inline-flex items-center gap-2 text-stone-500 hover:text-stone-900 mb-4 transition-colors">
          <mat-icon class="text-lg">arrow_back</mat-icon>
          <span class="text-sm font-medium">Назад до списку</span>
        </a>
        <h1 class="text-3xl font-sans font-medium tracking-tight text-stone-900 mb-2">Редагувати користувача</h1>
        <p class="text-stone-500 text-sm">Оновіть інформацію про користувача системи s-desk</p>
      </div>

      <div class="bg-white p-8 rounded-2xl border border-black/5 shadow-sm">
        @if (fetching()) {
          <div class="flex justify-center py-12">
            <mat-icon class="animate-spin text-stone-300">refresh</mat-icon>
          </div>
        } @else {
          <form [formGroup]="userForm" (ngSubmit)="onSubmit()" class="space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="md:col-span-2 opacity-60">
                <label for="edit-email" class="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Email Address</label>
                <input
                  id="edit-email"
                  type="email"
                  formControlName="email"
                  readonly
                  class="w-full px-4 h-11 bg-stone-50 border border-stone-200 rounded-xl outline-none transition-all cursor-not-allowed"
                />
              </div>
              
              <div>
                <label for="edit-name" class="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Full Name</label>
                <input
                  id="edit-name"
                  type="text"
                  formControlName="name"
                  placeholder="Ім'я Прізвище"
                  class="w-full px-4 h-11 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all"
                />
                @if (userForm.get('name')?.touched && userForm.get('name')?.invalid) {
                  <p class="mt-2 text-xs text-red-500">Ім'я обов'язкове.</p>
                }
              </div>

              <div>
                <label for="edit-role" class="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Role</label>
                <select
                  id="edit-role"
                  formControlName="role"
                  class="w-full px-4 h-11 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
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
                routerLink="/admin/users"
                class="px-6 h-11 text-stone-500 hover:text-stone-900 transition-colors"
              >
                Скасувати
              </button>
              <button
                type="submit"
                [disabled]="userForm.invalid || loading()"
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
export class EditUser implements OnInit {
  private userAdminService = inject(UserAdminService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  userId: string | null = null;
  fetching = signal(true);
  loading = signal(false);
  error = signal<string | null>(null);

  userForm = new FormGroup({
    email: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.email]}),
    name: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    role: new FormControl('user', {nonNullable: true, validators: [Validators.required]}),
  });

  ngOnInit() {
    this.userId = this.route.snapshot.paramMap.get('id');
    if (this.userId) {
      this.loadUser(this.userId);
    } else {
      this.router.navigate(['/admin/users']);
    }
  }

  loadUser(id: string) {
    this.userAdminService.getUser(id).subscribe({
      next: (res) => {
        this.userForm.patchValue({
          email: res.data.email,
          name: res.data.name,
          role: res.data.role
        });
        this.fetching.set(false);
      },
      error: () => {
        this.error.set('Не вдалося завантажити дані користувача.');
        this.fetching.set(false);
      }
    });
  }

  onSubmit() {
    if (this.userForm.invalid || !this.userId) return;

    this.loading.set(true);
    this.error.set(null);
    const val = this.userForm.getRawValue();

    this.userAdminService.updateUser(this.userId, {
      name: val.name,
      role: val.role as 'user' | 'admin'
    }).subscribe({
      next: () => {
        this.router.navigate(['/admin/users']);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Не вдалося оновити користувача.');
        this.loading.set(false);
      }
    });
  }
}

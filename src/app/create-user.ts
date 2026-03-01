import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {UserAdminService} from './user-admin';
import {Router, RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';

@Component({
  selector: 'app-create-user',
  imports: [ReactiveFormsModule, MatIconModule, RouterLink],
  template: `
    <div class="p-8 lg:p-12 max-w-3xl mx-auto">
      <div class="mb-8">
        <a routerLink="/admin/users" class="inline-flex items-center gap-2 text-stone-500 hover:text-stone-900 mb-4 transition-colors">
          <mat-icon class="text-lg">arrow_back</mat-icon>
          <span class="text-sm font-medium">Назад до списку</span>
        </a>
        <h1 class="text-3xl font-sans font-medium tracking-tight text-stone-900 mb-2">Новий користувач</h1>
        <p class="text-stone-500 text-sm">Створіть новий обліковий запис для доступу до системи s-desk</p>
      </div>

      <div class="bg-white p-8 rounded-2xl border border-black/5 shadow-sm">
        <form [formGroup]="userForm" (ngSubmit)="onSubmit()" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="md:col-span-2">
              <label for="create-email" class="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Email Address</label>
              <input
                id="create-email"
                type="email"
                formControlName="email"
                placeholder="user@example.com"
                class="w-full px-4 h-11 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all"
              />
              @if (userForm.get('email')?.touched && userForm.get('email')?.invalid) {
                <p class="mt-2 text-xs text-red-500">Введіть коректний email.</p>
              }
            </div>
            
            <div>
              <label for="create-name" class="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Full Name</label>
              <input
                id="create-name"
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
              <label for="create-role" class="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Role</label>
              <select
                id="create-role"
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
              <span>Створити користувача</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateUser {
  private userAdminService = inject(UserAdminService);
  private router = inject(Router);

  loading = signal(false);
  error = signal<string | null>(null);

  userForm = new FormGroup({
    email: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.email]}),
    name: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    role: new FormControl('user', {nonNullable: true, validators: [Validators.required]}),
  });

  onSubmit() {
    if (this.userForm.invalid) return;

    this.loading.set(true);
    this.error.set(null);
    const val = this.userForm.getRawValue();

    this.userAdminService.createUser(val).subscribe({
      next: () => {
        this.router.navigate(['/admin/users']);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Не вдалося створити користувача.');
        this.loading.set(false);
      }
    });
  }
}

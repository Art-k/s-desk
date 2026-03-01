import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {AuthService} from './auth';
import {MatIconModule} from '@angular/material/icon';

@Component({
  selector: 'app-dashboard',
  imports: [MatIconModule],
  template: `
    <div class="p-8 lg:p-12 max-w-7xl mx-auto">
      <header class="mb-12">
        <h2 class="text-4xl font-sans font-medium tracking-tight text-stone-900 mb-4 italic serif">
          Welcome back, {{ user()?.name }}
        </h2>
        <p class="text-stone-500 max-w-2xl">
          You have successfully authenticated using our OTP system. This is your secure dashboard where you can manage your account and view your data.
        </p>
      </header>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-black/5 hover:shadow-md transition-shadow">
          <div class="w-10 h-10 bg-stone-100 rounded-xl flex items-center justify-center mb-4">
            <mat-icon class="text-stone-900">person</mat-icon>
          </div>
          <h3 class="font-medium text-stone-900 mb-1">Profile Info</h3>
          <p class="text-sm text-stone-500 mb-4">View and edit your personal details.</p>
          <div class="space-y-2">
            <div class="flex justify-between text-xs">
              <span class="text-stone-400">Role</span>
              <span class="text-stone-900 font-mono">{{ user()?.role }}</span>
            </div>
            <div class="flex justify-between text-xs">
              <span class="text-stone-400">ID</span>
              <span class="text-stone-900 font-mono">{{ user()?.id?.substring(0, 8) }}...</span>
            </div>
          </div>
        </div>

        <div class="bg-white p-6 rounded-2xl shadow-sm border border-black/5 hover:shadow-md transition-shadow">
          <div class="w-10 h-10 bg-stone-100 rounded-xl flex items-center justify-center mb-4">
            <mat-icon class="text-stone-900">security</mat-icon>
          </div>
          <h3 class="font-medium text-stone-900 mb-1">Security</h3>
          <p class="text-sm text-stone-500 mb-4">Manage your authentication settings.</p>
          <button class="text-xs font-semibold uppercase tracking-wider text-stone-900 hover:underline">
            View Logs
          </button>
        </div>

        <div class="bg-white p-6 rounded-2xl shadow-sm border border-black/5 hover:shadow-md transition-shadow">
          <div class="w-10 h-10 bg-stone-100 rounded-xl flex items-center justify-center mb-4">
            <mat-icon class="text-stone-900">settings</mat-icon>
          </div>
          <h3 class="font-medium text-stone-900 mb-1">Settings</h3>
          <p class="text-sm text-stone-500 mb-4">Configure application preferences.</p>
          <button class="text-xs font-semibold uppercase tracking-wider text-stone-900 hover:underline">
            Open Settings
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .serif { font-family: 'Georgia', serif; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  private authService = inject(AuthService);

  user = this.authService.currentUser;
}

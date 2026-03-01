import {ChangeDetectionStrategy, Component, inject, computed} from '@angular/core';
import {Router, RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';
import {AuthService} from './auth';
import {MatIconModule} from '@angular/material/icon';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule],
  template: `
    <div class="flex h-screen bg-stone-50 overflow-hidden">
      <!-- Sidebar -->
      <aside class="w-64 bg-white border-r border-black/5 flex flex-col shrink-0">
        <div class="p-6 flex items-center gap-3 border-b border-black/5">
          <div class="w-8 h-8 bg-stone-900 rounded-lg flex items-center justify-center">
            <mat-icon class="text-white text-sm">bolt</mat-icon>
          </div>
          <span class="font-sans font-semibold tracking-tight text-stone-900">s-desk</span>
        </div>

        <nav class="flex-1 p-4 space-y-1 overflow-y-auto">
          <a
            routerLink="/dashboard"
            routerLinkActive="bg-stone-100 text-stone-900"
            class="flex items-center gap-3 px-3 py-2 rounded-xl text-stone-500 hover:bg-stone-50 hover:text-stone-900 transition-all group"
          >
            <mat-icon class="text-lg group-hover:scale-110 transition-transform">dashboard</mat-icon>
            <span class="text-sm font-medium">Дашборд</span>
          </a>

          <a
            routerLink="/requests"
            routerLinkActive="bg-stone-100 text-stone-900"
            class="flex items-center gap-3 px-3 py-2 rounded-xl text-stone-500 hover:bg-stone-50 hover:text-stone-900 transition-all group"
          >
            <mat-icon class="text-lg group-hover:scale-110 transition-transform">list_alt</mat-icon>
            <span class="text-sm font-medium">Звернення</span>
          </a>

          <a
            routerLink="/requests/create"
            routerLinkActive="bg-stone-100 text-stone-900"
            class="flex items-center gap-3 px-3 py-2 rounded-xl text-stone-500 hover:bg-stone-50 hover:text-stone-900 transition-all group"
          >
            <mat-icon class="text-lg group-hover:scale-110 transition-transform">add_circle_outline</mat-icon>
            <span class="text-sm font-medium">Створити звернення</span>
          </a>

          @if (isAdmin()) {
            <div class="pt-4 pb-2 px-3">
              <span class="text-[10px] font-bold uppercase tracking-widest text-stone-400">Адміністрування</span>
            </div>
            <a
              routerLink="/admin/projects"
              routerLinkActive="bg-stone-100 text-stone-900"
              class="flex items-center gap-3 px-3 py-2 rounded-xl text-stone-500 hover:bg-stone-50 hover:text-stone-900 transition-all group"
            >
              <mat-icon class="text-lg group-hover:scale-110 transition-transform">folder_special</mat-icon>
              <span class="text-sm font-medium">Проекти</span>
            </a>
            <a
              routerLink="/admin/users"
              routerLinkActive="bg-stone-100 text-stone-900"
              class="flex items-center gap-3 px-3 py-2 rounded-xl text-stone-500 hover:bg-stone-50 hover:text-stone-900 transition-all group"
            >
              <mat-icon class="text-lg group-hover:scale-110 transition-transform">admin_panel_settings</mat-icon>
              <span class="text-sm font-medium">Користувачі</span>
            </a>
          }
        </nav>

        <!-- Bottom section -->
        <div class="p-4 border-t border-black/5 space-y-1">
          <a
            routerLink="/profile"
            routerLinkActive="bg-stone-100 text-stone-900"
            class="flex items-center gap-3 px-3 py-2 rounded-xl text-stone-500 hover:bg-stone-50 hover:text-stone-900 transition-all group"
          >
            <mat-icon class="text-lg group-hover:scale-110 transition-transform">account_circle</mat-icon>
            <div class="flex flex-col overflow-hidden">
              <span class="text-sm font-medium truncate">{{ user()?.name }}</span>
              <span class="text-[10px] text-stone-400 truncate">{{ user()?.email }}</span>
            </div>
          </a>

          <button
            (click)="logout()"
            class="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-red-500 hover:bg-red-50 transition-all group"
          >
            <mat-icon class="text-lg group-hover:translate-x-1 transition-transform">logout</mat-icon>
            <span class="text-sm font-medium">Вихід</span>
          </button>
        </div>
      </aside>

      <!-- Content -->
      <main class="flex-1 overflow-y-auto relative">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayout {
  private authService = inject(AuthService);
  private router = inject(Router);

  user = this.authService.currentUser;
  isAdmin = computed(() => this.user()?.role === 'admin');

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}

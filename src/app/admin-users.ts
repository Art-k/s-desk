import {ChangeDetectionStrategy, Component, inject, signal, OnInit} from '@angular/core';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {UserAdminService, AdminUser, UserHistoryItem} from './user-admin';
import {ProjectService, Project} from './project';
import {MatIconModule} from '@angular/material/icon';
import {CommonModule} from '@angular/common';
import {RouterLink, Router} from '@angular/router';
import {ActionSplitButton, ActionItem} from './action-split-button';

@Component({
  selector: 'app-admin-users',
  imports: [ReactiveFormsModule, MatIconModule, CommonModule, RouterLink, ActionSplitButton],
  template: `
    <div class="p-8 lg:p-12 max-w-7xl mx-auto">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 class="text-3xl font-sans font-medium tracking-tight text-stone-900 mb-2">Керування користувачами</h1>
          <p class="text-stone-500 text-sm">Створення та налаштування доступів користувачів</p>
        </div>
        <button
          routerLink="/admin/users/create"
          class="flex items-center gap-2 px-4 py-2 bg-stone-900 text-white rounded-xl font-medium hover:bg-stone-800 transition-all self-start"
        >
          <mat-icon>person_add</mat-icon>
          <span>Новий користувач</span>
        </button>
      </div>

      <!-- Search & Filters -->
      <div class="mb-6 flex flex-col md:flex-row gap-4 items-end">
        <div class="relative flex-1">
          <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400">
            <mat-icon class="text-lg">search</mat-icon>
          </span>
          <input
            type="text"
            [formControl]="searchControl"
            placeholder="Пошук за ім'ям або email..."
            class="w-full pl-10 pr-4 h-11 bg-white border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all text-sm"
          />
        </div>
        <div class="flex gap-2">
          <select 
            [formControl]="sortControl"
            class="px-4 h-11 bg-white border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all text-sm min-w-[160px]"
          >
            <option value="created_at">Дата створення</option>
            <option value="name">Ім'я</option>
            <option value="email">Email</option>
            <option value="role">Роль</option>
            <option value="last_active_at">Остання активність</option>
          </select>
          <button 
            (click)="toggleOrder()"
            class="w-11 h-11 flex items-center justify-center bg-white border border-stone-200 rounded-xl hover:bg-stone-50 transition-all"
          >
            <mat-icon class="text-stone-500">{{ order() === 'ASC' ? 'arrow_upward' : 'arrow_downward' }}</mat-icon>
          </button>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-black/5 overflow-hidden shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="border-b border-black/5 bg-stone-50/50">
                <th class="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">Користувач</th>
                <th class="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">Роль</th>
                <th class="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">Статус</th>
                <th class="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">Активність</th>
                <th class="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500 text-right">Дії</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-black/5">
              @for (user of users(); track user.id) {
                <tr class="hover:bg-stone-50/50 transition-colors">
                  <td class="px-6 py-4">
                    <div class="flex flex-col">
                      <span class="text-sm font-medium text-stone-900">{{ user.name }}</span>
                      <span class="text-xs text-stone-400">{{ user.email }}</span>
                    </div>
                  </td>
                  <td class="px-6 py-4">
                    <span 
                      class="px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider"
                      [class.bg-stone-900]="user.role === 'admin'"
                      [class.text-white]="user.role === 'admin'"
                      [class.bg-stone-100]="user.role === 'user'"
                      [class.text-stone-600]="user.role === 'user'"
                    >
                      {{ user.role }}
                    </span>
                  </td>
                  <td class="px-6 py-4">
                    <span
                      class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium"
                      [class.bg-emerald-50]="user.active"
                      [class.text-emerald-700]="user.active"
                      [class.bg-stone-100]="!user.active"
                      [class.text-stone-500]="!user.active"
                    >
                      <span class="w-1.5 h-1.5 rounded-full" [class.bg-emerald-500]="user.active" [class.bg-stone-400]="!user.active"></span>
                      {{ user.active ? 'Активний' : 'Деактивований' }}
                    </span>
                  </td>
                  <td class="px-6 py-4">
                    <div class="flex flex-col">
                      <span class="text-xs text-stone-500">
                        {{ user.last_active_at ? (user.last_active_at | date:'dd.MM.yyyy HH:mm') : 'Ніколи' }}
                      </span>
                      <span class="text-[10px] text-stone-400">Створено: {{ user.created_at | date:'dd.MM.yyyy' }}</span>
                    </div>
                  </td>
                  <td class="px-6 py-4 text-right">
                    <div class="flex justify-end">
                      <app-action-split-button [actions]="getUserActions(user)"></app-action-split-button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="px-6 py-12 text-center text-stone-500 italic">
                    Користувачів не знайдено
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="px-6 py-4 bg-stone-50/50 border-t border-black/5 flex items-center justify-between">
          <span class="text-xs text-stone-500">
            Показано {{ (page() - 1) * size() + 1 }} - {{ Math.min(page() * size(), total()) }} з {{ total() }}
          </span>
          <div class="flex gap-2">
            <button
              (click)="prevPage()"
              [disabled]="page() === 1"
              class="p-2 rounded-lg hover:bg-stone-100 disabled:opacity-30 transition-all"
            >
              <mat-icon>chevron_left</mat-icon>
            </button>
            <button
              (click)="nextPage()"
              [disabled]="page() * size() >= total()"
              class="p-2 rounded-lg hover:bg-stone-100 disabled:opacity-30 transition-all"
            >
              <mat-icon>chevron_right</mat-icon>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Projects Modal -->
    @if (selectedUserForProjects()) {
      <div class="fixed inset-0 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div class="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div class="p-6 border-b border-black/5 flex items-center justify-between">
            <div>
              <h3 class="text-lg font-medium text-stone-900">Доступи до проектів</h3>
              <p class="text-xs text-stone-500">{{ selectedUserForProjects()?.name }}</p>
            </div>
            <button (click)="selectedUserForProjects.set(null)" class="text-stone-400 hover:text-stone-900">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          
          <div class="p-6 max-h-[60vh] overflow-y-auto">
            @if (loadingProjects()) {
              <div class="flex justify-center py-12">
                <mat-icon class="animate-spin text-stone-300">refresh</mat-icon>
              </div>
            } @else {
              @if (selectedUserForProjects()?.role === 'admin') {
                <div class="p-4 bg-stone-50 rounded-xl border border-stone-200 mb-4">
                  <div class="flex gap-3">
                    <mat-icon class="text-stone-900">info</mat-icon>
                    <p class="text-sm text-stone-600">
                      Адміністратори мають доступ до <strong>всіх</strong> проектів системи за замовчуванням.
                    </p>
                  </div>
                </div>
              }
              
              <div class="space-y-2">
                @for (project of allProjects(); track project.id) {
                  <label class="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 cursor-pointer transition-colors border border-transparent hover:border-stone-200">
                    <input
                      type="checkbox"
                      [checked]="isProjectSelected(project.id)"
                      (change)="toggleProjectSelection(project.id)"
                      [disabled]="selectedUserForProjects()?.role === 'admin'"
                      class="w-5 h-5 rounded border-stone-300 text-stone-900 focus:ring-stone-900"
                    />
                    <div class="flex flex-col">
                      <span class="text-sm font-medium text-stone-900">{{ project.name }}</span>
                      <span class="text-[10px] font-mono text-stone-400">{{ project.code }}</span>
                    </div>
                  </label>
                }
              </div>
            }
          </div>

          <div class="p-6 bg-stone-50 border-t border-black/5 flex justify-end gap-3">
            <button (click)="selectedUserForProjects.set(null)" class="px-4 py-2 text-stone-500 hover:text-stone-900">
              Скасувати
            </button>
            <button
              (click)="saveUserProjects()"
              [disabled]="loading() || selectedUserForProjects()?.role === 'admin'"
              class="px-6 py-2 bg-stone-900 text-white rounded-xl font-medium hover:bg-stone-800 disabled:opacity-50 transition-all flex items-center gap-2"
            >
              @if (loading()) {
                <mat-icon class="animate-spin text-sm">refresh</mat-icon>
              }
              <span>Зберегти доступи</span>
            </button>
          </div>
        </div>
      </div>
    }

    <!-- History Modal -->
    @if (selectedUserForHistory()) {
      <div class="fixed inset-0 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div class="bg-white w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div class="p-6 border-b border-black/5 flex items-center justify-between">
            <div>
              <h3 class="text-lg font-medium text-stone-900">Історія активності</h3>
              <p class="text-xs text-stone-500">{{ selectedUserForHistory()?.name }}</p>
            </div>
            <button (click)="selectedUserForHistory.set(null)" class="text-stone-400 hover:text-stone-900">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          
          <div class="p-6 max-h-[60vh] overflow-y-auto">
            @if (loadingHistory()) {
              <div class="flex justify-center py-12">
                <mat-icon class="animate-spin text-stone-300">refresh</mat-icon>
              </div>
            } @else {
              <div class="space-y-6">
                @for (item of historyItems(); track item.id) {
                  <div class="relative pl-8 before:absolute before:left-3 before:top-2 before:bottom-0 before:w-px before:bg-stone-200 last:before:hidden">
                    <div class="absolute left-0 top-1 w-6 h-6 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center">
                      <mat-icon class="text-[14px] text-stone-500">
                        {{ item.action.includes('patch') ? 'edit' : item.action.includes('create') ? 'add' : 'info' }}
                      </mat-icon>
                    </div>
                    <div class="flex flex-col">
                      <div class="flex items-center justify-between mb-1">
                        <span class="text-sm font-medium text-stone-900">{{ item.action }}</span>
                        <span class="text-[10px] text-stone-400">{{ item.created_at | date:'dd.MM.yyyy HH:mm' }}</span>
                      </div>
                      <p class="text-xs text-stone-500 mb-2">Виконав: {{ item.actor_name }}</p>
                      <div class="p-2 bg-stone-50 rounded-lg border border-stone-100 overflow-hidden">
                        <code class="text-[10px] text-stone-600 break-all">{{ item.payload }}</code>
                      </div>
                    </div>
                  </div>
                } @empty {
                  <div class="text-center py-12 text-stone-500 italic">
                    Історія порожня
                  </div>
                }
              </div>
            }
          </div>

          <div class="p-6 bg-stone-50 border-t border-black/5 flex justify-end">
            <button (click)="selectedUserForHistory.set(null)" class="px-6 py-2 bg-stone-900 text-white rounded-xl font-medium hover:bg-stone-800 transition-all">
              Закрити
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Deactivate Confirmation Modal -->
    @if (userToDeactivate()) {
      <div class="fixed inset-0 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div class="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div class="p-6 text-center">
            <div class="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <mat-icon>warning</mat-icon>
            </div>
            <h3 class="text-lg font-medium text-stone-900 mb-2">Деактивувати користувача?</h3>
            <p class="text-sm text-stone-500">Користувач більше не зможе входити в систему. Ви зможете активувати його пізніше.</p>
          </div>
          <div class="p-6 bg-stone-50 border-t border-black/5 flex justify-center gap-3">
            <button (click)="cancelDeactivate()" class="px-6 h-11 text-stone-500 hover:text-stone-900 transition-colors">
              Скасувати
            </button>
            <button
              (click)="confirmDeactivate()"
              [disabled]="loading()"
              class="px-8 h-11 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 disabled:opacity-50 transition-all flex items-center gap-2"
            >
              @if (loading()) {
                <mat-icon class="animate-spin text-sm">refresh</mat-icon>
              }
              <span>Деактивувати</span>
            </button>
          </div>
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminUsers implements OnInit {
  private userAdminService = inject(UserAdminService);
  private projectService = inject(ProjectService);
  private router = inject(Router);
  Math = Math;

  users = signal<AdminUser[]>([]);
  total = signal(0);
  page = signal(1);
  size = signal(20);
  order = signal<'ASC' | 'DESC'>('DESC');
  loading = signal(false);
  userToDeactivate = signal<string | null>(null);

  // Projects Management
  selectedUserForProjects = signal<AdminUser | null>(null);
  allProjects = signal<Project[]>([]);
  userProjectIds = signal<string[]>([]);
  loadingProjects = signal(false);

  // History Management
  selectedUserForHistory = signal<AdminUser | null>(null);
  historyItems = signal<UserHistoryItem[]>([]);
  loadingHistory = signal(false);

  searchControl = new FormControl('');
  sortControl = new FormControl('created_at');

  ngOnInit() {
    this.loadUsers();

    this.searchControl.valueChanges.subscribe(() => {
      this.page.set(1);
      this.loadUsers();
    });

    this.sortControl.valueChanges.subscribe(() => {
      this.loadUsers();
    });
  }

  loadUsers() {
    this.loading.set(true);
    this.userAdminService.getUsers({
      page: this.page(),
      size: this.size(),
      q: this.searchControl.value || undefined,
      sort_by: this.sortControl.value || 'created_at',
      order: this.order()
    }).subscribe({
      next: (res) => {
        this.users.set(res.data.items);
        this.total.set(res.data.total);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load users', err);
        this.loading.set(false);
      }
    });
  }

  toggleOrder() {
    this.order.set(this.order() === 'ASC' ? 'DESC' : 'ASC');
    this.loadUsers();
  }

  nextPage() {
    if (this.page() * this.size() < this.total()) {
      this.page.update(p => p + 1);
      this.loadUsers();
    }
  }

  prevPage() {
    if (this.page() > 1) {
      this.page.update(p => p - 1);
      this.loadUsers();
    }
  }

  deactivateUser(id: string) {
    this.userToDeactivate.set(id);
  }

  confirmDeactivate() {
    const id = this.userToDeactivate();
    if (!id) return;

    this.loading.set(true);
    this.userAdminService.deleteUser(id).subscribe({
      next: () => {
        this.loadUsers();
        this.cancelDeactivate();
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  cancelDeactivate() {
    this.userToDeactivate.set(null);
  }

  toggleActive(user: AdminUser) {
    this.userAdminService.updateUser(user.id, {active: true}).subscribe({
      next: () => this.loadUsers()
    });
  }

  // Projects Logic
  openProjectsModal(user: AdminUser) {
    this.selectedUserForProjects.set(user);
    this.loadingProjects.set(true);
    
    // Load all projects first
    this.projectService.getAdminProjects().subscribe(res => {
      this.allProjects.set(res.data.filter(p => p.active));
      
      // Then load user projects
      this.userAdminService.getUserProjects(user.id).subscribe(userRes => {
        this.userProjectIds.set(userRes.data.project_ids);
        this.loadingProjects.set(false);
      });
    });
  }

  isProjectSelected(id: string): boolean {
    return this.userProjectIds().includes(id);
  }

  toggleProjectSelection(id: string) {
    const current = this.userProjectIds();
    if (current.includes(id)) {
      this.userProjectIds.set(current.filter(pid => pid !== id));
    } else {
      this.userProjectIds.set([...current, id]);
    }
  }

  saveUserProjects() {
    const user = this.selectedUserForProjects();
    if (!user) return;

    this.loading.set(true);
    this.userAdminService.updateUserProjects(user.id, this.userProjectIds()).subscribe({
      next: () => {
        this.selectedUserForProjects.set(null);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  // History Logic
  openHistoryModal(user: AdminUser) {
    this.selectedUserForHistory.set(user);
    this.loadingHistory.set(true);
    
    this.userAdminService.getUserHistory(user.id, {page: 1, size: 50}).subscribe({
      next: (res) => {
        this.historyItems.set(res.data.items);
        this.loadingHistory.set(false);
      },
      error: () => this.loadingHistory.set(false)
    });
  }

  getUserActions(user: AdminUser): ActionItem[] {
    const actions: ActionItem[] = [
      {
        label: 'Редагувати',
        icon: 'edit',
        routerLink: ['/admin/users/edit', user.id]
      },
      {
        label: 'Проекти',
        icon: 'folder_shared',
        handler: () => this.openProjectsModal(user)
      },
      {
        label: 'Історія',
        icon: 'history',
        handler: () => this.openHistoryModal(user)
      }
    ];

    if (user.active) {
      actions.push({
        label: 'Деактивувати',
        icon: 'person_off',
        handler: () => this.deactivateUser(user.id),
        danger: true
      });
    } else {
      actions.push({
        label: 'Активувати',
        icon: 'person_check',
        handler: () => this.toggleActive(user)
      });
    }

    return actions;
  }
}


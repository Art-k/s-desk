import {ChangeDetectionStrategy, Component, inject, signal, OnInit} from '@angular/core';
import {ProjectService, Project} from './project';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {ActionSplitButton, ActionItem} from './action-split-button';

@Component({
  selector: 'app-admin-projects',
  imports: [MatIconModule, RouterLink, ActionSplitButton],
  template: `
    <div class="p-8 lg:p-12 max-w-7xl mx-auto">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-sans font-medium tracking-tight text-stone-900 mb-2">Керування проектами</h1>
          <p class="text-stone-500 text-sm">Створення та редагування проектів системи s-desk</p>
        </div>
        <button
          routerLink="/admin/projects/create"
          class="flex items-center gap-2 px-4 h-11 bg-stone-900 text-white rounded-xl font-medium hover:bg-stone-800 transition-all"
        >
          <mat-icon>add</mat-icon>
          <span>Новий проект</span>
        </button>
      </div>

      <div class="bg-white rounded-2xl border border-black/5 overflow-hidden shadow-sm">
        <table class="w-full text-left">
          <thead>
            <tr class="border-b border-black/5 bg-stone-50/50">
              <th class="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">Код</th>
              <th class="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">Назва</th>
              <th class="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">Статус</th>
              <th class="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500 text-right">Дії</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-black/5">
            @for (project of projects(); track project.id) {
              <tr class="hover:bg-stone-50/50 transition-colors">
                <td class="px-6 py-4">
                  <span class="font-mono text-sm font-medium px-2 py-1 bg-stone-100 rounded text-stone-900">
                    {{ project.code }}
                  </span>
                </td>
                <td class="px-6 py-4 text-sm text-stone-900 font-medium">{{ project.name }}</td>
                <td class="px-6 py-4">
                  <span
                    class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium"
                    [class.bg-emerald-50]="project.active"
                    [class.text-emerald-700]="project.active"
                    [class.bg-stone-100]="!project.active"
                    [class.text-stone-500]="!project.active"
                  >
                    <span class="w-1.5 h-1.5 rounded-full" [class.bg-emerald-500]="project.active" [class.bg-stone-400]="!project.active"></span>
                    {{ project.active ? 'Активний' : 'Неактивний' }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex justify-end">
                    <app-action-split-button [actions]="getProjectActions(project)"></app-action-split-button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="4" class="px-6 py-12 text-center text-stone-500 italic">
                  Проектів поки що немає
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    <!-- Deactivate Confirmation Modal -->
    @if (projectToDelete()) {
      <div class="fixed inset-0 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div class="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div class="p-6 text-center">
            <div class="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <mat-icon>warning</mat-icon>
            </div>
            <h3 class="text-lg font-medium text-stone-900 mb-2">Деактивувати проект?</h3>
            <p class="text-sm text-stone-500">Проект більше не буде доступний для вибору в запитах. Ви зможете активувати його пізніше.</p>
          </div>
          <div class="p-6 bg-stone-50 border-t border-black/5 flex justify-center gap-3">
            <button (click)="cancelDelete()" class="px-6 h-11 text-stone-500 hover:text-stone-900 transition-colors">
              Скасувати
            </button>
            <button
              (click)="confirmDelete()"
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
export class AdminProjects implements OnInit {
  private projectService = inject(ProjectService);

  projects = signal<Project[]>([]);
  loading = signal(false);
  projectToDelete = signal<string | null>(null);

  ngOnInit() {
    this.loadProjects();
  }

  loadProjects() {
    this.projectService.getAdminProjects().subscribe({
      next: (res) => this.projects.set(res.data),
      error: (err) => console.error('Failed to load projects', err)
    });
  }

  deleteProject(id: string) {
    this.projectToDelete.set(id);
  }

  confirmDelete() {
    const id = this.projectToDelete();
    if (!id) return;

    this.loading.set(true);
    this.projectService.deleteProject(id).subscribe({
      next: () => {
        this.loadProjects();
        this.cancelDelete();
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  cancelDelete() {
    this.projectToDelete.set(null);
  }

  toggleActive(project: Project) {
    this.projectService.updateProject(project.id, {active: true}).subscribe({
      next: () => this.loadProjects()
    });
  }

  getProjectActions(project: Project): ActionItem[] {
    const actions: ActionItem[] = [
      {
        label: 'Редагувати',
        icon: 'edit',
        routerLink: ['/admin/projects/edit', project.id]
      }
    ];

    if (project.active) {
      actions.push({
        label: 'Деактивувати',
        icon: 'delete_outline',
        handler: () => this.deleteProject(project.id),
        danger: true
      });
    } else {
      actions.push({
        label: 'Активувати',
        icon: 'check_circle_outline',
        handler: () => this.toggleActive(project)
      });
    }

    return actions;
  }
}

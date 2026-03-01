import {ChangeDetectionStrategy, Component} from '@angular/core';

@Component({
  selector: 'app-requests-list',
  template: `
    <div class="p-8">
      <h1 class="text-3xl font-sans font-medium tracking-tight text-stone-900 mb-6">Звернення</h1>
      <div class="bg-white rounded-2xl border border-black/5 p-12 text-center">
        <p class="text-stone-500">Список звернень порожній.</p>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RequestsList {}

@Component({
  selector: 'app-create-request',
  template: `
    <div class="p-8">
      <h1 class="text-3xl font-sans font-medium tracking-tight text-stone-900 mb-6">Створити звернення</h1>
      <div class="bg-white rounded-2xl border border-black/5 p-12 text-center">
        <p class="text-stone-500">Форма створення звернення в розробці.</p>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateRequest {}

@Component({
  selector: 'app-admin-panel',
  template: `
    <div class="p-8">
      <h1 class="text-3xl font-sans font-medium tracking-tight text-stone-900 mb-6">Адміністрування</h1>
      <div class="bg-white rounded-2xl border border-black/5 p-12 text-center">
        <p class="text-stone-500">Панель адміністратора.</p>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPanel {}

@Component({
  selector: 'app-user-profile',
  template: `
    <div class="p-8">
      <h1 class="text-3xl font-sans font-medium tracking-tight text-stone-900 mb-6">Профіль користувача</h1>
      <div class="bg-white rounded-2xl border border-black/5 p-12 text-center">
        <p class="text-stone-500">Налаштування профілю.</p>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserProfile {}

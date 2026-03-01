import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService} from './auth';
import {Router} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, MatIconModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-stone-50 p-4">
      <div class="w-full max-w-md bg-white rounded-2xl shadow-md border border-black/5 p-8">
        <div class="text-center mb-8">
          <h1 class="text-3xl font-sans font-medium tracking-tight text-stone-900 mb-2">Welcome</h1>
          <p class="text-stone-500 text-sm">Sign in to your account</p>
        </div>

        @if (!otpSent()) {
          <form [formGroup]="emailForm" (ngSubmit)="onRequestOtp()" class="space-y-6">
            <div>
              <label for="email" class="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Email Address</label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400">
                  <mat-icon class="text-lg">email</mat-icon>
                </span>
                <input
                  id="email"
                  type="email"
                  formControlName="email"
                  placeholder="name@example.com"
                  class="w-full pl-10 pr-4 h-11 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none transition-all text-stone-900"
                />
              </div>
              @if (emailForm.get('email')?.touched && emailForm.get('email')?.invalid) {
                <p class="mt-2 text-xs text-red-500">Please enter a valid email address.</p>
              }
            </div>

            <button
              type="submit"
              [disabled]="emailForm.invalid || loading()"
              class="w-full flex items-center justify-center gap-2 h-11 bg-stone-900 text-white rounded-xl font-medium hover:bg-stone-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              @if (loading()) {
                <mat-icon class="animate-spin">refresh</mat-icon>
              } @else {
                <span>Send Code</span>
                <mat-icon>arrow_forward</mat-icon>
              }
            </button>
          </form>
        } @else {
          <form [formGroup]="otpForm" (ngSubmit)="onVerifyOtp()" class="space-y-6">
            <div>
              <label for="code" class="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Verification Code</label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400">
                  <mat-icon class="text-lg">lock</mat-icon>
                </span>
                <input
                  id="code"
                  type="text"
                  formControlName="code"
                  placeholder="123456"
                  maxlength="6"
                  class="w-full pl-10 pr-4 h-11 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 focus:border-transparent outline-none transition-all text-stone-900 tracking-[0.5em] font-mono text-center"
                />
              </div>
              @if (otpForm.get('code')?.touched && otpForm.get('code')?.invalid) {
                <p class="mt-2 text-xs text-red-500">Please enter the 6-digit code.</p>
              }
            </div>

            <button
              type="submit"
              [disabled]="otpForm.invalid || loading()"
              class="w-full flex items-center justify-center gap-2 h-11 bg-stone-900 text-white rounded-xl font-medium hover:bg-stone-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              @if (loading()) {
                <mat-icon class="animate-spin">refresh</mat-icon>
              } @else {
                <span>Verify & Sign In</span>
                <mat-icon>login</mat-icon>
              }
            </button>

            <button
              type="button"
              (click)="otpSent.set(false)"
              class="w-full text-stone-500 text-sm hover:text-stone-900 transition-colors"
            >
              Back to email
            </button>
          </form>
        }

        @if (error()) {
          <div class="mt-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3">
            <mat-icon class="text-red-500 text-lg">error_outline</mat-icon>
            <p class="text-xs text-red-700 leading-relaxed">{{ error() }}</p>
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);

  emailForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  });

  otpForm = new FormGroup({
    code: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6), Validators.maxLength(6)],
    }),
  });

  otpSent = signal(false);
  loading = signal(false);
  error = signal<string | null>(null);

  onRequestOtp() {
    if (this.emailForm.invalid) return;

    this.loading.set(true);
    this.error.set(null);

    this.authService.requestOtp(this.emailForm.getRawValue().email).subscribe({
      next: () => {
        this.otpSent.set(true);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to send OTP. Please try again.');
        this.loading.set(false);
      },
    });
  }

  onVerifyOtp() {
    if (this.otpForm.invalid) return;

    this.loading.set(true);
    this.error.set(null);

    const email = this.emailForm.getRawValue().email;
    const code = this.otpForm.getRawValue().code;

    this.authService.verifyOtp(email, code).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Invalid code. Please try again.');
        this.loading.set(false);
      },
    });
  }
}

import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth/auth.service';
import { ToastService } from '../../services/toast-service/toast.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  signInForm = this.fb.nonNullable.group({
    email: ['', [
      Validators.required,
      Validators.pattern(/^\s*[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\s*$/)]
    ],
    password: ['', [Validators.required, Validators.minLength(3)]]
  });

  submitted = false;
  isLoading = signal(false);
  showPassword = signal(false);
  errorMessage = signal('');

  getError(control: AbstractControl, label: string): string {
    if (!control.errors || !(control.touched || this.submitted)) return '';
    if (control.hasError('required')) return `${label} is required.`;
    if (control.hasError('pattern')) return `Enter a valid ${label.toLowerCase()}.`;
    if (control.hasError('minlength')) {
      return `${label} must be at least ${control.getError('minlength').requiredLength} characters.`;
    }
    return `${label} is invalid.`;
  }

  onSubmit(): void {
    if (this.isLoading()) return;

    this.submitted = true;
    this.errorMessage.set('');

    if (this.signInForm.invalid) {
      this.signInForm.markAllAsTouched();
      return;
    }

    const { email, password } = this.signInForm.getRawValue();
    this.isLoading.set(true);

    this.authService.login({ email: email.trim(), password })
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response: any) => {
          if (!response?.token) {
            this.fail('Login failed: the server did not send a token.');
            return;
          }

          localStorage.setItem('token', response.token);
          localStorage.setItem('isUserLoggedIn', 'true');
          this.toast.success('Login successful');
          this.router.navigate(['overview'], { replaceUrl: true });
        },
        error: (error: HttpErrorResponse) => this.fail(this.messageFor(error))
      });
  }

  private fail(message: string): void {
    localStorage.removeItem('token');
    localStorage.setItem('isUserLoggedIn', 'false');
    this.errorMessage.set(message);
  }

  private messageFor(error: HttpErrorResponse): string {
    switch (error.status) {
      case 0:
        return 'Cannot reach the server. Check your internet connection and try again.';
      case 401:
        return error.error.errorMessage;
      case 404:
        return error.error.errorMessage;
      case 403:
        return 'Your account does not have access. Contact your administrator.';
      case 429:
        return 'Too many attempts. Wait a minute and try again.';
      default:
        return 'Login failed because of a server problem. Try again shortly.';
    }
  }
}
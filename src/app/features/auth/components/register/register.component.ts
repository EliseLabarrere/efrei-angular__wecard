import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../services/auth.service';
import { RegisterPayload } from '../../models/user.model';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password');
  const confirmPassword = control.get('confirmPassword');

  if (password && confirmPassword && password.value !== confirmPassword.value) {
    return { passwordMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private translate = inject(TranslateService);

  registerForm: FormGroup;
  loading = signal(false);
  error = signal<string>('');

  constructor() {
    this.registerForm = this.fb.group(
      {
        firstname: ['', [Validators.required, Validators.minLength(2)]],
        lastname: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
        secretQuestion: ['', [Validators.required, Validators.minLength(2)]],
        secretAnswer: ['', [Validators.required, Validators.minLength(2)]],
        accountWeward: ['', [Validators.required, Validators.minLength(2)]],
        accountInstagram: [''],
        accountDiscord: [''],
      },
      { validators: passwordMatchValidator }
    );
  }

  onSubmit() {
    if (this.registerForm.valid) {
      this.loading.set(true);
      this.error.set('');

      const formValues = this.registerForm.value;
      const payload: RegisterPayload = {
        firstname: formValues.firstname,
        lastname: formValues.lastname,
        email: formValues.email,
        password: formValues.password,
        confirmPassword: formValues.confirmPassword,
        secretQuestion: formValues.secretQuestion,
        secretAnswer: formValues.secretAnswer,
        accountWeward: formValues.accountWeward || undefined,
        accountInstagram: formValues.accountInstagram || undefined,
        accountDiscord: formValues.accountDiscord || undefined,
      };

      this.authService.register(payload).subscribe({
        next: () => {
          this.loading.set(false);
          alert(this.translate.instant('register.successMessage'));
          this.router.navigate(['/']);
        },
        error: err => {
          this.loading.set(false);
          this.error.set(err.message || this.translate.instant('register.error'));
        },
      });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.registerForm.get(fieldName);

    if (field?.errors) {
      if (field.errors['required']) {
        return this.translate.instant('forms.errors.required');
      }
      if (field.errors['email']) {
        return this.translate.instant('forms.errors.email');
      }
      if (field.errors['minlength']) {
        return this.translate.instant('forms.errors.minlength', {
          length: field.errors['minlength'].requiredLength,
        });
      }
    }

    if (fieldName === 'confirmPassword' && this.registerForm.errors?.['passwordMismatch']) {
      return this.translate.instant('forms.errors.passwordMismatch');
    }

    return '';
  }
}

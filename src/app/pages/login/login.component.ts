import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatProgressSpinnerModule, MatIconModule,
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  private auth   = inject(AuthService);
  private router = inject(Router);
  private fb     = inject(FormBuilder);

  loading  = signal(false);
  error    = signal('');
  showPass = signal(false);

  // Captcha state
  private failedEmail   = '';
  private failedCount   = 0;
  showCaptcha           = signal(false);
  captchaQuestion       = signal('');
  captchaAnswer         = signal(0);
  captchaInput          = signal('');
  captchaError          = signal(false);

  form = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) this.router.navigate(['/dashboard']);
  }

  private generateCaptcha(): void {
    const a = Math.floor(Math.random() * 10) + 1;
    const b = Math.floor(Math.random() * 10) + 1;
    this.captchaQuestion.set(`${a} + ${b}`);
    this.captchaAnswer.set(a + b);
    this.captchaInput.set('');
    this.captchaError.set(false);
  }

  submit(): void {
    if (this.form.invalid || this.loading()) return;

    if (this.showCaptcha()) {
      if (parseInt(this.captchaInput(), 10) !== this.captchaAnswer()) {
        this.captchaError.set(true);
        this.generateCaptcha();
        return;
      }
    }

    this.loading.set(true);
    this.error.set('');
    const { email, password } = this.form.value;

    this.auth.login(email!, password!).subscribe({
      next: () => {
        this.failedCount = 0;
        this.failedEmail = '';
        this.showCaptcha.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: () => {
        if (email === this.failedEmail) {
          this.failedCount++;
        } else {
          this.failedEmail = email!;
          this.failedCount = 1;
        }

        if (this.failedCount >= 5) {
          this.showCaptcha.set(true);
          this.generateCaptcha();
        }

        this.error.set('Invalid email or password.');
        this.loading.set(false);
      },
    });
  }
}

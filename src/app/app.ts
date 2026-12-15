import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SocketService } from './core/services/socket.service';
import { AuthService } from './core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: '<router-outlet />',
  styles: [':host { display: block; height: 100%; }'],
})
export class AppComponent implements OnInit, OnDestroy {
  private socket = inject(SocketService);
  private auth   = inject(AuthService);
  private router = inject(Router);

  private onVisibilityChange = () => {
    if (document.visibilityState === 'visible' && this.auth.isAuthenticated()) {
      this.auth.validateToken().subscribe({
        error: () => {
          // 403 from expired token — interceptor handles logout + redirect,
          // but guard against race where interceptor hasn't fired yet
          this.auth.logout();
          this.router.navigate(['/login']);
        },
      });
    }
  };

  ngOnInit(): void {
    document.addEventListener('visibilitychange', this.onVisibilityChange);
  }

  ngOnDestroy(): void {
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
  }
}

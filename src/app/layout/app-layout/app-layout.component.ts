import { Component, inject, ViewChild } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BreakpointObserver } from '@angular/cdk/layout';
import { AuthService } from '../../core/services/auth.service';
import { BellIconComponent } from '../../shared/components/bell-icon/bell-icon.component';
import { AlertToastContainerComponent } from '../../shared/components/alert-toast/alert-toast-container.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    MatSidenavModule, MatIconModule, MatButtonModule,
    BellIconComponent, AlertToastContainerComponent, MatTooltipModule,
  ],
  templateUrl: './app-layout.component.html',
  styleUrls: ['./app-layout.component.scss'],
})
export class AppLayoutComponent {
  @ViewChild('sidenav') sidenav!: MatSidenav;

  private auth     = inject(AuthService);
  private bp       = inject(BreakpointObserver);
  private router   = inject(Router);

  isMobile = this.bp.isMatched('(max-width: 767px)');

  get sidenavMode()   { return this.isMobile ? 'over' : 'side'; }
  get sidenavOpened() { return !this.isMobile; }

  userEmail = this.auth.getUserEmail();

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}

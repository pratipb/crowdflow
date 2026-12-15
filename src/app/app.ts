import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SocketService } from './core/services/socket.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: '<router-outlet />',
  styles: [':host { display: block; height: 100%; }'],
})
export class AppComponent implements OnInit {
  private socket = inject(SocketService);  // Instantiates eagerly after login restores token

  ngOnInit(): void {
    // Socket connects automatically in constructor if token present in sessionStorage
  }
}

import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-navigation-menu',
  styleUrl: './navigation-menu.css',
  templateUrl: './navigation-menu.html',
})
export class NavigationMenu {
  protected readonly auth = inject(AuthService);
}

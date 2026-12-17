import { Component, inject } from '@angular/core';
import { Route, Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-left-panel',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './left-panel.component.html',
  styleUrl: './left-panel.component.scss'
})
export class LeftPanelComponent {
  private router = inject(Router);

  isCollapsed = false;

  readonly routes: Route[] = this.router.config.flatMap(route =>
    route.children?.filter(child => child.path !== '') ?? []
  );

  onLogOut() {
    localStorage.clear();
    this.router.navigate(['/login'], {replaceUrl: true})
  }
}
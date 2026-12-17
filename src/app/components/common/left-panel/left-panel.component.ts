import { Component, HostListener, inject } from '@angular/core';
import { Route, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-left-panel',
  imports: [RouterLink, RouterLinkActive, TooltipModule],
  templateUrl: './left-panel.component.html',
  styleUrl: './left-panel.component.scss'
})
export class LeftPanelComponent {
  private router = inject(Router);

  isCollapsed = false;

  readonly routes: Route[] = this.router.config.flatMap(route =>
    route.children?.filter(child => child.path !== '') ?? []
  );

  @HostListener('window:resize')
  onResize() {
    this.isCollapsed = window.innerWidth < 768;
  }

  onLogOut() {
    localStorage.clear();
    this.router.navigate(['/login'], { replaceUrl: true })
  }
}
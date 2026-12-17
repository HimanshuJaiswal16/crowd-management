import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { LeftPanelComponent } from '../left-panel/left-panel.component';

@Component({
  selector: 'app-default-layout',
  imports: [RouterOutlet, LeftPanelComponent, HeaderComponent],
  templateUrl: './default-layout.component.html',
  styleUrl: './default-layout.component.scss'
})
export class DefaultLayoutComponent {
 
}

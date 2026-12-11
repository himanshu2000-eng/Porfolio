import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { RouteSeoService } from './core/seo/route-seo.service';
import { SiteFooterComponent } from './shared/layout/site-footer.component';
import { SiteHeaderComponent } from './shared/layout/site-header.component';

@Component({
  imports: [RouterOutlet, SiteHeaderComponent, SiteFooterComponent],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  private readonly seo = inject(RouteSeoService);
}

import { Component, inject, PLATFORM_ID } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/services/auth.service';
import { ThemeService } from './core/services/theme.service';
import { BackendStatusService } from './core/services/backend-status.service';
import { SeoService } from './core/services/seo.service';
import { OfflineBannerComponent } from './shared/offline-banner.component';
import { ConfirmDialogComponent } from './shared/ui/confirm-dialog.component';
import { ToastContainerComponent } from './shared/toast-container.component';
import { ExploreMenuComponent } from './shared/explore-menu.component';
import { CookieBannerComponent } from './shared/cookie-banner.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule, OfflineBannerComponent, ConfirmDialogComponent, ToastContainerComponent, ExploreMenuComponent, CookieBannerComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  title = 'caresync-frontend';
  auth = inject(AuthService);
  statusService = inject(BackendStatusService);
  private theme = inject(ThemeService);
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);

  /** The visitor is on the home page, so the header's Home button is left out */
  readonly onHomePage = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => isHomeUrl(event.urlAfterRedirects)),
    ),
    { initialValue: isHomeUrl(this.router.url) },
  );
  isBrowser = isPlatformBrowser(this.platformId);

  constructor() {
    inject(SeoService).init();
  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.theme.init();
    }
  }
}

/** /home, with or without a query or #section (e.g. /home#faq-title) */
function isHomeUrl(url: string): boolean {
  const path = url.split(/[?#]/)[0];
  return path === '/home' || path === '/' || path === '';
}

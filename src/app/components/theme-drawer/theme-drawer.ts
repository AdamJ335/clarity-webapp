import { Component, HostListener, inject } from '@angular/core';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-theme-drawer',
  standalone: true,
  imports: [],
  templateUrl: './theme-drawer.html',
  styleUrl: './theme-drawer.sass',
})
export class ThemeDrawerComponent {
  protected readonly themeService = inject(ThemeService);

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.themeService.drawerOpen()) {
      this.themeService.closeDrawer();
    }
  }

  protected onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.themeService.searchQuery.set(target.value);
  }
}

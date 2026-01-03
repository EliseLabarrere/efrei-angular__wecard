import { Injectable, signal, effect } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  // Signal for the current theme
  isDarkMode = signal<boolean>(false);

  constructor() {
    this.loadTheme();

    effect(() => {
      this.applyTheme(this.isDarkMode());
    });
  }

  /**
   * Load theme in localStorage or use default theme (light)
   */
  private loadTheme(): void {
    const savedTheme = localStorage.getItem('theme');

    if (savedTheme) {
      this.isDarkMode.set(savedTheme === 'dark');
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.isDarkMode.set(prefersDark);
    }
  }

  /**
   * Toogle theme between dark and light mode
   */
  toggleTheme(): void {
    this.isDarkMode.update(current => !current);
    this.saveTheme();
  }

  /**
   * Set a specific theme
   * @param isDark true for dark mode, false for light mode
   */
  setTheme(isDark: boolean): void {
    this.isDarkMode.set(isDark);
    this.saveTheme();
  }

  /**
   * Save theme in localStorage
   */
  private saveTheme(): void {
    const theme = this.isDarkMode() ? 'dark' : 'light';
    localStorage.setItem('theme', theme);
  }

  /**
   * Apply theme at the DOM (add/remove the 'dark' class)
   * @param isDark true for dark mode, false for light mode
   */
  private applyTheme(isDark: boolean): void {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }
}

import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../../features/auth/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';
import { LanguageService } from '../../../core/services/language.service';
import { ClickOutsideDirective } from '../../../shared/directives/click-outside.directive';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import {
  faFilePen,
  faUserPen,
  faUser,
  faRightFromBracket,
  faMoon,
  faSun,
} from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, FontAwesomeModule, TranslateModule, ClickOutsideDirective],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private themeService = inject(ThemeService);
  private languageService = inject(LanguageService);
  private translate = inject(TranslateService);

  currentUser = this.authService.currentUser;
  isDarkMode = this.themeService.isDarkMode;

  // Language
  currentLanguage = this.languageService.currentLanguage;
  languages = this.languageService.languages;
  showLanguageDropdown = signal(false);

  // Icons
  faFilePen = faFilePen;
  faUserPen = faUserPen;
  faUser = faUser;
  faRightFromBracket = faRightFromBracket;
  faMoon = faMoon;
  faSun = faSun;

  constructor() {
    this.translate.setDefaultLang('fr');
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }

  toggleLanguageDropdown() {
    this.showLanguageDropdown.update(show => !show);
  }

  selectLanguage(langCode: 'fr' | 'en') {
    this.languageService.setLanguage(langCode);
    this.showLanguageDropdown.set(false);
  }

  getCurrentLanguageFlag(): string {
    return this.languageService.getCurrentLanguageOption().flag;
  }
}

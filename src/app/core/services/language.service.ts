import { Injectable, signal, effect, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export type Language = 'fr' | 'en';

export interface LanguageOption {
  code: Language;
  name: string;
  flag: string;
}

@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  private translate = inject(TranslateService);

  // Available languages
  readonly languages: LanguageOption[] = [
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'en', name: 'English', flag: '🇬🇧' },
  ];

  // Signal for the current language
  currentLanguage = signal<Language>('fr');

  constructor() {
    this.loadLanguage();

    effect(() => {
      this.applyLanguage(this.currentLanguage());
    });
  }

  /**
   * Load language in localStorage or use default language
   */
  private loadLanguage(): void {
    const savedLang = localStorage.getItem('language') as Language;

    if (savedLang && this.isValidLanguage(savedLang)) {
      this.currentLanguage.set(savedLang);
    } else {
      this.currentLanguage.set('fr');
    }
  }

  /**
   * Change the language
   * @param lang Language code to set
   */
  setLanguage(lang: Language): void {
    if (this.isValidLanguage(lang)) {
      this.currentLanguage.set(lang);
      this.saveLanguage();
    }
  }

  /**
   * Get the full object of the current language
   */
  getCurrentLanguageOption(): LanguageOption {
    return this.languages.find(l => l.code === this.currentLanguage()) || this.languages[0];
  }

  /**
   * Save language in localStorage
   */
  private saveLanguage(): void {
    localStorage.setItem('language', this.currentLanguage());
  }

  /**
   * Apply language to the translation service
   * @param lang Language code to apply
   */
  private applyLanguage(lang: Language): void {
    this.translate.use(lang);
  }

  /**
   * Verify if a language is valid
   * @param lang Language code to check
   */
  private isValidLanguage(lang: string): lang is Language {
    return this.languages.some(l => l.code === lang);
  }
}

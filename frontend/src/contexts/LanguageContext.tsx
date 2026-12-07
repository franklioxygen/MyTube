import { hasAxiosStatus, hasAnyAxiosStatus } from '../utils/errors';
import { useQueryClient } from '@tanstack/react-query';
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useEffectEvent, useMemo, useState } from 'react';
import { defaultTranslations, Language, loadLocale, TranslationKey } from '../utils/translations';
import { api } from '../utils/apiClient';
import { fetchReadableSettings } from '../utils/settingsQueries';

interface LanguageContextType {
    language: Language;
    // Resolves true once the server has the new language.
    setLanguage: (lang: Language) => Promise<boolean>;
    t: (key: TranslationKey, replacements?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_SLOT = 'mytube_language';

const normalizeLanguage = (value: unknown): Language => {
    switch (value) {
        case 'en':
            return 'en';
        case 'zh':
            return 'zh';
        case 'es':
            return 'es';
        case 'de':
            return 'de';
        case 'ja':
            return 'ja';
        case 'fr':
            return 'fr';
        case 'ko':
            return 'ko';
        case 'ar':
            return 'ar';
        case 'pt':
            return 'pt';
        case 'ru':
            return 'ru';
        default:
            return 'en';
    }
};

// Helper function to get language from localStorage
const getStoredLanguage = (): Language => {
    try {
        const stored = localStorage.getItem(LANGUAGE_STORAGE_SLOT);
        if (stored) {
            return normalizeLanguage(stored);
        }
    } catch (error) {
        console.error('Error reading language from localStorage:', error);
    }
    return 'en';
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const queryClient = useQueryClient();
    // Initialize from localStorage first for immediate language display
    const [language, setLanguageState] = useState<Language>(getStoredLanguage());
    const [translations, setTranslations] = useState<any>(defaultTranslations);

    useEffect(() => {
        const load = async () => {
            const loadedTranslations = await loadLocale(language);
            setTranslations(loadedTranslations);
        };
        load();
    }, [language]);

    // Always try to fetch settings on mount so language persists across browsers
    // (backend returns language when login is disabled, or when cookies are sent)
    const syncLanguagePreference = useEffectEvent(async () => {
        try {
            const settings = await fetchReadableSettings(queryClient, { forceRefresh: true });
            if (!settings || settings.language === undefined) {
                return;
            }

            const backendLanguage = normalizeLanguage(settings.language);
            setLanguageState(backendLanguage);
            // Sync localStorage with backend
            try {
                localStorage.setItem(LANGUAGE_STORAGE_SLOT, backendLanguage);
            } catch (error) {
                console.error('Error saving language to localStorage:', error);
            }
        } catch (error: unknown) {
            // Silently handle auth-related failures when not authenticated
            if (!hasAnyAxiosStatus(error, [401, 403])) {
                console.error('Error fetching settings for language:', error);
            }
            // If backend fails, keep using localStorage value
        }
    });

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            void syncLanguagePreference();
        }, 0);
        return () => window.clearTimeout(timeoutId);
    }, []);

    // Refetch settings when user logs in (e.g. opening app in another browser)
    useEffect(() => {
        const onLogin = () => {
            void syncLanguagePreference();
        };
        window.addEventListener('mytube-login', onLogin);
        return () => window.removeEventListener('mytube-login', onLogin);
    }, []);

    const setLanguage = useCallback(async (lang: Language) => {
        const normalizedLanguage = normalizeLanguage(lang);
        setLanguageState(normalizedLanguage);
        // Save to localStorage immediately for instant UI update
        try {
            localStorage.setItem(LANGUAGE_STORAGE_SLOT, normalizedLanguage);
        } catch (error) {
            console.error('Error saving language to localStorage:', error);
        }

        // Always try to save to backend so language persists across browsers
        // (backend accepts when login is disabled, or when cookies are sent; 401 is ignored)
        try {
            await api.patch('/settings', { language: normalizedLanguage });
            return true;
        } catch (error: unknown) {
            // Silently handle 401 errors (expected when not authenticated)
            // Language is already saved to localStorage, so UI will update correctly
            if (!hasAxiosStatus(error, 401)) {
                console.error('Error saving language setting:', error);
            }
            return false;
        }
    }, []);

    const t = useCallback((key: TranslationKey, replacements?: Record<string, string | number>): string => {
        let text = translations[key] || key;
        if (replacements) {
            Object.entries(replacements).forEach(([placeholder, value]) => {
                // Replace all occurrences of the placeholder
                const placeholderPattern = `{${placeholder}}`;
                const valueStr = String(value);
                // Use replaceAll if available (ES2021+), otherwise use while loop
                if (typeof text.replaceAll === 'function') {
                    text = text.replaceAll(placeholderPattern, valueStr);
                } else {
                    // Fallback for older browsers
                    while (text.includes(placeholderPattern)) {
                        text = text.replace(placeholderPattern, valueStr);
                    }
                }
            });
        }
        return text;
    }, [translations]);

    const value = useMemo<LanguageContextType>(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};

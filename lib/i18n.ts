// Minimal frontend i18n helper
// Usage: import { t, setLocale } from '@/lib/i18n'

type Locale = 'en' | 'es';

let currentLocale: Locale = 'en';

const dictionaries: Record<Locale, Record<string, string>> = {
  en: {
    'auth.errors.invalidCredentials': "We couldn't sign you in. Please check your email and password.",
    'auth.errors.generic': 'Something went wrong. Please try again.',
    'auth.login.title': 'Welcome Back',
    'auth.login.description': 'Sign in to your account to continue playing',
    'auth.register.title': 'Create Account',
    'auth.register.description': 'Join Cool Casino today and start playing',
  },
  es: {
    'auth.errors.invalidCredentials': 'No pudimos iniciar tu sesión. Por favor, revisa tu correo y contraseña.',
    'auth.errors.generic': 'Algo salió mal. Inténtalo de nuevo.',
    'auth.login.title': 'Bienvenido de nuevo',
    'auth.login.description': 'Inicia sesión para continuar jugando',
    'auth.register.title': 'Crear cuenta',
    'auth.register.description': 'Únete a Cool Casino y empieza a jugar',
  },
};

export function setLocale(locale: Locale) {
  currentLocale = locale;
}

export function getLocale(): Locale {
  return currentLocale;
}

export function t(key: string, fallback?: string): string {
  const dict = dictionaries[currentLocale] || dictionaries.en;
  return dict[key] ?? dictionaries.en[key] ?? fallback ?? key;
}

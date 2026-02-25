import { I18nOptions, AcceptLanguageResolver, QueryResolver, HeaderResolver } from 'nestjs-i18n';
import * as path from 'path';

export function i18nOptions(directory): I18nOptions {
  return {
    fallbackLanguage: 'tr',
    fallbacks: {
      en: 'en',
      tr: 'tr',
    },
    loaderOptions: {
      path: path.join(directory, '/i18n/'),
      watch: true,
    },
    /**
     * Burada resolver(s) tanımlıyoruz.
     * En az bir tane olması şart.
     */
    resolvers: [
      new AcceptLanguageResolver(), // "Accept-Language" başlığından dili okur
      new QueryResolver(['lang']), // URL query parametrelerinden dili okur (örn. ?lang=en)
      // new HeaderResolver(['x-custom-lang']), // Belirli bir header'dan dili okur
    ],
  };
}

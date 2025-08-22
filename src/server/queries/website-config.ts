

export type PropertiesConfig = {
  title: string;
  subtitle: string;
  buttonText: string;
  itemsPerPage?: number;
  defaultSort?: string;
};

export const getPropertiesConfig = (): PropertiesConfig => {
  return {
  "title": "Nuestras propiedades",
  "subtitle": "Encuentra tu opción ideal",
  "itemsPerPage": 6,
  "defaultSort": "price-desc",
  "buttonText": "Ver Todas"
};
}

export type SEOConfig = {
  title: string;
  description: string;
  name?: string;
  image?: string;
  url?: string;
  telephone?: string;
  email?: string;
  keywords?: string[] | string; // Support both array and string formats
  ogImage?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogUrl?: string;
  ogSiteName?: string;
  ogLocale?: string;
  ogType?: string;
  twitterCard?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
};

export const getSEOConfig = (): SEOConfig => {
  return {
  "description": "Tu socio de confianza en el mercado inmobiliario. Especialistas en pisos, casas y locales de lujo. Más de 500 propiedades \n  vendidas en León y España.",
  "email": "info@acropolis-realestate.com",
  "keywords": ["inmobiliaria", "propiedades", "pisos", "casas", "venta", "alquiler", "León", "España", "lujo"],
  "name": "Acropolis Bienes Raíces",
  "ogDescription": "Descubre propiedades premium en las mejores ubicaciones de España. Más de 15 años de experiencia en el sector \n  inmobiliario.",
  "ogImage": "/images/og-image.jpg",
  "ogLocale": "es_ES",
  "ogSiteName": "Acropolis Bienes Raíces",
  "ogTitle": "Inmobiliaria Acrópolis | Encuentra Tu Propiedad Ideal",
  "ogType": "website",
  "ogUrl": "https://acropolis-realestate.com",
  "telephone": "+34 987 123 456",
  "title": "Inmobiliaria Acrópolis - Propiedades Premium en España",
  "url": "https://acropolis-realestate.com"
};
}

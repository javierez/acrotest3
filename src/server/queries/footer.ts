
import type { FooterProps } from "../../lib/data";

export const getFooterProps = (): FooterProps | null => {
  return {
  "companyName": "Acropolis Bienes Raíces",
  "description": "Tu socio de confianza para encontrar la propiedad perfecta. Con años de experiencia y dedicación a la excelencia, te ayudamos a tomar decisiones inmobiliarias informadas.",
  "socialLinks": {
  "facebook": "https://facebook.com/acropolisrealestate",
  "linkedin": "https://linkedin.com/company/acropolisrealestate",
  "twitter": "https://twitter.com/acropolisRE",
  "instagram": "https://instagram.com/acropolisrealestate"
},
  "officeLocations": [{
  "name": "León",
  "address": ["123 Avenida Inmobiliaria", "León, CL 24001", "España"],
  "phone": "+34 987 123 456",
  "email": "leon@acropolis-realestate.com"
}, {
  "name": "Madrid",
  "address": ["456 Calle Gran Vía", "Madrid, MD 28013", "España"],
  "phone": "+34 910 234 567",
  "email": "madrid@acropolis-realestate.com"
}, {
  "name": "Barcelona",
  "address": ["789 Passeig de Gràcia", "Barcelona, CT 08007", "España"],
  "phone": "+34 934 567 890",
  "email": "barcelona@acropolis-realestate.com"
}],
  "quickLinksVisibility": {
  "inicio": true,
  "propiedades": true,
  "nosotros": true,
  "reseñas": true,
  "contacto": true,
  "comprar": false,
  "alquilar": false,
  "vender": false
},
  "propertyTypesVisibility": {
  "pisos": true,
  "casas": true,
  "locales": true,
  "solares": true,
  "garajes": true
},
  "copyright": "© 2025 Acropolis Bienes Raíces. Todos los derechos reservados."
};
}

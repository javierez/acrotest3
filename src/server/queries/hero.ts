import type { HeroProps } from "../../lib/data";

// Using React cache to memoize the query
export const getHeroProps = (): HeroProps | null => {
  return {
  "title": "Venta y alquiler de pisos en León",
  "subtitle": "Busca tu piso o casa ideal",
  "backgroundImage": "https://inmobiliariaacropolis.s3.us-east-1.amazonaws.com/website/ChatGPT+Image+Aug+15%2C+2025%2C+12_51_18+PM.png",
  "findPropertyButton": "Explorar Propiedadess",
  "contactButton": "Contáctanos"
};
}

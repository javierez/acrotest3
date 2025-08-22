

export type ContactProps = {
  title: string;
  subtitle: string;
  messageForm: boolean;
  address: boolean;
  phone: boolean;
  mail: boolean;
  schedule: boolean;
  map: boolean;
  // Contact information fields
  offices: Array<{
    id: string;
    name: string;
    address: {
      street: string;
      city: string;
      state: string;
      country: string;
    };
    phoneNumbers: {
      main: string;
      sales: string;
    };
    emailAddresses: {
      info: string;
      sales: string;
    };
    scheduleInfo: {
      weekdays: string;
      saturday: string;
      sunday: string;
    };
    mapUrl: string;
    isDefault?: boolean;
  }>;
};

export const getContactProps = (): ContactProps | null => {
  return {
  "title": "Contacta con Nosotros",
  "subtitle": "Estamos aquí para ayudarte en tu próximo paso inmobiliario",
  "messageForm": true,
  "address": true,
  "phone": true,
  "mail": true,
  "schedule": true,
  "map": true,
  "offices": [{
  "id": "leon",
  "name": "Oficina de León",
  "address": {
  "street": "123 Avenida Inmobiliaria",
  "city": "León",
  "state": "CL",
  "country": "España"
},
  "phoneNumbers": {
  "main": "+34 987 123 456",
  "sales": "+34 987 123 457"
},
  "emailAddresses": {
  "info": "leon@acropolis-realestate.com",
  "sales": "ventas.leon@acropolis-realestate.com"
},
  "scheduleInfo": {
  "weekdays": "Lunes a Viernes: 9:00 - 18:00",
  "saturday": "Sábado: 12:00 - 14:00",
  "sunday": "Domingo: Cerrado"
},
  "mapUrl": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2923.8278533985427!2d-5.569259684526154!3d42.59872697917133!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd374a0c2c000001%3A0x400f8d1ce997580!2sLe%C3%B3n!5e0!3m2!1ses!2ses!4v1647881234567!5m2!1ses!2ses",
  "isDefault": true
}, {
  "id": "madrid",
  "name": "Oficina de Madrid",
  "address": {
  "street": "456 Calle Gran Vía",
  "city": "Madrid",
  "state": "MD",
  "country": "España"
},
  "phoneNumbers": {
  "main": "+34 910 234 567",
  "sales": "+34 910 234 568"
},
  "emailAddresses": {
  "info": "madrid@acropolis-realestate.com",
  "sales": "ventas.madrid@acropolis-realestate.com"
},
  "scheduleInfo": {
  "weekdays": "Lunes a Viernes: 9:30 - 19:00",
  "saturday": "Sábado: 10:00 - 15:00",
  "sunday": "Domingo: Cerrado"
},
  "mapUrl": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3037.4301046875!2d-3.7022426845974537!3d40.41995597936578!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd42287e472b3b8f%3A0x6a4f71889c8b3b8f!2sGran%20V%C3%ADa%2C%20Madrid!5e0!3m2!1ses!2ses!4v1647881234567!5m2!1ses!2ses"
}]
};
}

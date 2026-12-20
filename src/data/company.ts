// Firemní údaje na jednom místě (kontakt, patička, strukturovaná data).
export const company = {
  name: 'RASCON Construction',
  legalName: 'RASCON Construction s.r.o.',
  founded: 2022,
  companyId: '14280299',
  vatId: 'CZ14280299',
  phone: '+420739316574',
  email: 'info@rascon.cz',
  address: { street: 'Hlučkova 813/12', locality: 'Praha 9 – Letňany', postalCode: '199 00' },
  contactPerson: {
    name: 'Vladimír Raš',
    phone: '+420739316574',
    email: 'vladimir.ras@rascon.cz',
    linkedin: 'https://www.linkedin.com/in/vladim%C3%ADr-ra%C5%A1-ba54b231/',
  },
  social: [
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/rascon-construction/' },
    { name: 'Instagram', url: 'https://www.instagram.com/rascon_construction/' },
    { name: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61579614524490' },
  ],
} as const;

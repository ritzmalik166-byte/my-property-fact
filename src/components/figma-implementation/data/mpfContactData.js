export const contactAsset = (filename) => `/figma-implementation/assets/contact/${filename}`;

export const CONTACT_TRUST_ITEMS = [
  { id: 'rera', label: 'RERA Verified', dotColor: 'var(--mpf-gold-vivid)' },
  { id: 'cities', label: '25+ Cities', dotColor: 'var(--mpf-green-alt)' },
  { id: 'projects', label: '500+ Projects', dotColor: 'var(--mpf-gold-vivid)' },
  { id: 'transparent', label: '100% Transparent', dotColor: 'var(--mpf-green-alt)' },
];

// Matches official contact-us/NewContactUs.jsx options
export const CONTACT_INTEREST_OPTIONS = [
  'Residential Property',
  'Commercial Property',
  'Plot / Land',
  'Investment / Advisory',
  'Other',
];

export const CONTACT_INFO_CARDS = [
  {
    id: 'phone',
    title: '+91 8920024793',
    subtitle: 'Call Us • Mon–Sun, 9:30am – 6:30pm',
    href: 'tel:+918920024793',
    icon: 'phone',
  },
  {
    id: 'email',
    title: 'social@mypropertyfact.com',
    subtitle: 'Email Us for property & advisory enquiries.',
    href: 'mailto:social@mypropertyfact.com',
    icon: 'mail',
  },
  {
    id: 'address',
    title: 'Sector 142, Noida',
    subtitle: '7th Floor, Tower A2, Corporate Park, Noida, Uttar Pradesh, India',
    href: '#contact-office-map',
    icon: 'pin',
  },
];

export const CONTACT_OFFICE = {
  title: 'Ansal Corporate Park, Noida',
  address: '7th Floor, Tower A2, Sector 142, Noida, Uttar Pradesh, India',
  mapEmbedBaseUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3506.2218239019567!2d77.4114103!3d28.502973100000002!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce9cc1ae0ebad%3A0xc60e4de11898150c!2sMy%20Property%20Fact!5e0!3m2!1sen!2sin!4v1777278399978!5m2!1sen!2sin',
  directionsUrl:
    'https://maps.app.goo.gl/KDTyn61YoLTgAqdPA',
};

export const CONTACT_IMAGES = {
  formBackground: contactAsset('contact-form-bg.png'),
  formCardPhoto: contactAsset('contact-card-building.png'),
};

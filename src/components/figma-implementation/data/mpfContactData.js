export const contactAsset = (filename) => `/figma-implementation/assets/contact/${filename}`;

export const CONTACT_TRUST_ITEMS = [
  { id: 'rera', label: 'RERA Verified', dotColor: '#eab308' },
  { id: 'cities', label: '25+ Cities', dotColor: '#12382c' },
  { id: 'projects', label: '500+ Projects', dotColor: '#eab308' },
  { id: 'transparent', label: '100% Transparent', dotColor: '#12382c' },
];

export const CONTACT_INTEREST_OPTIONS = [
  'Residential Property',
  'Commercial Property',
  'New Launch',
  'Plots & Land',
  'Luxury Villas & Penthouses',
];

export const CONTACT_INFO_CARDS = [
  {
    id: 'phone',
    variant: 'dark',
    title: '+91 8920024793',
    subtitle: 'Call Us • Mon–Sun, 9:30am – 7:00pm',
    href: 'tel:+918920024793',
    icon: 'phone',
  },
  {
    id: 'email',
    variant: 'light',
    title: 'social@mypropertyfact.com',
    subtitle: 'Email Us for property & advisory enquiries.',
    href: 'mailto:social@mypropertyfact.com',
    icon: 'mail',
  },
  {
    id: 'address',
    variant: 'light',
    title: 'Sector 142, Noida',
    subtitle: '7th Floor, Tower A2, Corporate Park, Noida, Uttar Pradesh, India',
    href: '#contact-office-map',
    icon: 'pin',
  },
];

export const CONTACT_OFFICE = {
  title: 'Ansal Corporate Park, Noida',
  address: '7th Floor, Tower A2, Sector 142, Noida, Uttar Pradesh, India',
  mapEmbedUrl:
    'https://maps.google.com/maps?q=Ansal%20Corporate%20Park,%20Tower%20A2,%20Sector%20142,%20Noida,%20Uttar%20Pradesh,%20India&t=&z=15&ie=UTF8&iwloc=&output=embed',
  directionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Ansal+Corporate+Park+Tower+A2+Sector+142+Noida+Uttar+Pradesh+India',
};

export const CONTACT_IMAGES = {
  formBackground: contactAsset('contact-form-bg.png'),
  formCardPhoto: contactAsset('contact-card-building.png'),
};

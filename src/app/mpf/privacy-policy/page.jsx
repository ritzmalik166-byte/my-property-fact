import { fetchCityData, getAllProjects } from '@/app/_global_components/masterFunction';
import { buildSocialMetadata } from '@/lib/seoSocialMetadata';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { slimProjectListForListing } from '@/lib/slimProjectListing';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';
import MpfPrivacyPolicyClient from '@/components/figma-implementation/components/subpages/MpfPrivacyPolicyClient';

export const revalidate = 60;

const privacyTitle = 'Privacy Policy | My Property Fact';
const privacyDescription =
  'Read the My Property Fact privacy policy and data handling practices.';

export const metadata = {
  title: privacyTitle,
  description: privacyDescription,
  alternates: {
    canonical: '/mpf/privacy-policy',
  },
  ...buildSocialMetadata({
    title: privacyTitle,
    description: privacyDescription,
    path: '/mpf/privacy-policy',
  }),
};

const PRIVACY_SECTIONS = [
  {
    id: '1',
    title: 'Scope and Roles',
    content:
      'This policy applies to personal data collected through our website/app, APIs, WhatsApp and phone interactions, marketing campaigns, events, and offline forms later digitized by MPF. MPF acts as a Data Fiduciary where it determines purpose and means, and selected vendors act as Data Processors under contract.',
  },
  {
    id: '2',
    title: 'Data We Collect',
    content:
      'We may collect identity and contact details, role/professional details, listing and enquiry details, usage and technical data, communication records, marketing attribution data, and payment/KYC metadata where applicable.',
  },
  {
    id: '3',
    title: 'Sources of Data',
    content:
      'Data is collected from you directly, through automated technologies (cookies/SDKs/logs), and from partners based on your activity such as developers, brokers, service providers, and analytics vendors.',
  },
  {
    id: '4',
    title: 'Lawful Grounds',
    content:
      'Processing is based on consent, contractual necessity, legal obligations, and certain legitimate uses permitted by applicable law. You can withdraw consent at any time, and we will apply the change prospectively.',
  },
  {
    id: '5',
    title: 'Purposes of Processing',
    content:
      'We process data to provide core services, communicate service updates, maintain security and fraud prevention, improve products, personalize experience, perform analytics, and run marketing with consent/opt-out controls.',
  },
  {
    id: '6',
    title: 'Sharing and Disclosure',
    content:
      'We do not sell personal data. Data may be shared with counterparties you engage, contracted processors, legal authorities when required, and during corporate restructuring events with appropriate safeguards.',
  },
  {
    id: '7',
    title: 'Security and Retention',
    content:
      'We use administrative, technical, and organizational safeguards and retain personal data only as long as necessary for defined purposes or legal compliance, after which data is deleted or anonymized.',
  },
  {
    id: '8',
    title: 'Your Rights',
    content:
      'Subject to verification and legal limits, you may request access, correction, completion, deletion, consent withdrawal, grievance redressal, and nomination rights as per applicable law.',
  },
  {
    id: '9',
    title: "Children's Privacy",
    content:
      'Our platform is intended for adults (18+). We do not knowingly collect personal data from children.',
  },
  {
    id: '10',
    title: 'Contact and Grievance',
    content:
      'For privacy requests and grievance support, contact us at: social@mypropertyfact.com',
  },
];

export default async function MpfPrivacyPolicyPage() {
  const [cityListRaw, allProjectsRaw] = await Promise.all([
    fetchCityData().catch(() => []),
    getAllProjects().catch(() => []),
  ]);

  const rawCities = Array.isArray(cityListRaw) ? cityListRaw : [];
  const allProjects = slimProjectListForListing(
    Array.isArray(allProjectsRaw) ? allProjectsRaw : []
  );
  const navCities = rawCities.map(slimCityForNav);
  const directoryRows = mapDirectoryData(navCities, allProjects);

  return (
    <MpfPrivacyPolicyClient
      sections={PRIVACY_SECTIONS}
      directoryRows={directoryRows}
    />
  );
}

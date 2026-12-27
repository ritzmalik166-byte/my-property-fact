import MpfEmiCalculatorClient from '@/components/figma-implementation/components/subpages/MpfEmiCalculatorClient';
import { EMI_CALCULATOR_FAQ_ITEMS } from '@/app/(home)/emi-calculator/emiCalculatorFaqItems';
import JsonLdScript from '@/app/_global_components/jsonLd/JsonLdScript';
import { buildFaqJsonLd } from '@/app/_global_components/jsonLd/buildJsonLd';
import {
  fetchAllProjects,
  fetchCityData,
} from '@/app/_global_components/masterFunction';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';

export const revalidate = 120;

export const metadata = {
  title: 'Home Loan EMI Calculator | Calculate Monthly Housing Loan EMI | My Property Fact',
  description:
    'Calculate your monthly home loan EMI, total interest payable, and overall repayment schedule instantly using the My Property Fact EMI Calculator.',
  alternates: {
    canonical: '/mpf/emi-calculator',
  },
};

export default async function MpfEmiCalculatorPage() {
  const [cityListRaw, allProjectsRaw] = await Promise.all([
    fetchCityData().catch(() => []),
    fetchAllProjects().catch(() => []),
  ]);

  const cityList = Array.isArray(cityListRaw) ? cityListRaw.map(slimCityForNav) : [];
  const directoryRows = mapDirectoryData(cityList, allProjectsRaw || []);

  return (
    <>
      <JsonLdScript data={buildFaqJsonLd(EMI_CALCULATOR_FAQ_ITEMS)} />
      <MpfEmiCalculatorClient directoryRows={directoryRows} />
    </>
  );
}


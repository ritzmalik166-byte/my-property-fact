import MpfHomeLoanCalculatorClient from '@/components/figma-implementation/components/subpages/MpfHomeLoanCalculatorClient';
import {
  fetchAllProjects,
  fetchCityData,
} from '@/app/_global_components/masterFunction';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';

export const revalidate = 120;

export const metadata = {
  title: 'Home Loan Eligibility Calculator | Check Your Loan Amount Online | My Property Fact',
  description:
    'Estimate how much home loan you can get based on monthly income, existing EMIs, tenure, and interest rate with the My Property Fact Loan Eligibility Calculator.',
  alternates: {
    canonical: '/mpf/home-loan-calculator',
  },
};

export default async function MpfHomeLoanCalculatorPage() {
  const [cityListRaw, allProjectsRaw] = await Promise.all([
    fetchCityData().catch(() => []),
    fetchAllProjects().catch(() => []),
  ]);

  const cityList = Array.isArray(cityListRaw) ? cityListRaw.map(slimCityForNav) : [];
  const directoryRows = mapDirectoryData(cityList, allProjectsRaw || []);

  return <MpfHomeLoanCalculatorClient directoryRows={directoryRows} />;
}


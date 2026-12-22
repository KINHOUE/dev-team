import { LegalPage } from '../components/legal/LegalPage';
import { legalPages } from '../content/site';

export function CgvPage() {
  return <LegalPage content={legalPages.cgv} />;
}

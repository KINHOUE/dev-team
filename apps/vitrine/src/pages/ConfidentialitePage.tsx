import { LegalPage } from '../components/legal/LegalPage';
import { legalPages } from '../content/site';

export function ConfidentialitePage() {
  return <LegalPage content={legalPages.confidentialite} />;
}

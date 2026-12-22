import { LegalPage } from '../components/legal/LegalPage';
import { legalPages } from '../content/site';

export function MentionsLegalesPage() {
  return <LegalPage content={legalPages.mentionsLegales} />;
}

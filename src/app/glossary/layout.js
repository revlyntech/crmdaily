import { GLOSSARY_TERMS } from '../../lib/glossary';

export const metadata = {
  title: {
    default: `CRM Glossary: ${GLOSSARY_TERMS.length} CRM and GTM Terms Defined`,
    template: '%s | CRM Daily',
  },
  description: 'Plain-English definitions of the CRM, RevOps, GTM, sales metrics, AI and marketing terms revenue teams use, from ARR and MEDDIC to custom objects and webhooks.',
  alternates: { canonical: 'https://www.crmdaily.co/glossary' },
};

export default function GlossaryLayout({ children }) {
  return children;
}

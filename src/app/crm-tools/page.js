import CRMTools from '../../views/CRMTools';

export const metadata = {
  title: 'CRM and Sales Tools Directory',
  description:
    'Browse CRM, sales engagement, data and revenue tools in one directory, plus free interactive tools such as a CRM matcher and an ROI calculator.',
  alternates: { canonical: 'https://www.crmdaily.co/crm-tools' },
};

export default function Page() {
  return <CRMTools />;
}

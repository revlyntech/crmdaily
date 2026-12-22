import Newsletter from '../../views/Newsletter';

export const metadata = {
  title: 'CRM Daily Digest: Free CRM and GTM Newsletter',
  description:
    'Get the free CRM Daily Digest: top CRM stories, a tool spotlight and one practical GTM or RevOps idea by email. Unsubscribe anytime.',
  alternates: { canonical: 'https://www.crmdaily.co/newsletter' },
};

export default function Page() {
  return <Newsletter />;
}

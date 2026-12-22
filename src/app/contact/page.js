import Contact from '../../views/Contact';

export const metadata = {
  title: 'Contact CRM Daily',
  description:
    'Send CRM Daily a news tip, article pitch, correction or sponsorship question using the contact form or by email.',
  alternates: { canonical: 'https://www.crmdaily.co/contact' },
};

export default function Page() {
  return <Contact />;
}

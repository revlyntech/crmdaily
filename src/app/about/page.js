import About from '../../views/About';

export const metadata = {
  title: 'About CRM Daily: Who We Are and What We Cover',
  description:
    'CRM Daily is a free daily publication on CRM, GTM and RevOps, powered by Revlyn. See what we cover, how often we publish and who is behind it.',
  alternates: { canonical: 'https://www.crmdaily.co/about' },
};

export default function Page() {
  return <About />;
}

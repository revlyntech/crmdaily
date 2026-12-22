import IndustriesHub from "@/components/industries/IndustriesHub";

export const metadata = {
  title: "CRM by Industry",
  alternates: { canonical: "https://www.crmdaily.co/industries" },
  description: "How CRM software applies differently across 24 industries, from manufacturing to wealth management.",
};

export default function Page() {
  return <IndustriesHub />;
}
import Alternatives from "@/components/tools/Alternatives";

export const metadata = {
  alternates: { canonical: "https://www.crmdaily.co/tools/alternatives" },
  title: "CRM Alternatives: Switching Guides",
  description: "Thinking of leaving your current CRM? See alternatives and migration guidance for switching from popular platforms, including what to check before you move.",
};

export default function Page() {
  return <Alternatives />;
}

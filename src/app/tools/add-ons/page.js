import AddOns from "@/components/tools/AddOns";

export const metadata = {
  alternates: { canonical: "https://www.crmdaily.co/tools/add-ons" },
  title: "CRM Add-Ons and Integrations Worth Knowing",
  description: "A list of the integrations and add-ons that extend a CRM, and what each one adds to your stack, so you can see what to bolt on before you buy.",
};

export default function Page() {
  return <AddOns />;
}

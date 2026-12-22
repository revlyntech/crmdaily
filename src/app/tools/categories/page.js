import Categories from "@/components/tools/Categories";

export const metadata = {
  alternates: { canonical: "https://www.crmdaily.co/tools/categories" },
  title: "CRM Categories: Every CRM Grouped by Type",
  description: "Browse CRMs grouped by type so you can work out which category of tool fits your team before you compare individual products.",
};

export default function Page() {
  return <Categories />;
}

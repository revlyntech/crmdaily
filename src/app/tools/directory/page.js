import Directory from "@/components/tools/Directory";

export const metadata = {
  alternates: { canonical: "https://www.crmdaily.co/tools/directory" },
  title: "CRM Directory: Browse Every CRM We Cover",
  description: "A full directory of the CRM platforms we cover, with pricing tier, category and best-fit team size for each so you can scan options quickly.",
};

export default function Page() {
  return <Directory />;
}

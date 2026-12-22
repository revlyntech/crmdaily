import Compare from "@/components/tools/Compare";

export const metadata = {
  alternates: { canonical: "https://www.crmdaily.co/tools/compare" },
  title: "Compare CRMs Side by Side: Up to 4 at Once",
  description: "Pick up to four CRMs and compare pricing, team-size fit and key strengths side by side in a single table so the trade-offs are easy to see.",
};

export default function Page() {
  return <Compare />;
}

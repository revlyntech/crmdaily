import DoYouNeedCRM from "@/components/tools/DoYouNeedCRM";

export const metadata = {
  alternates: { canonical: "https://www.crmdaily.co/tools/do-you-need-a-crm" },
  title: "Do You Need a CRM? Take the 5-Question Quiz",
  description: "Not sure your business needs a CRM yet? Answer five quick questions and get a scored recommendation on whether to adopt one now or wait.",
};

export default function Page() {
  return <DoYouNeedCRM />;
}

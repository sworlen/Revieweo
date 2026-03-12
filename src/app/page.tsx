import { HomepageClient } from "@/components/modules/HomepageClient";

export default function HomePage({
  searchParams,
}: {
  searchParams?: { category?: string };
}) {
  const category = searchParams?.category;

  return <HomepageClient category={category} />;
}

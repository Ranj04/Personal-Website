import { getJsonLd } from "@/lib/site";

export function JsonLd() {
  const jsonLd = JSON.stringify(getJsonLd()).replace(/</g, "\\u003c");

  return (
    <script type="application/ld+json">{jsonLd}</script>
  );
}


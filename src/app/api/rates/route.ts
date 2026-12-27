import { latestQuotes, snapshot, usable } from "@/utils/exchange";
export const dynamic = "force-dynamic";
async function feed(path: string) {
  const response = await fetch("https://www.cbn.gov.ng/api/" + path, {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error("CBN unavailable");
  return response.json();
}
export async function GET() {
  try {
    const [usd, other] = await Promise.all([
      feed("GetAllNFEM_RatesGRAPH"),
      feed("GetAllExchangeRatesGRAPH"),
    ]);
    const quotes = latestQuotes(usd, other);
    if (quotes)
      return Response.json(quotes, {
        headers: { "Cache-Control": "public, max-age=600" },
      });
  } catch {
    /* Allow a recent verified snapshot while the bank is unavailable. */
  }
  if (usable(snapshot)) return Response.json({ ...snapshot, cached: true });
  return Response.json({ error: "No recent CBN publication" }, { status: 503 });
}

import { NextRequest, NextResponse } from "next/server";
import { getSignalHistory, type SignalHistoryPoint } from "@/lib/db";

export async function GET(req: NextRequest) {
  const tickers = (req.nextUrl.searchParams.get("tickers") ?? "")
    .split(",").map((t) => t.trim().toUpperCase()).filter(Boolean);
  const hours = parseInt(req.nextUrl.searchParams.get("hours") ?? "24", 10);

  if (tickers.length === 0) {
    return NextResponse.json({ points: [] });
  }

  const points: SignalHistoryPoint[] = await getSignalHistory(tickers, hours);
  return NextResponse.json({ points });
}

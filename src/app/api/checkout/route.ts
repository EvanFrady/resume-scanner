import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getReport } from "@/lib/reportStore";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const stripeSecret = process.env.STRIPE_SECRET_KEY;
    if (!stripeSecret) {
      return NextResponse.json({ error: "Stripe not configured." }, { status: 500 });
    }

    const stripe = new Stripe(stripeSecret, { apiVersion: "2024-11-20" });
    const body = await request.json().catch(() => null) as { reportId?: string } | null;
    const reportId = body?.reportId;

    if (!reportId) {
      return NextResponse.json({ error: "reportId is required." }, { status: 400 });
    }

    const report = getReport(reportId);
    if (!report) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }

    if (report.paid) {
      return NextResponse.json({ error: "Report already unlocked." }, { status: 400 });
    }

    const origin =
      process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin || "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { name: "Unlock resume report" },
            unit_amount: 499,
          },
          quantity: 1,
        },
      ],
      success_url: `${origin}/report/${reportId}?status=success`,
      cancel_url: `${origin}/report/${reportId}?status=cancel`,
      metadata: { reportId },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Checkout error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

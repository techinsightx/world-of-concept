/* eslint-disable */
import { NextRequest, NextResponse } from "next/server";

// Important for Vercel/Next.js serverless
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RazorpayOrderResponse = {
  id?: string;
  amount?: number;
  currency?: string;
  receipt?: string;
  status?: string;
  error?: {
    code?: string;
    description?: string;
    reason?: string;
    field?: string;
  };
};

function sanitizeReceipt(value: unknown): string {
  const base =
    typeof value === "string" && value.trim().length > 0
      ? value.trim()
      : `woc_${Date.now()}`;

  // Razorpay receipt should be alphanumeric-ish and not too long
  return base
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 40);
}

function getRazorpayKeys() {
  const keyId = (
    process.env.RAZORPAY_KEY_ID ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
    ""
  ).trim();

  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();

  return { keyId, keySecret };
}

export async function POST(request: NextRequest) {
  try {
    let body: any = {};

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON body.",
        },
        { status: 400 }
      );
    }

    const rawAmount = body.amount;
    const amount =
      typeof rawAmount === "number" ? rawAmount : Number(rawAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid amount. Amount must be a positive number.",
        },
        { status: 400 }
      );
    }

    // Razorpay expects amount in paise
    const amountInPaise = Math.round(amount * 100);

    // Safe minimum: ₹1
    if (amountInPaise < 100) {
      return NextResponse.json(
        {
          success: false,
          message: "Minimum payment amount is ₹1.",
        },
        { status: 400 }
      );
    }

    const currency = String(body.currency || "INR").toUpperCase();

    // For now World of Concept is INR-based
    if (currency !== "INR") {
      return NextResponse.json(
        {
          success: false,
          message: "Only INR payments are supported right now.",
        },
        { status: 400 }
      );
    }

    const { keyId, keySecret } = getRazorpayKeys();

    if (!keyId || !keySecret) {
      console.error(
        "Razorpay keys missing. Check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel environment variables."
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Razorpay keys are not configured properly on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel and redeploy.",
        },
        { status: 500 }
      );
    }

    const receipt = sanitizeReceipt(body.receipt);

    const notes: Record<string, string> = {
      platform: "World of Concept",
      created_at: new Date().toISOString(),
    };

    // Merge safe string notes if frontend sends any
    if (body.notes && typeof body.notes === "object") {
      Object.entries(body.notes).forEach(([k, v]) => {
        if (typeof v === "string" || typeof v === "number") {
          notes[k] = String(v).slice(0, 50);
        }
      });
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

    const razorpayResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency,
        receipt,
        notes,
      }),
    });

    const data = (await razorpayResponse
      .json()
      .catch(() => ({}))) as RazorpayOrderResponse;

    if (!razorpayResponse.ok || !data.id) {
      console.error("Razorpay order creation failed:", {
        status: razorpayResponse.status,
        data,
      });

      const message =
        data.error?.description ||
        data.error?.reason ||
        `Razorpay order creation failed with status ${razorpayResponse.status}.`;

      const status =
        razorpayResponse.status >= 400 && razorpayResponse.status < 500
          ? razorpayResponse.status
          : 500;

      return NextResponse.json(
        {
          success: false,
          message,
          errorCode: data.error?.code || "ORDER_CREATE_FAILED",
        },
        { status }
      );
    }

    return NextResponse.json({
      success: true,
      orderId: data.id,
      amount: data.amount ?? amountInPaise,
      currency: data.currency ?? currency,
      keyId,
      receipt: data.receipt ?? receipt,
      status: data.status ?? "created",
    });
  } catch (error) {
    console.error("Unhandled create-order error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Internal server error while creating payment order. Check Vercel logs for exact reason.",
      },
      { status: 500 }
    );
  }
}
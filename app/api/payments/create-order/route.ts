/* eslint-disable */
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

// Initialize Razorpay Instance dynamically inside the function 
// to ensure environment variables are loaded correctly in Serverless environments like Vercel.
let razorpayInstance: any = null;

async function getRazorpay() {
  if (!razorpayInstance) {
    try {
      // Dynamic import to avoid bundling issues with native modules if any
      const Razorpay = require("razorpay");
      
      const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID;
      const keySecret = process.env.RAZORPAY_KEY_SECRET;

      if (!keyId || !keySecret) {
        throw new Error("Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET in environment variables.");
      }

      razorpayInstance = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });
    } catch (error) {
      console.error("❌ Failed to initialize Razorpay:", error);
      throw error;
    }
  }
  return razorpayInstance;
}

export async function POST(request: NextRequest) {
  try {
    // 1. Parse Request Body
    const body = await request.json();
    const { amount, currency = "INR", receipt } = body;

    // 2. Strict Validation (Security Check)
    if (!amount || typeof amount !== "number" || amount <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid amount. Amount must be a positive number." },
        { status: 400 }
      );
    }

    // Convert Rupees to Paise (Razorpay expects smallest unit)
    const amountInPaise = Math.round(amount * 100);

    // Generate a unique receipt ID if not provided
    const finalReceipt = receipt || `woc_receipt_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // 3. Initialize Razorpay
    const rzp = await getRazorpay();

    // 4. Create Order via Razorpay API
    const options = {
      amount: amountInPaise,
      currency: currency.toUpperCase(),
      receipt: finalReceipt,
      notes: {
        platform: "World of Concept",
        timestamp: new Date().toISOString(),
      },
    };

    const order = await rzp.orders.create(options);

    if (!order || !order.id) {
      throw new Error("Failed to create order in Razorpay.");
    }

    // 5. Return Success Response
    return NextResponse.json({
      success: true,
      orderId: order.id,       // This is the REAL Razorpay Order ID
      amount: order.amount,     // In Paise
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID, // Pass public key to frontend
      receipt: order.receipt,
      status: order.status,
    });

  } catch (error: unknown) {
    console.error("❌ Razorpay Order Creation Error:", error);
    
    let errorMessage = "Internal server error while creating payment order.";
    let statusCode = 500;

    if (error instanceof Error) {
      errorMessage = error.message;
      
      // Handle specific Razorpay errors if needed
      if (errorMessage.includes("Missing")) {
        statusCode = 500; // Config error
      } else if (errorMessage.includes("invalid") || errorMessage.includes("validation")) {
        statusCode = 400; // Bad request
      }
    }

    return NextResponse.json(
      { 
        success: false, 
        message: errorMessage,
        debug: process.env.NODE_ENV === 'development' ? String(error) : undefined
      },
      { status: statusCode }
    );
  }
}
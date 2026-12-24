/* eslint-disable */
"use client";

import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import PaymentButton from "@/components/PaymentButton";
import Link from "next/link";
import DynamicBackground from "@/components/DynamicBackground";
import SiteFooter from "@/components/SiteFooter";
import { 
  ArrowLeft, ShieldCheck, CreditCard, Lock, 
  CheckCircle2, AlertTriangle, BookOpen 
} from "lucide-react";

// Injected Keyframes for Dual Waves (Same as Home/Dashboard for consistency)
const PAYMENT_STYLES = `
@keyframes waveFlowLeft {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}
@keyframes waveFlowRight {
  0% { transform: translateX(-50%); }
  100% { transform: translateX(0); }
}

.matte-section-wrapper {
  position: relative;
  overflow: hidden;
  isolation: isolate;
}

.wave-container {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  mix-blend-mode: screen; /* Glows over dark bg */
  opacity: 0.4;
}

.wave-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 200%;
  height: 100%;
  background-size: 50% 100%;
  background-repeat: repeat-x;
}

.wave-left {
  animation: waveFlowLeft 22s linear infinite;
  background-image: 
    radial-gradient(circle at 20% 50%, rgba(239, 68, 68, 0.15), transparent 60%),
    radial-gradient(circle at 80% 20%, rgba(34, 211, 238, 0.15), transparent 60%),
    radial-gradient(circle at 50% 80%, rgba(167, 139, 250, 0.15), transparent 60%);
}

.wave-right {
  animation: waveFlowRight 28s linear infinite;
  background-image: 
    radial-gradient(circle at 30% 30%, rgba(249, 115, 22, 0.12), transparent 60%),
    radial-gradient(circle at 70% 70%, rgba(34, 197, 94, 0.12), transparent 60%),
    radial-gradient(circle at 50% 10%, rgba(59, 130, 246, 0.12), transparent 60%);
}

.content-overlay {
  position: relative;
  z-index: 10;
}

/* Matte Text Utilities */
.text-matte-primary {
  color: #f8fafc; /* slate-50 */
  text-shadow: 0 2px 10px rgba(0,0,0,0.3);
}
.text-matte-secondary {
  color: #cbd5e1; /* slate-300 */
}
`;

// Static BG Images for this page
const PAYMENT_BG_IMAGES = ["/gallery2.jpg", "/gallery5.jpg", "/gallery8.jpg"];

export default function TestPaymentPage() {
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);

  // Extract dynamic data from URL
  const rawCourseName = searchParams.get("course") || "General Course Enrollment";
  const rawPriceStr = searchParams.get("price") || "499";
  
  // Parse Price safely
  const parsedPrice = useMemo(() => {
    // Remove non-numeric characters except decimal point
    const cleanNumber = parseFloat(rawPriceStr.replace(/[^0-9.-]+/g,""));
    return isNaN(cleanNumber) ? 499 : Math.abs(cleanNumber);
  }, [rawPriceStr]);

  // Determine if it's a specific known course for better display or generic
  const isSpecificCourse = !rawCourseName.includes("General");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-[100dvh] bg-slate-950 flex items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading Secure Checkout...</div>
      </div>
    );
  }

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col bg-slate-950 text-slate-100 transition-colors duration-700">
      <style dangerouslySetInnerHTML={{ __html: PAYMENT_STYLES }} />

      {/* ==============================
          BACKGROUND ENGINE
          ============================== */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <DynamicBackground images={PAYMENT_BG_IMAGES} zoomType="in" density={0.6} interactive={false} showGrid={false} />
        
        {/* Dark Overlay to ensure matte look */}
        <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm" />

        {/* --- DUAL RAINBOW WAVE LAYERS --- */}
        <div className="wave-container z-[3]">
          <div className="wave-layer wave-left" />
          <div className="wave-layer wave-right" />
        </div>
      </div>

      {/* ==============================
          MAIN CONTENT AREA
          ============================== */}
      <main className="relative z-10 flex-grow flex items-center justify-center p-4 sm:p-6 lg:p-8 pb-24">
        
        <div className="content-overlay w-full max-w-md mx-auto animate-fade-in-up">
          
          {/* Back Link */}
          <div className="mb-6 flex justify-start">
            <Link 
              href="/dashboard" 
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white text-xs sm:text-sm font-bold transition-all duration-300 backdrop-blur-md group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Dashboard पर वापस जाएं
            </Link>
          </div>

          {/* Payment Card Container */}
          <div className="relative bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl shadow-black/40 overflow-hidden ring-1 ring-white/5">
            
            {/* Header Section of Card */}
            <div className="p-6 sm:p-8 border-b border-white/5 bg-gradient-to-b from-white/5 to-transparent">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black text-matte-primary tracking-tight leading-none mb-2">
                    Secure Checkout
                  </h1>
                  <p className="text-matte-muted text-xs sm:text-sm font-medium flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-green-400" />
                    Protected by Razorpay
                  </p>
                </div>
                
                {/* Live Status Badge */}
                <span className="px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-300 text-[10px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                  Live
                </span>
              </div>
            </div>

            {/* Body Section */}
            <div className="p-6 sm:p-8 space-y-6">
              
              {/* Course Details */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl border border-white/5">
                  <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-lg font-extrabold text-white leading-snug truncate">
                      {rawCourseName}
                    </h2>
                    <p className="text-slate-400 text-xs sm:text-sm">
                      By RK Sir | World of Concept
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                  <span>Lifetime Access & Updates Included</span>
                </div>
              </div>

              {/* Price Display */}
              <div className="flex items-end justify-between pt-4 pb-4 border-t border-white/5">
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide mb-1">Total Amount</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl sm:text-5xl font-black text-white drop-shadow-lg">₹{parsedPrice}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-500 font-medium">One-time payment</p>
                  <p className="text-[10px] text-orange-400 font-bold">GST Inclusive</p>
                </div>
              </div>

              {/* Payment Button Component */}
              <div className="pt-2">
                <PaymentButton 
                  courseId={`dynamic_${Date.now()}`} // Unique ID for each session
                  courseTitle={rawCourseName} 
                  amountInRupees={parsedPrice} 
                />
              </div>

              {/* Security Note */}
              <div className="flex items-center justify-center gap-2 text-[10px] sm:text-xs text-slate-500 font-medium pt-2">
                <Lock className="w-3 h-3" />
                <span>Your financial data is encrypted end-to-end.</span>
              </div>
            </div>

            {/* Optional: Show Test Cards ONLY if in Development Mode (Optional Logic) */}
            {/* Uncomment below if you want to keep the hint visible during testing phase */}
            {/*
            <div className="px-6 sm:px-8 pb-6 sm:pb-8">
              <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-4 backdrop-blur-sm">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="text-amber-200 font-bold text-xs sm:text-sm mb-1">Developer Note</h3>
                    <p className="text-amber-100/70 text-[10px] sm:text-xs leading-relaxed">
                      If you are testing with Razorpay Test Keys, use card number <strong>4111 1111 1111 1111</strong>.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            */}

          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/?$/, "/");
const BROKER_AUTH_SECRET = process.env.BROKER_AUTH_INTERNAL_SECRET || "";

// Demo Post Property account: User ID + password login (maps to demo phone 9000000001).
const DEMO_USER_ID = process.env.DEMO_LOGIN_USER_ID || "demo";
const DEMO_PASSWORD = process.env.DEMO_LOGIN_PASSWORD || "Demo@1234";
const DEMO_PHONE = "9000000001";

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

async function backend(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Broker-Auth-Secret": BROKER_AUTH_SECRET },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

export async function POST(request) {
  try {
    const { userId, password } = await request.json();
    if (!userId || !password) {
      return NextResponse.json({ success: false, message: "Enter your User ID and password" }, { status: 400 });
    }

    const idOk = safeEqual(String(userId).trim().toLowerCase(), DEMO_USER_ID.toLowerCase());
    const pwOk = safeEqual(String(password), DEMO_PASSWORD);
    if (!idOk || !pwOk) {
      return NextResponse.json({ success: false, message: "Invalid User ID or password" }, { status: 401 });
    }

    if (!API_BASE || !BROKER_AUTH_SECRET) {
      return NextResponse.json({ success: false, message: "Authentication service is not configured." }, { status: 503 });
    }

    // Demo phone always gets OTP 1234 from the backend; use it server-side to sign in.
    const sent = await backend("app/auth/phone/send-otp", { phone: DEMO_PHONE });
    const otp = sent.data.otp || sent.data.otpCode;
    if (!sent.res.ok || !otp) {
      return NextResponse.json({ success: false, message: sent.data.message || "Could not sign in" }, { status: sent.res.status || 502 });
    }

    const { res, data } = await backend("app/auth/phone/login", { phone: DEMO_PHONE, otp: String(otp) });
    if (!res.ok) {
      return NextResponse.json({ success: false, message: data.message || data.error || "Could not sign in" }, { status: res.status });
    }
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ success: false, message: error?.message || "Login failed. Please try again." }, { status: 500 });
  }
}

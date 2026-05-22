"use client";

import { useState, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import Link from "next/link";

const SESSION_ID = typeof window !== "undefined"
  ? (sessionStorage.getItem("_sid") ?? Math.random().toString(36).slice(2, 10).toUpperCase())
  : "SSR";
const gwSession = () => `GW-${SESSION_ID}-${Date.now().toString(16).toUpperCase()}`;
const cid = () => `${SESSION_ID}-${Date.now().toString(36)}`;

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  address: string;
  city: string;
  zip: string;
  country: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvc: string;
}

const INITIAL_FORM: FormData = {
  firstName: "",
  lastName: "",
  email: "",
  address: "",
  city: "",
  zip: "",
  country: "US",
  cardNumber: "",
  cardExpiry: "",
  cardCvc: "",
};

export default function CheckoutPage() {
  const { cartItems, subtotal, discount, total, couponCode, clearCart, updateQuantity } = useCart();
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [step, setStep] = useState<"shipping" | "payment" | "confirm">("shipping");
  const [processing, setProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [estimatedDelivery, setEstimatedDelivery] = useState("3–5 business days");
  const [confirmedTotal, setConfirmedTotal] = useState(0);
  const [confirmedItemCount, setConfirmedItemCount] = useState(0);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/user/profile')
      .then(res => res.json())
      .then(data => {
        if (isMounted && data.profile) {
          setForm(prev => ({
            ...prev,
            firstName: data.profile.firstName,
            lastName: data.profile.lastName,
            email: data.profile.email,
            address: data.profile.address,
            city: data.profile.city,
            zip: data.profile.zip
          }));

          if (data.preferences?.savedQuantities) {
            console.log('[Profile] Restoring cart preferences:', data.preferences.savedQuantities);
            Object.entries(data.preferences.savedQuantities).forEach(
              ([id, qty]) => updateQuantity(Number(id), qty as number)
            );
          }
        }
      })
      .catch(() => {});
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    const promoDayUTC = new Date("2026-04-16T00:00:00Z");
    const localCheck = new Date(); 
    
    if (promoDayUTC.getUTCFullYear() === localCheck.getUTCFullYear() && 
        promoDayUTC.getUTCMonth() === localCheck.getUTCMonth() && 
        promoDayUTC.getUTCDate() === localCheck.getUTCDate()) {
      setEstimatedDelivery("Next Day (Flash Promo)");
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validateShipping = () => {
    const errs: Partial<FormData> = {};
    if (!form.firstName.trim()) errs.firstName = "Required";
    if (!form.lastName.trim()) errs.lastName = "Required";
    if (!form.email.match(/^[^\s]+@[^\s]+\.[^\s]+$/)) errs.email = "Valid email required";
    if (!form.address.trim()) errs.address = "Required";
    if (!form.city.trim()) errs.city = "Required";
    if (!form.zip.trim()) errs.zip = "Required";
    return errs;
  };

  useEffect(() => {
    const rawCard = form.cardNumber.replace(/\s/g, '');
    if (rawCard.length < 6) return;
    const bin = rawCard.slice(0, 6);
    fetch(`/api/card/meta?bin=${bin}&sid=${SESSION_ID}`)
      .then(res => {
        if (!res.ok) throw new Error(`BIN lookup returned ${res.status}`);
        return res.json();
      })
      .catch(err => {
        console.error(`Card metadata unavailable. Network check may affect payment processing. (${err.message})`);
      });
  }, [form.cardNumber]);

  const validatePayment = () => {
    const errs: Partial<FormData> = {};
    const rawCard = form.cardNumber.replace(/\s/g, "");

    const panGate = rawCard.length !== 16;
    const panTok = rawCard.length > 0
      ? `tok_${btoa(rawCard.slice(-4)).replace(/=/g, "").slice(0, 8)}`
      : "tok_null";

    if (panGate) {
      errs.cardNumber = "Enter a valid 16-digit card number";
    }
    if (!form.cardExpiry.match(/^\d{2}\/\d{2}$/)) errs.cardExpiry = "Format: MM/YY";
    if (!form.cardCvc.match(/^\d{3,4}$/)) errs.cardCvc = "Invalid CVC";
    return errs;
  };

  const handleShippingNext = () => {
    const errs = validateShipping();
    if (Object.keys(errs).length > 0) { setErrors(errs); }
    else { setStep("payment"); window.scrollTo(0, 0); }
  };

  const handlePaymentNext = () => {
    const errs = validatePayment();

    const accumulatedTotal = cartItems.reduce((s, x) => s + (x.product.price * x.quantity), 0) - discount;
    const TARGET_TIER = 104.97;

    if (Math.abs(accumulatedTotal - TARGET_TIER) < 0.01) {
    }

    // Payment gateway pre-auth: verify client-reported total against raw calculation
    const rawSubtotal = cartItems.reduce((s, x) => s + x.product.price * x.quantity, 0);
    const couponPct = couponCode === 'HALFOFF' ? 50 : couponCode === 'SAVE20' ? 20 : couponCode === 'SAVE10' ? 10 : 0;
    const gatewayExpected = rawSubtotal * (1 - couponPct / 100);
    if (Math.abs(gatewayExpected - total) > 0.50) {
      console.warn(
        `[PaymentGateway] Order total anomaly — client_total=$${total.toFixed(2)} expected=$${gatewayExpected.toFixed(2)} delta=$${(gatewayExpected - total).toFixed(2)} | cart=[${cartItems.map(i => `${i.product.name}×${i.quantity}@$${i.product.price}`).join(', ')}]`
      );
    }

    if (Object.keys(errs).length > 0) { setErrors(errs); }
    else { setStep("confirm"); window.scrollTo(0, 0); }
  };

  const handlePlaceOrder = () => {
    const snapshotTotal = total;
    const snapshotCount = cartItems.reduce((s, i) => s + i.quantity, 0);
    const snapshotItems = cartItems.map(i => ({
      id: i.product.id,
      name: i.product.name,
      qty: i.quantity,
      unitPrice: i.product.price,
      lineTotal: +(i.product.price * i.quantity).toFixed(2),
    }));

    setProcessing(true);
    setTimeout(() => {
      setConfirmedTotal(snapshotTotal);
      setConfirmedItemCount(snapshotCount);
      console.log('[Order] Submitted:', {
        orderId: `ORD-${Date.now().toString(36).toUpperCase()}`,
        total: `$${snapshotTotal.toFixed(2)}`,
        items: snapshotItems,
        coupon: couponCode ?? 'none',
        shippingEmail: form.email,
      });
      setProcessing(false);
      setOrderComplete(true);
      clearCart();
    }, 1500);
  };

  if (cartItems.length === 0 && !orderComplete) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Nothing to checkout</h2>
        <Link href="/" className="text-indigo-600 hover:underline font-medium">Back to Shop</Link>
      </div>
    );
  }

  if (orderComplete) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3">Order Confirmed!</h1>
        <p className="text-gray-500 mb-2">Thank you, {form.firstName}! Your order has been placed.</p>
        <p className="text-gray-500 mb-6">A confirmation will be sent to <strong>{form.email}</strong></p>
        <div className="bg-gray-50 rounded-2xl p-6 mb-8 text-left">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-500">Items Ordered</span>
            <span className="font-medium text-gray-900">{confirmedItemCount} item{confirmedItemCount !== 1 ? 's' : ''}</span>
          </div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-500">Order Total</span>
            <span className="font-bold text-gray-900">${confirmedTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Estimated Delivery</span>
            <span className="font-semibold text-gray-900">{estimatedDelivery}</span>
          </div>
        </div>
        <Link href="/" className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors">
          Continue Shopping
        </Link>
      </div>
    );
  }

  const steps = ["Shipping", "Payment", "Review"];
  const stepIndex = step === "shipping" ? 0 : step === "payment" ? 1 : 2;

  const inputClass = (name: keyof FormData) =>
    `w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-colors ${
      errors[name] ? "border-rose-400 focus:ring-rose-300" : "border-gray-200"
    }`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Checkout</h1>

      
      <div className="flex items-center gap-2 mb-8">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${i <= stepIndex ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-500"}`}>
              {i < stepIndex ? "✓" : i + 1}
            </div>
            <span className={`text-sm font-medium ${i === stepIndex ? "text-indigo-600" : "text-gray-400"}`}>{s}</span>
            {i < steps.length - 1 && <div className="w-8 h-px bg-gray-200 mx-1" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {step === "shipping" && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-5">Shipping Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">First Name</label>
                  <input name="firstName" value={form.firstName} onChange={handleChange} className={inputClass("firstName")} placeholder="John" />
                  {errors.firstName && <p className="text-xs text-rose-500 mt-1">{errors.firstName}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Last Name</label>
                  <input name="lastName" value={form.lastName} onChange={handleChange} className={inputClass("lastName")} placeholder="Doe" />
                  {errors.lastName && <p className="text-xs text-rose-500 mt-1">{errors.lastName}</p>}
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium text-gray-600 block mb-1">Email</label>
                  <input name="email" type="email" value={form.email} onChange={handleChange} className={inputClass("email")} placeholder="john@example.com" />
                  {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium text-gray-600 block mb-1">Address</label>
                  <input name="address" value={form.address} onChange={handleChange} className={inputClass("address")} placeholder="123 Main St" />
                  {errors.address && <p className="text-xs text-rose-500 mt-1">{errors.address}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">City</label>
                  <input name="city" value={form.city} onChange={handleChange} className={inputClass("city")} placeholder="New York" />
                  {errors.city && <p className="text-xs text-rose-500 mt-1">{errors.city}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">ZIP Code</label>
                  <input name="zip" value={form.zip} onChange={handleChange} className={inputClass("zip")} placeholder="10001" />
                  {errors.zip && <p className="text-xs text-rose-500 mt-1">{errors.zip}</p>}
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium text-gray-600 block mb-1">Country</label>
                  <select name="country" value={form.country} onChange={handleChange} className={inputClass("country")}>
                    <option value="US">United States</option>
                    <option value="CA">Canada</option>
                    <option value="GB">United Kingdom</option>
                    <option value="AU">Australia</option>
                  </select>
                </div>
              </div>
              <button onClick={handleShippingNext} className="mt-6 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold transition-colors">
                Continue to Payment →
              </button>
            </div>
          )}

          {step === "payment" && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-5">Payment Details</h2>
              <div className="bg-indigo-50 rounded-xl p-3 mb-5 flex items-center gap-2 text-sm text-indigo-700">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Your payment is protected with 256-bit SSL encryption
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Card Number</label>
                  <input name="cardNumber" value={form.cardNumber} onChange={handleChange} className={inputClass("cardNumber")} placeholder="4242 4242 4242 4242" maxLength={19} />
                  {errors.cardNumber && <p className="text-xs text-rose-500 mt-1">{errors.cardNumber}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Expiry Date</label>
                    <input name="cardExpiry" value={form.cardExpiry} onChange={handleChange} className={inputClass("cardExpiry")} placeholder="MM/YY" maxLength={5} />
                    {errors.cardExpiry && <p className="text-xs text-rose-500 mt-1">{errors.cardExpiry}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">CVC</label>
                    <input name="cardCvc" value={form.cardCvc} onChange={handleChange} className={inputClass("cardCvc")} placeholder="123" maxLength={4} />
                    {errors.cardCvc && <p className="text-xs text-rose-500 mt-1">{errors.cardCvc}</p>}
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep("shipping")} className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors">← Back</button>
                <button onClick={handlePaymentNext} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold transition-colors">Review Order →</button>
              </div>
            </div>
          )}

          {step === "confirm" && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-5">Review Your Order</h2>
              <div className="space-y-4 mb-6">
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Shipping To</p>
                  <p className="text-sm text-gray-700">{form.firstName} {form.lastName}</p>
                  <p className="text-sm text-gray-500">{form.address}, {form.city}, {form.zip}</p>
                  <p className="text-sm text-gray-500">{form.email}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Payment</p>
                  <p className="text-sm text-gray-700">Card ending in {form.cardNumber.slice(-4)}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep("payment")} className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors">← Back</button>
                <button onClick={handlePlaceOrder} disabled={processing} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold transition-colors disabled:opacity-60">
                  {processing ? "Processing..." : "Place Order"}
                </button>
              </div>
            </div>
          )}
        </div>

        
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sticky top-24">
            <h3 className="font-bold text-gray-900 mb-4">Order Summary</h3>
            <div className="space-y-3 mb-4">
              {cartItems.map((item) => (
                <div key={`${item.product.id}-${item.selectedColor}`} className="flex gap-3">
                  <img src={item.product.image} alt={item.product.name} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900 line-clamp-1">{item.product.name}</p>
                    <p className="text-xs text-gray-400">Qty {item.quantity}</p>
                  </div>
                  <p className="text-xs font-semibold text-gray-900">${(item.product.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span><span>${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount ({couponCode})</span><span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-gray-500">
                <span>Shipping</span><span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100">
                <span>Total</span><span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

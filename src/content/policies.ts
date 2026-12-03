import { brand } from "@/lib/brand";
import exported from "./policies.json"; // shipping and refund text, exported from the old Shopify store

export type PolicyKind = "privacyPolicy" | "termsOfService" | "shippingPolicy" | "refundPolicy";
type Policy = { title: string; body: string };

// Plain-language versions written for this site's own stack. Have them reviewed before launch.
const updated = "<p>Last updated: December 3, 2026</p>";
const contact = `<p>Questions or grievances: use the <a href="/contact">contact form</a> or email ${brand.email}.</p>`;

const privacy = `${updated}
<p>This policy explains what personal information ${brand.name} collects when you use this website, and how it is used.</p>
<h2>What we collect</h2>
<ul>
<li><strong>Account:</strong> your name, email and a securely hashed password when you create an account.</li>
<li><strong>Orders:</strong> your name, email, mobile number, delivery address, PIN code, the items you bought, your payment method and, for UPI payments, the UPI reference number you give us.</li>
<li><strong>Messages and reviews:</strong> what you send through the contact form or write in a review.</li>
<li><strong>Launch updates:</strong> your email if you sign up for them.</li>
<li><strong>Your colour choice</strong> on the site is stored only in your own browser.</li>
</ul>
<p>We do not collect card or bank details. UPI payments go directly from your UPI app to our bank account.</p>
<h2>How we use it</h2>
<p>Only to run your account, process and deliver your orders, send you order updates, reply to your messages, and send launch updates you asked for. We do not sell your information or use it for advertising.</p>
<h2>Who processes it</h2>
<ul>
<li>Vercel hosts the website.</li>
<li>Neon stores accounts and orders in its database.</li>
<li>Google (Gmail) sends our emails.</li>
<li>Telegram delivers order alerts to our own team.</li>
<li>The courier receives your name, phone and address to deliver your order.</li>
</ul>
<h2>How long we keep it</h2>
<p>Order records are kept as long as tax and accounting law requires. You can ask us to delete your account and any data we are not required to keep.</p>
<h2>Your choices</h2>
<p>Every launch-update email has an unsubscribe link. You can ask to see, correct or delete your information at any time.</p>
<h2>Contact</h2>
${contact}`;

const terms = `${updated}
<p>These terms apply when you use this website or buy from ${brand.name}. By placing an order you agree to them.</p>
<h2>Orders and prices</h2>
<p>Prices are in Indian rupees and include GST. Shipping within India is free. An order is accepted once it is confirmed: right away for cash on delivery, or once we have received your UPI payment.</p>
<h2>Payment</h2>
<p>You can pay by UPI or cash on delivery. If a UPI order's payment reference is not sent within 5 minutes of ordering, it is cancelled automatically. If we cannot verify a UPI payment, we will contact you before cancelling.</p>
<h2>Stock and cancellations</h2>
<p>If an item sells out or we cannot fulfil your order, we will cancel it and refund anything you paid in full. You may cancel an order before it ships by contacting us.</p>
<h2>Delivery, returns and refunds</h2>
<p>See our <a href="/shipping">shipping policy</a> and <a href="/refunds">refund policy</a>.</p>
<h2>Warranty</h2>
<p>Products carry the warranty described on their product page. This does not limit your rights under Indian consumer protection law.</p>
<h2>Your account</h2>
<p>Keep your password private. You are responsible for orders placed from your account. Reviews you post must be your own honest experience. We may remove reviews or messages that are abusive or unlawful.</p>
<h2>Liability</h2>
<p>We are not liable for indirect losses or for delays caused by events outside our control. Nothing in these terms limits liability that cannot be limited by law.</p>
<h2>Governing law</h2>
<p>These terms are governed by the laws of India.</p>
<h2>Contact</h2>
${contact}`;

export const policies: Record<PolicyKind, Policy> = {
  privacyPolicy: { title: "Privacy policy", body: privacy },
  termsOfService: { title: "Terms of service", body: terms },
  shippingPolicy: exported.shipping,
  refundPolicy: exported.refunds,
};

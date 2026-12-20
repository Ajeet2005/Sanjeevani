/*
 * ContactPage.jsx — Sanjeevani Contact Us (/contact).
 * Static informational page: contact details card + message form (no backend).
 * Domain note: copy avoids medical advice / consultations; pharmacists give
 * prescription and order support only.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/authStore.js';
import { useMessaging } from '../../context/messagingStore.js';

const BRAND = '#1C57B8';

const CONTACT_ITEMS = [
  {
    icon: (
      <>
        <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
        <path d="M21 16v2a4 4 0 0 1-4 4h-5" />
      </>
    ),
    title: '24/7 Pharmacist Support',
    lines: ['Talk to a verified pharmacist anytime for medicine queries, prescription review, and order support.'],
  },
  {
    icon: (
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    ),
    title: 'Phone Number',
    lines: ['+977-01-5900000'],
  },
  {
    icon: (
      <>
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </>
    ),
    title: 'Email Address',
    lines: ['support@sanjeevani.com'],
  },
  {
    icon: (
      <>
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </>
    ),
    title: 'Head Office & Pharmacy Hub',
    lines: ['Lakeside, Pokhara, Nepal', 'Kathmandu Office, Nepal'],
  },
  {
    icon: (
      <>
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </>
    ),
    title: 'Operating Hours',
    lines: ['Customer Support: 24/7 • Pharmacy Helpline: 24/7'],
  },
];

const SOCIALS = [
  {
    label: 'Facebook',
    href: 'https://facebook.com',
    path: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z',
  },
  {
    label: 'Instagram',
    href: 'https://instagram.com',
    icon: (
      <>
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </>
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://linkedin.com',
    icon: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
  {
    label: 'X',
    href: 'https://x.com',
    path: 'M18.9 2H22l-7.1 8.1L23.3 22h-6.6l-5.2-6.9L5.6 22H2.5l7.6-8.7L1.3 2h6.8l4.7 6.3L18.9 2zm-1.2 18h1.7L7.4 3.9H5.6L17.7 20z',
  },
];

const INPUT_CLASS =
  'w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition-colors focus:border-[#1C57B8] focus:ring-2 focus:ring-[#1C57B8]/15';

function ContactIcon({ children }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/15" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </span>
  );
}

export default function ContactPage() {
  const { user } = useAuth();
  const { createSupportConversation } = useMessaging();
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 140));
      const name = String(form.get('name') || '').trim();
      const email = String(form.get('email') || '').trim();
      const phone = String(form.get('phone') || '').trim();
      const role = String(form.get('role') || 'General Visitor');
      const subject = String(form.get('subject') || 'General enquiry');
      const orderId = String(form.get('orderId') || '').trim();
      const message = String(form.get('message') || '').trim();
      if (!name || !email || !message) throw new Error('Please complete all required fields.');
      const id = createSupportConversation({
        category: subject,
        relatedReference: orderId,
        firstMessage: message,
        contact: { name, email, phone, role },
      });
      if (!id) throw new Error('We could not save your request. Please try again.');
      formElement.reset();
      setFeedback({ type: 'success', text: `Your demo support request was saved in this browser. Reference: ${id}.` });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message || 'Your request could not be submitted. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-sm">
          <Link to="/" className="text-[#64748B] transition-colors hover:text-[#1C57B8]">
            Home
          </Link>
          <span className="mx-2 text-[#94A3B8]" aria-hidden="true">/</span>
          <span className="font-medium text-[#0F172A]">Contact Us</span>
        </nav>

        {/* Header */}
        <header className="mx-auto mt-10 mb-10 max-w-2xl text-center">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#1C57B8]">
            Get in Touch
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Contact Sanjeevani Support
          </h1>
          <p className="mt-4 text-base text-[#475569]">
            Have a question about an order, medicine, or rental? Our team and verified pharmacists are here to help.
          </p>
        </header>

        {/* Two-card main section */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left card — Contact Information */}
          <section
            className="relative overflow-hidden rounded-2xl bg-[#1C57B8] p-8 text-white shadow-sm lg:col-span-5"
            aria-labelledby="contact-info-title"
          >
            {/* Decorative watermark */}
            <svg
              className="pointer-events-none absolute -bottom-10 -right-10 h-72 w-72 text-white/10"
              viewBox="0 0 200 200"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M40 26v24a26 26 0 0 0 52 0V26" />
              <path d="M40 26h16M76 26h16" />
              <path d="M66 76v34a28 28 0 0 0 56 0v-10" />
              <circle cx="122" cy="92" r="12" />
              <path d="M150 40h12M156 34v12" />
            </svg>

            <div className="relative">
              <h2 id="contact-info-title" className="text-2xl font-bold">
                Contact Information
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/85">
                Reach out directly for orders, prescription support, or rental equipment help.
              </p>

              <ul className="mt-8 space-y-6">
                {CONTACT_ITEMS.map((item) => (
                  <li key={item.title} className="flex gap-4">
                    <ContactIcon>{item.icon}</ContactIcon>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold">{item.title}</h3>
                      {item.lines.map((line) => (
                        <p key={line} className="mt-1 text-sm leading-relaxed text-white/85">
                          {line}
                        </p>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>

              {/* Social buttons */}
              <div className="mt-10 flex items-center gap-3">
                {SOCIALS.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white transition-transform hover:scale-105"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill={social.path ? BRAND : 'none'}
                      stroke={social.path ? 'none' : BRAND}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      {social.path ? <path d={social.path} /> : social.icon}
                    </svg>
                  </a>
                ))}
              </div>
            </div>
          </section>

          {/* Right card — Form */}
          <section
            className="rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm lg:col-span-7"
            aria-labelledby="contact-form-title"
          >
            <h2 id="contact-form-title" className="text-2xl font-bold text-[#0F172A]">
              Send Us a Message
            </h2>
            <p className="mt-2 text-sm text-[#475569]">
              Fill out the form below and our team will get back to you within 2 hours.
            </p>

            {feedback && (
              <p role={feedback.type === 'error' ? 'alert' : 'status'} className={`mt-5 rounded-xl border px-3.5 py-3 text-xs font-semibold ${feedback.type === 'error' ? 'border-red-200 bg-red-50 text-red-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>
                {feedback.text}
                {feedback.type === 'success' && user?.role === 'customer' && <span> Open <Link to="/account/support" className="underline">your support conversations</Link> to continue the demo chat.</span>}
              </p>
            )}

            <form className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold text-[#0F172A]">
                  Full Name<span className="text-[#1C57B8]">*</span>
                </label>
                <input id="contact-name" name="name" type="text" required placeholder="Enter your full name" className={INPUT_CLASS} />
              </div>

              <div>
                <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-[#0F172A]">
                  Email Address<span className="text-[#1C57B8]">*</span>
                </label>
                <input id="contact-email" name="email" type="email" required placeholder="example@email.com" className={INPUT_CLASS} />
              </div>

              <div>
                <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-semibold text-[#0F172A]">
                  Phone Number
                </label>
                <input id="contact-phone" name="phone" type="tel" placeholder="+977-98XXXXXXXX" className={INPUT_CLASS} />
              </div>

              <div>
                <label htmlFor="contact-role" className="mb-1.5 block text-sm font-semibold text-[#0F172A]">
                  I’m Contacting As<span className="text-[#1C57B8]">*</span>
                </label>
                <select id="contact-role" name="role" required defaultValue="" className={INPUT_CLASS}>
                  <option value="" disabled>Select an option</option>
                  <option value="Customer">Customer</option>
                  <option value="Vendor">Vendor</option>
                  <option value="General Visitor">General Visitor</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-semibold text-[#0F172A]">
                  Subject<span className="text-[#1C57B8]">*</span>
                </label>
                <select id="contact-subject" name="subject" required defaultValue="" className={INPUT_CLASS}>
                  <option value="" disabled>Select a subject</option>
                  <option value="Order-Related Issue">Order-Related Issue</option>
                  <option value="Payment Issue">Payment Issue</option>
                  <option value="Product Inquiry">Product Inquiry</option>
                  <option value="Rental Inquiry">Rental Inquiry</option>
                  <option value="Vendor-Related Inquiry">Vendor-Related Inquiry</option>
                  <option value="Account Issue">Account Issue</option>
                  <option value="Feedback or Suggestion">Feedback or Suggestion</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-order" className="mb-1.5 block text-sm font-semibold text-[#0F172A]">
                  Order ID (Optional)
                </label>
                <input id="contact-order" name="orderId" type="text" placeholder="#ORD-2026-8412" className={INPUT_CLASS} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold text-[#0F172A]">
                  Message<span className="text-[#1C57B8]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="4"
                  required
                  placeholder="Please describe your query or issue in detail..."
                  className={`${INPUT_CLASS} resize-y`}
                />
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1C57B8] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#164696] focus:outline-none focus:ring-2 focus:ring-[#1C57B8]/30"
                >
                  {isSubmitting ? 'Sending…' : 'Send Message'}
                  <span aria-hidden="true">→</span>
                </button>
                <p className="mt-4 text-xs leading-relaxed text-[#64748B]">
                  * Required fields. Your personal and medical data is securely processed in accordance with our privacy policy.
                </p>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

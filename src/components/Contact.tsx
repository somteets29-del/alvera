import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Copy, Mail, MessageCircle } from 'lucide-react';
import { BRAND, SERVICES, buildWhatsAppUrl } from '../data/content';
import { useReveal } from '../lib/useReveal';
import { SectionHeader } from './SectionHeader';

interface ContactProps {
  preselectedService: string;
}

interface FormValues {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  description: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  projectType?: string;
  description?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Contact({ preselectedService }: ContactProps) {
  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    phone: '',
    projectType: preselectedService || SERVICES[0].formOptionValue,
    description: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [confirmedPayload, setConfirmedPayload] = useState<FormValues | null>(null);
  const [copied, setCopied] = useState(false);
  const { ref: channelsRef, revealed: channelsRevealed } = useReveal<HTMLDivElement>(0.12);
  const { ref: formRef, revealed: formRevealed } = useReveal<HTMLDivElement>(0.12);

  useEffect(() => {
    if (preselectedService) {
      setValues((prev) => ({ ...prev, projectType: preselectedService }));
      setConfirmedPayload(null);
    }
  }, [preselectedService]);

  const validate = (data: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!data.name.trim()) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!data.email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_PATTERN.test(data.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const digitsCount = data.phone.replace(/\D/g, '').length;
    if (!data.phone.trim()) {
      nextErrors.phone = 'Please enter a phone or WhatsApp number.';
    } else if (digitsCount < 7) {
      nextErrors.phone = 'Please enter a complete phone number.';
    }
    if (!data.projectType.trim()) {
      nextErrors.projectType = 'Please select a property or project type.';
    }
    if (!data.description.trim() || data.description.trim().length < 10) {
      nextErrors.description = 'Please share a brief description of your space or project.';
    }
    return nextErrors;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }
    setConfirmedPayload({
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      projectType: values.projectType,
      description: values.description.trim(),
    });
    setCopied(false);
  };

  const formatEnquiryMessage = (payload: FormValues) => {
    return [
      'Hello ALVERA Interiors, I would like to enquire about a project.',
      '',
      `Name: ${payload.name}`,
      `Email: ${payload.email}`,
      `Phone: ${payload.phone}`,
      `Project Type: ${payload.projectType}`,
      `Project Brief: ${payload.description}`,
    ].join('\n');
  };

  const buildMailtoLink = (payload: FormValues) => {
    const subject = `Project Enquiry — ${payload.projectType} (${payload.name})`;
    const body = formatEnquiryMessage(payload);
    return `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleCopy = async () => {
    if (!confirmedPayload) return;
    try {
      await navigator.clipboard.writeText(formatEnquiryMessage(confirmedPayload));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      className="scroll-mt-24 py-20 sm:py-28 lg:py-32 px-5 sm:px-8 lg:px-12 bg-[#F5F2EC]"
    >
      <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Column: Direct Channels */}
        <div
          ref={channelsRef}
          className={`lg:col-span-5 space-y-8 editorial-slide-left ${
            channelsRevealed ? 'is-revealed' : ''
          }`}
        >
          <SectionHeader
            eyebrow="Contact"
            title="Let's Talk About Your Space."
            description="Planning a holiday home, furnishing an investment property, or looking to bring a new interior vision to life? Get in touch with ALVERA Interiors to discuss your project."
          />

          <div className="space-y-4 pt-2">
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-4 p-5 bg-[#FFFFFF] border border-[#B7A99A]/35 hover:border-[#292824] transition-colors"
            >
              <div className="flex items-center gap-4">
                <span className="w-10 h-10 bg-[#E7DED2] text-[#292824] inline-flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <span className="block font-sans text-[10px] uppercase tracking-[0.2em] text-[#51463D]">
                    WhatsApp
                  </span>
                  <span className="font-sans text-base font-medium text-[#292824]">
                    {BRAND.whatsappDisplay}
                  </span>
                </div>
              </div>
              <ArrowUpRight
                className="w-4 h-4 text-[#51463D] group-hover:text-[#292824] transition-colors"
                aria-hidden="true"
              />
            </a>

            <a
              href={`mailto:${BRAND.email}`}
              className="group flex items-center justify-between gap-4 p-5 bg-[#FFFFFF] border border-[#B7A99A]/35 hover:border-[#292824] transition-colors"
            >
              <div className="flex items-center gap-4">
                <span className="w-10 h-10 bg-[#E7DED2] text-[#292824] inline-flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <span className="block font-sans text-[10px] uppercase tracking-[0.2em] text-[#51463D]">
                    Email
                  </span>
                  <span className="font-sans text-base font-medium text-[#292824] break-all">
                    {BRAND.email}
                  </span>
                </div>
              </div>
              <ArrowUpRight
                className="w-4 h-4 text-[#51463D] group-hover:text-[#292824] transition-colors"
                aria-hidden="true"
              />
            </a>

            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 pt-2 font-sans text-xs uppercase tracking-[0.18em] text-[#51463D] hover:text-[#292824] underline underline-offset-4 decoration-[#B7A99A]"
            >
              <span>Instagram: {BRAND.instagramHandle}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Right Column: Validated Enquiry Form with Disclosed WhatsApp / Email Fallback */}
        <div
          ref={formRef}
          className={`lg:col-span-7 bg-[#FFFFFF] border border-[#B7A99A]/35 p-6 sm:p-10 editorial-float ${
            formRevealed ? 'is-revealed' : ''
          }`}
        >
          {!confirmedPayload ? (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div className="space-y-1 border-b border-[#B7A99A]/30 pb-4">
                <h3 className="font-serif text-2xl sm:text-3xl text-[#292824]">
                  Project Enquiry
                </h3>
                <p className="font-sans text-xs sm:text-sm font-light text-[#51463D]">
                  Complete the details below to prepare your enquiry for WhatsApp or email.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="enquiry-name"
                    className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#51463D]"
                  >
                    Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="enquiry-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={values.name}
                    onChange={(e) => {
                      setValues((v) => ({ ...v, name: e.target.value }));
                      if (errors.name) setErrors((err) => ({ ...err, name: undefined }));
                    }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'enquiry-name-error' : undefined}
                    placeholder="Your full name"
                    className="w-full px-4 py-3 bg-[#F5F2EC] border border-[#B7A99A]/50 text-[#292824] placeholder:text-[#B7A99A] font-sans text-sm focus:border-[#292824] focus:outline-none"
                  />
                  {errors.name && (
                    <p id="enquiry-name-error" role="alert" className="text-xs text-[#8B2E2E]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="enquiry-email"
                    className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#51463D]"
                  >
                    Email <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="enquiry-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={values.email}
                    onChange={(e) => {
                      setValues((v) => ({ ...v, email: e.target.value }));
                      if (errors.email) setErrors((err) => ({ ...err, email: undefined }));
                    }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'enquiry-email-error' : undefined}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 bg-[#F5F2EC] border border-[#B7A99A]/50 text-[#292824] placeholder:text-[#B7A99A] font-sans text-sm focus:border-[#292824] focus:outline-none"
                  />
                  {errors.email && (
                    <p id="enquiry-email-error" role="alert" className="text-xs text-[#8B2E2E]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="enquiry-phone"
                    className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#51463D]"
                  >
                    Phone Number <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="enquiry-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={values.phone}
                    onChange={(e) => {
                      setValues((v) => ({ ...v, phone: e.target.value }));
                      if (errors.phone) setErrors((err) => ({ ...err, phone: undefined }));
                    }}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'enquiry-phone-error' : undefined}
                    placeholder="+971 50 000 0000"
                    className="w-full px-4 py-3 bg-[#F5F2EC] border border-[#B7A99A]/50 text-[#292824] placeholder:text-[#B7A99A] font-sans text-sm focus:border-[#292824] focus:outline-none"
                  />
                  {errors.phone && (
                    <p id="enquiry-phone-error" role="alert" className="text-xs text-[#8B2E2E]">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="enquiry-type"
                    className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#51463D]"
                  >
                    Property or Project Type <span aria-hidden="true">*</span>
                  </label>
                  <select
                    id="enquiry-type"
                    name="projectType"
                    required
                    value={values.projectType}
                    onChange={(e) => {
                      setValues((v) => ({ ...v, projectType: e.target.value }));
                      if (errors.projectType)
                        setErrors((err) => ({ ...err, projectType: undefined }));
                    }}
                    aria-invalid={Boolean(errors.projectType)}
                    aria-describedby={errors.projectType ? 'enquiry-type-error' : undefined}
                    className="w-full px-4 py-3 bg-[#F5F2EC] border border-[#B7A99A]/50 text-[#292824] font-sans text-sm focus:border-[#292824] focus:outline-none"
                  >
                    {SERVICES.map((s) => (
                      <option key={s.id} value={s.formOptionValue}>
                        {s.title}
                      </option>
                    ))}
                    <option value="Other / General Enquiry">Other / General Enquiry</option>
                  </select>
                  {errors.projectType && (
                    <p id="enquiry-type-error" role="alert" className="text-xs text-[#8B2E2E]">
                      {errors.projectType}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="enquiry-description"
                  className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#51463D]"
                >
                  Brief Project Description <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="enquiry-description"
                  name="description"
                  rows={4}
                  required
                  value={values.description}
                  onChange={(e) => {
                    setValues((v) => ({ ...v, description: e.target.value }));
                    if (errors.description)
                      setErrors((err) => ({ ...err, description: undefined }));
                  }}
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={errors.description ? 'enquiry-description-error' : undefined}
                  placeholder="Share your property type, scope, or goals for the interior..."
                  className="w-full px-4 py-3 bg-[#F5F2EC] border border-[#B7A99A]/50 text-[#292824] placeholder:text-[#B7A99A] font-sans text-sm focus:border-[#292824] focus:outline-none resize-y"
                />
                {errors.description && (
                  <p id="enquiry-description-error" role="alert" className="text-xs text-[#8B2E2E]">
                    {errors.description}
                  </p>
                )}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  type="submit"
                  className="px-7 py-4 bg-[#292824] text-[#F5F2EC] hover:bg-[#51463D] transition-colors font-sans text-xs uppercase tracking-[0.2em] font-medium"
                >
                  Review &amp; Send Enquiry
                </button>
                <p className="font-sans text-[11px] text-[#51463D]">
                  Sends directly via WhatsApp or your email client upon confirmation.
                </p>
              </div>
            </form>
          ) : (
            /* Disclosed Confirmation Step — No Fake Submission */
            <div className="space-y-6" role="region" aria-live="polite" aria-label="Confirm enquiry dispatch">
              <div className="space-y-2 border-b border-[#B7A99A]/30 pb-4">
                <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#51463D]">
                  Confirm Dispatch
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl text-[#292824]">
                  Ready to Send to ALVERA Interiors
                </h3>
                <p className="font-sans text-sm font-light text-[#51463D] leading-relaxed">
                  This website does not store submissions on a server. Please confirm below to open
                  WhatsApp with your enquiry details prefilled, or send using your email app.
                </p>
              </div>

              <pre className="p-4 bg-[#F5F2EC] border border-[#B7A99A]/40 font-sans text-xs sm:text-sm text-[#292824] whitespace-pre-wrap leading-relaxed">
                {formatEnquiryMessage(confirmedPayload)}
              </pre>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                <a
                  href={buildWhatsAppUrl(formatEnquiryMessage(confirmedPayload))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#292824] text-[#F5F2EC] hover:bg-[#51463D] transition-colors font-sans text-xs uppercase tracking-[0.18em]"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Confirm &amp; Open WhatsApp</span>
                </a>

                <a
                  href={buildMailtoLink(confirmedPayload)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-[#292824]/35 text-[#292824] hover:bg-[#E7DED2]/60 transition-colors font-sans text-xs uppercase tracking-[0.18em]"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Open Email App</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3.5 border border-[#B7A99A]/60 text-[#51463D] hover:text-[#292824] transition-colors font-sans text-xs uppercase tracking-[0.16em]"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>Copy Text</span>
                    </>
                  )}
                </button>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setConfirmedPayload(null)}
                  className="font-sans text-xs uppercase tracking-[0.16em] text-[#51463D] hover:text-[#292824] underline underline-offset-4"
                >
                  ← Edit Enquiry Details
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowRight, Mail, MapPin, RefreshCw, Send } from 'lucide-react';
import { companyConfig } from '../config/company';
import { CONTACT_ENQUIRY_TYPES } from '../data/quotationOptions';
import { countries } from '../data/countries';
import { routeSeoMap } from '../data/siteContent';
import { z } from 'zod';
import { contactPayloadSchema, type ContactPayload } from '../validations/forms';
import { createIdempotencyKey, submitContact } from '../api/enquiries';
import { buildBreadcrumbJsonLd } from '../utils/seo';
import { Seo } from '../components/common/Seo';
import { PageHeader } from '../components/common/PageHeader';
import { SmartImage } from '../components/common/SmartImage';
import { SearchableSelect } from '../components/forms/SearchableSelect';
import { FileUploadField } from '../components/forms/FileUploadField';
import { EnquiryConfirmation } from '../components/forms/EnquiryConfirmation';
import { useRfqModal } from '../context/RfqModalContext';

type ContactFormInput = z.input<typeof contactPayloadSchema>;

const countryOptions = countries.map((c) => ({ value: c.name, label: c.name }));
const dialCodeOptions = countries.map((c) => ({
  value: c.dialCode === '+' ? 'Other' : `${c.iso}-${c.dialCode}`,
  label: `${c.dialCode} (${c.iso})`,
  sublabel: c.name,
}));

export default function ContactPage() {
  const seo = routeSeoMap['/contact-us'];
  const { openRfq } = useRfqModal();
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{ reference: string; ackSent?: boolean; payload: ContactPayload } | null>(null);
  const idempotencyKeyRef = useRef<string>(createIdempotencyKey());
  const startedAtRef = useRef<number>(Date.now());

  const jsonLd = useMemo(
    () => [
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Contact Us', path: '/contact-us' },
      ]),
    ],
    [],
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ContactFormInput, unknown, ContactPayload>({
    resolver: zodResolver(contactPayloadSchema),
    defaultValues: {
      fullName: '',
      companyName: '',
      email: '',
      countryCode: '+968',
      mobileNumber: '',
      country: 'Oman',
      enquiryType: 'General Enquiry',
      subject: '',
      message: '',
      privacyConsent: undefined as unknown as true,
      website: '',
      formStartedAt: startedAtRef.current,
    },
  });

  async function onSubmit(data: ContactPayload) {
    setSubmitting(true);
    setSubmitError(null);

    const payload = { ...data, formStartedAt: startedAtRef.current };
    const res = await submitContact(payload, files, idempotencyKeyRef.current);

    setSubmitting(false);

    if (res.ok) {
      setConfirmation({ reference: res.reference, ackSent: res.ackSent, payload });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitError(res.message);
  }

  function handleResetForm() {
    setConfirmation(null);
    setSubmitError(null);
    setFiles([]);
    idempotencyKeyRef.current = createIdempotencyKey();
    startedAtRef.current = Date.now();
    reset({
      fullName: '',
      companyName: '',
      email: '',
      countryCode: '+968',
      mobileNumber: '',
      country: 'Oman',
      enquiryType: 'General Enquiry',
      subject: '',
      message: '',
      privacyConsent: undefined as unknown as true,
      website: '',
      formStartedAt: startedAtRef.current,
    });
  }

  return (
    <>
      <Seo title={seo.title} description={seo.description} path="/contact-us" jsonLd={jsonLd} />

      <PageHeader
        kicker="Sohar · Sultanate of Oman"
        title="Let’s Connect"
        description="Reach Gulf Minerals International Trading LLC for mineral supply, commodity exports, China product sourcing and general procurement enquiries."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Contact Us' },
        ]}
      />

      <section className="py-14 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Office Card + Wizard Shortcut */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#F5F6F8] border border-[#E2E6EC] rounded-2xl overflow-hidden">
              <SmartImage
                src={companyConfig.assets.soharOfficeFacade}
                alt="Contemporary coastal commercial architecture representing Oman's Sohar business corridor"
                tone="navy"
                icon="ship"
                className="aspect-[16/10] w-full border-b border-[#E2E6EC]"
              />
              <div className="p-6 sm:p-7 space-y-5">
                <div>
                  <p className="text-xs font-semibold text-[#8A5F0E] tracking-wider mb-1">
                    Oman Trading Office
                  </p>
                  <h2 className="font-display text-xl font-bold text-[#0B1220]">
                    Sohar Office
                  </h2>
                </div>

              <address className="not-italic text-sm text-[#4A5568] leading-relaxed space-y-1">
                <p className="font-semibold text-[#0B1220]">{companyConfig.addressLine1}</p>
                <p>{companyConfig.addressLine2}</p>
                <p>{companyConfig.addressLine3}</p>
              </address>

              <div className="pt-2 border-t border-[#E2E6EC] space-y-3 text-sm">
                <a
                  href={`mailto:${companyConfig.publicEmail}`}
                  className="flex items-center gap-2 font-bold text-[#0B1220] hover:text-[#8A5F0E] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#8A5F0E] shrink-0" aria-hidden="true" />
                  <span>{companyConfig.publicEmail}</span>
                </a>
                {companyConfig.showGroupWhatsApp && (
                  <div className="text-xs pt-1">
                    <p className="text-[#5A6578]">{companyConfig.groupWhatsApp.label}</p>
                    <a
                      href={companyConfig.groupWhatsApp.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0B1220] font-medium hover:text-[#8A5F0E]"
                    >
                      {companyConfig.groupWhatsApp.displayNumber}
                    </a>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <a
                  href={`mailto:${companyConfig.publicEmail}`}
                  className="px-4 py-2 text-xs font-semibold bg-[#0B1220] text-white rounded hover:bg-[#162238] transition-colors"
                >
                  Send Email
                </a>
                <a
                  href={companyConfig.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[#E2E6EC] bg-white text-[#0B1220] rounded hover:bg-[#EEF1F5] transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#8A5F0E]" aria-hidden="true" />
                  <span>View Location</span>
                </a>
                <button
                  type="button"
                  onClick={() => openRfq()}
                  className="px-4 py-2 text-xs font-semibold border border-[#0B1220]/30 bg-white text-[#0B1220] rounded hover:bg-[#EEF1F5] transition-colors cursor-pointer"
                >
                  Request for Quote
                </button>
              </div>
              </div>
            </div>

            <div className="bg-[#0B1220] text-white rounded-2xl p-6 sm:p-7 space-y-4 topo-pattern-dark">
              <h2 className="font-display text-lg font-bold text-white">
                Detailed Commodity or Sourcing Brief?
              </h2>
              <p className="text-sm text-[#E2E6EC] leading-relaxed">
                For multi-product mineral quantities, packaging preferences, Incoterms or China sourcing lines, use our structured quotation wizard.
              </p>
              <button
                type="button"
                onClick={() => openRfq()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#E0AE48] text-[#162238] rounded hover:bg-[#EBC066] transition-colors cursor-pointer"
              >
                <span>Open Request for Quote</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </aside>

          {/* Form / Confirmation */}
          <div className="lg:col-span-8">
            {confirmation ? (
              <EnquiryConfirmation
                reference={confirmation.reference}
                ackSent={confirmation.ackSent}
                heading="Enquiry Received"
                message="Thank you for contacting Gulf Minerals International Trading LLC. Your enquiry has been received successfully and our team will review your message shortly."
                summaryRows={[
                  { label: 'Full Name', value: confirmation.payload.fullName },
                  { label: 'Company', value: confirmation.payload.companyName || 'Not provided' },
                  { label: 'Email', value: confirmation.payload.email },
                  { label: 'Enquiry Type', value: confirmation.payload.enquiryType },
                  { label: 'Subject', value: confirmation.payload.subject },
                  { label: 'Country', value: confirmation.payload.country },
                ]}
                onReset={handleResetForm}
                resetLabel="Send Another Enquiry"
              />
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="bg-white border border-[#E2E6EC] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-6"
              >
                <div className="border-b border-[#E7E4DC] pb-4">
                  <h2 className="font-display text-2xl font-bold text-[#0B1220]">
                    Send an Enquiry
                  </h2>
                  <p className="text-sm text-[#5A6578] mt-1">
                    Fields marked with * are required.
                  </p>
                </div>

                {/* Hidden Honeypot */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Leave blank</label>
                  <input id="contact-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5 text-sm">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{submitError}</span>
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#991B1B] text-white rounded hover:bg-[#7F1D1D] transition-colors shrink-0 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Retry</span>
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="contact-fullName" className="block text-sm font-bold text-[#0B1220] mb-1.5">
                      Full Name <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      id="contact-fullName"
                      type="text"
                      autoComplete="name"
                      aria-invalid={errors.fullName ? true : undefined}
                      className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                      {...register('fullName')}
                    />
                    {errors.fullName && (
                      <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors.fullName.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-companyName" className="block text-sm font-bold text-[#0B1220] mb-1.5">
                      Company Name
                    </label>
                    <input
                      id="contact-companyName"
                      type="text"
                      autoComplete="organization"
                      className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                      {...register('companyName')}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-bold text-[#0B1220] mb-1.5">
                      Email Address <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      aria-invalid={errors.email ? true : undefined}
                      className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                      {...register('email')}
                    />
                    {errors.email && (
                      <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors.email.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-5 gap-2.5">
                    <div className="col-span-2">
                      <Controller
                        control={control}
                        name="countryCode"
                        render={({ field }) => (
                          <SearchableSelect
                            id="contact-countryCode"
                            label="Code"
                            required
                            value={
                              dialCodeOptions.find((opt) => opt.sublabel && opt.label.split(' ')[0] === field.value)?.value ||
                              'OM-+968'
                            }
                            options={dialCodeOptions}
                            onChange={(val) => {
                              const code = val.includes('-') ? val.split('-')[1] : '+';
                              field.onChange(code);
                            }}
                            error={errors.countryCode?.message}
                          />
                        )}
                      />
                    </div>
                    <div className="col-span-3">
                      <label htmlFor="contact-mobileNumber" className="block text-sm font-bold text-[#0B1220] mb-1.5">
                        Mobile Number <span className="text-[#B91C1C]">*</span>
                      </label>
                      <input
                        id="contact-mobileNumber"
                        type="tel"
                        autoComplete="tel-national"
                        aria-invalid={errors.mobileNumber ? true : undefined}
                        className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                        {...register('mobileNumber')}
                      />
                      {errors.mobileNumber && (
                        <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors.mobileNumber.message}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Controller
                    control={control}
                    name="country"
                    render={({ field }) => (
                      <SearchableSelect
                        id="contact-country"
                        label="Country"
                        required
                        value={field.value}
                        options={countryOptions}
                        onChange={field.onChange}
                        error={errors.country?.message}
                      />
                    )}
                  />

                  <div>
                    <label htmlFor="contact-enquiryType" className="block text-sm font-bold text-[#0B1220] mb-1.5">
                      Enquiry Type <span className="text-[#B91C1C]">*</span>
                    </label>
                    <select
                      id="contact-enquiryType"
                      className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                      {...register('enquiryType')}
                    >
                      {CONTACT_ENQUIRY_TYPES.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-sm font-bold text-[#0B1220] mb-1.5">
                    Subject <span className="text-[#B91C1C]">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    aria-invalid={errors.subject ? true : undefined}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                    {...register('subject')}
                  />
                  {errors.subject && (
                    <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors.subject.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-bold text-[#0B1220] mb-1.5">
                    Message <span className="text-[#B91C1C]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    aria-invalid={errors.message ? true : undefined}
                    className="w-full p-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none resize-y"
                    {...register('message')}
                  />
                  {errors.message && (
                    <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors.message.message}</p>
                  )}
                </div>

                <FileUploadField
                  id="contact-files"
                  label="Attachment"
                  files={files}
                  onChange={setFiles}
                />

                <div className="pt-2">
                  <label className="flex items-start gap-2.5 text-sm text-[#4A5568] cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 rounded border-[#CFCAC0] text-[#0B1220]"
                      {...register('privacyConsent')}
                    />
                    <span>
                      I agree that Gulf Minerals International Trading LLC may process the information submitted in this form in accordance with the{' '}
                      <Link
                        to="/privacy-policy"
                        className="text-[#0B1220] font-medium underline underline-offset-2 hover:text-[#8A5F0E]"
                      >
                        Privacy Policy
                      </Link>
                      . <span className="text-[#B91C1C]">*</span>
                    </span>
                  </label>
                  {errors.privacyConsent && (
                    <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                      {errors.privacyConsent.message}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-[#E7E4DC] flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-7 py-3 text-sm font-semibold bg-[#0B1220] text-white rounded hover:bg-[#162238] disabled:opacity-65 transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{submitting ? 'Submitting Enquiry…' : 'Submit Enquiry'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

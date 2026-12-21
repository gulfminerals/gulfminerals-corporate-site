import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  FileSpreadsheet,
  Globe,
  Mountain,
  RefreshCw,
  Send,
  X,
} from 'lucide-react';
import { z } from 'zod';
import {
  CHINA_SOURCING_CATEGORIES,
  REQUIREMENT_TYPES,
  type RequirementTypeId,
} from '../../data/quotationOptions';
import {
  chinaDeliverySchema,
  chinaLineSchema,
  customerDetailsSchema,
  mineralLineSchema,
  mineralsShippingSchema,
  otherRequirementSchema,
  quotationPayloadSchema,
} from '../../validations/forms';
import { createIdempotencyKey, submitQuotation } from '../../api/enquiries';
import { slugToMineralOption } from '../../utils/format';
import { useRfqModal } from '../../context/RfqModalContext';
import { RfqStepIndicator } from './RfqStepIndicator';
import { RfqLiveSummary } from './RfqLiveSummary';
import {
  RfqMineralsStep,
  createDefaultMineralLine,
  type MineralLineState,
  type MineralsShippingState,
} from './RfqMineralsStep';
import {
  RfqChinaStep,
  createDefaultChinaLine,
  type ChinaDeliveryState,
  type ChinaLineState,
} from './RfqChinaStep';
import { RfqOtherStep, type OtherRequirementState } from './RfqOtherStep';
import { RfqCustomerStep, type CustomerDetailsState } from './RfqCustomerStep';
import { RfqReviewStep } from './RfqReviewStep';
import { EnquiryConfirmation } from '../forms/EnquiryConfirmation';

const WIZARD_STEPS = [
  { id: 1, label: 'Requirement Type' },
  { id: 2, label: 'Details' },
  { id: 3, label: 'Contact Info' },
  { id: 4, label: 'Review & Submit' },
];

const defaultShipping: MineralsShippingState = {
  destinationCountry: 'Oman',
  destinationCity: '',
  destinationPort: '',
  preferredOrigin: 'Supplier Recommendation',
  preferredOriginOther: '',
  preferredFreight: 'Sea',
  preferredFreightOther: '',
  commercialTerm: 'To Be Discussed',
  namedPlace: '',
};

const defaultChinaDelivery: ChinaDeliveryState = {
  destinationCountry: 'Oman',
  destinationCity: '',
  preferredShippingMethod: 'Recommend',
  requiredDate: '',
  purchaseFrequency: 'One-Time',
  additionalRequirements: '',
};

const defaultOtherReq: OtherRequirementState = {
  enquiryCategory: 'Custom Commodity Trading',
  subject: '',
  description: '',
  estimatedQuantity: '',
  location: '',
  expectedTimeline: '',
  remarks: '',
};

const defaultCustomer: CustomerDetailsState = {
  customerType: 'Business',
  fullName: '',
  companyName: '',
  email: '',
  countryCode: '+968',
  mobileNumber: '',
  country: 'Oman',
  city: '',
  preferredContactMethod: 'Email',
  remarks: '',
  privacyConsent: false,
};

function flattenZodIssues(prefix: string, issues: z.ZodIssue[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of issues) {
    const path = [prefix, ...issue.path.map(String)].filter(Boolean).join('.');
    if (!map[path]) {
      map[path] = issue.message;
    }
  }
  return map;
}

export function RequestQuoteModal() {
  const { isOpen, initialOptions, openCount, closeRfq } = useRfqModal();
  const reducedMotion = useReducedMotion();

  const [step, setStep] = useState(1);
  const [requirementType, setRequirementType] = useState<RequirementTypeId>('minerals');
  const [mineralLines, setMineralLines] = useState<MineralLineState[]>(() => [
    createDefaultMineralLine('Sulphur'),
  ]);
  const [mineralShipping, setMineralShipping] = useState<MineralsShippingState>(defaultShipping);
  const [chinaCategories, setChinaCategories] = useState<string[]>([]);
  const [chinaOtherCategory, setChinaOtherCategory] = useState('');
  const [chinaLines, setChinaLines] = useState<ChinaLineState[]>(() => [createDefaultChinaLine()]);
  const [chinaDelivery, setChinaDelivery] = useState<ChinaDeliveryState>(defaultChinaDelivery);
  const [otherRequirement, setOtherRequirement] = useState<OtherRequirementState>(defaultOtherReq);
  const [customer, setCustomer] = useState<CustomerDetailsState>(defaultCustomer);
  const [files, setFiles] = useState<File[]>([]);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{ reference: string; ackSent?: boolean } | null>(null);

  const idempotencyKeyRef = useRef<string>(createIdempotencyKey());
  const startedAtRef = useRef<number>(Date.now());
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

  // Apply fresh preselection whenever the popup is opened
  useEffect(() => {
    if (!isOpen) return;

    setErrors({});
    setSubmitError(null);
    setConfirmation(null);
    startedAtRef.current = Date.now();
    idempotencyKeyRef.current = createIdempotencyKey();

    if (initialOptions.type === 'china-sourcing') {
      setRequirementType('china-sourcing');
      if (
        initialOptions.category &&
        (CHINA_SOURCING_CATEGORIES as readonly string[]).includes(initialOptions.category)
      ) {
        setChinaCategories([initialOptions.category]);
      } else {
        setChinaCategories([]);
      }
      setStep(2);
    } else if (initialOptions.type === 'other') {
      setRequirementType('other');
      setStep(2);
    } else if (initialOptions.type === 'minerals' && initialOptions.product) {
      setRequirementType('minerals');
      setMineralLines([createDefaultMineralLine(slugToMineralOption(initialOptions.product))]);
      setStep(2);
    } else {
      setRequirementType(initialOptions.type ?? 'minerals');
      setStep(1);
    }

    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [isOpen, openCount, initialOptions.type, initialOptions.product, initialOptions.category]);

  // Body scroll lock & Escape handler
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !submitting) {
        closeRfq();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, submitting, closeRfq]);

  const summaryItems = useMemo(() => {
    const items: Array<{ label: string; value: string }> = [];
    if (requirementType === 'minerals') {
      items.push({
        label: 'Products',
        value: mineralLines.map((l) => `${l.product} (${l.quantity || 0} ${l.unit})`).join('; '),
      });
      if (mineralShipping.destinationCountry) {
        items.push({
          label: 'Destination',
          value: [mineralShipping.destinationCity, mineralShipping.destinationCountry]
            .filter(Boolean)
            .join(', '),
        });
      }
      items.push({ label: 'Freight Preference', value: mineralShipping.preferredFreight });
    } else if (requirementType === 'china-sourcing') {
      items.push({
        label: 'Categories',
        value: chinaCategories.length > 0 ? chinaCategories.join(', ') : 'Not selected yet',
      });
      items.push({
        label: 'Sourcing Items',
        value: `${chinaLines.length} item${chinaLines.length === 1 ? '' : 's'}`,
      });
      items.push({
        label: 'Shipping',
        value: chinaDelivery.preferredShippingMethod,
      });
    } else {
      items.push({ label: 'Category', value: otherRequirement.enquiryCategory });
      if (otherRequirement.subject) {
        items.push({ label: 'Subject', value: otherRequirement.subject });
      }
    }
    if (customer.fullName) {
      items.push({ label: 'Contact', value: customer.fullName });
    }
    return items;
  }, [
    requirementType,
    mineralLines,
    mineralShipping,
    chinaCategories,
    chinaLines,
    chinaDelivery,
    otherRequirement,
    customer.fullName,
  ]);

  function scrollTop() {
    scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function validateCurrentStep(): boolean {
    if (step === 1) {
      setErrors({});
      return true;
    }

    if (step === 2) {
      if (requirementType === 'minerals') {
        const lineIssues: Record<string, string> = {};
        mineralLines.forEach((line, idx) => {
          const parsed = mineralLineSchema.safeParse({
            ...line,
            quantity: Number(line.quantity),
          });
          if (!parsed.success) {
            Object.assign(lineIssues, flattenZodIssues(`minerals.lines.${idx}`, parsed.error.issues));
          }
        });
        const shipParsed = mineralsShippingSchema.safeParse(mineralShipping);
        if (!shipParsed.success) {
          Object.assign(lineIssues, flattenZodIssues('minerals.shipping', shipParsed.error.issues));
        }
        setErrors(lineIssues);
        return Object.keys(lineIssues).length === 0;
      }

      if (requirementType === 'china-sourcing') {
        const issues: Record<string, string> = {};
        if (chinaCategories.length === 0) {
          issues['chinaSourcing.categories'] = 'Select at least one category.';
        }
        chinaLines.forEach((line, idx) => {
          const parsed = chinaLineSchema.safeParse({
            ...line,
            quantity: Number(line.quantity),
          });
          if (!parsed.success) {
            Object.assign(issues, flattenZodIssues(`chinaSourcing.lines.${idx}`, parsed.error.issues));
          }
        });
        const delivParsed = chinaDeliverySchema.safeParse(chinaDelivery);
        if (!delivParsed.success) {
          Object.assign(issues, flattenZodIssues('chinaSourcing.delivery', delivParsed.error.issues));
        }
        setErrors(issues);
        return Object.keys(issues).length === 0;
      }

      const otherParsed = otherRequirementSchema.safeParse(otherRequirement);
      if (!otherParsed.success) {
        setErrors(flattenZodIssues('otherRequirement', otherParsed.error.issues));
        return false;
      }
      setErrors({});
      return true;
    }

    if (step === 3) {
      const custParsed = customerDetailsSchema.safeParse(customer);
      if (!custParsed.success) {
        setErrors(flattenZodIssues('customer', custParsed.error.issues));
        return false;
      }
      setErrors({});
      return true;
    }

    return true;
  }

  function handleNext() {
    if (!validateCurrentStep()) {
      scrollTop();
      return;
    }
    setStep((s) => Math.min(4, s + 1));
    scrollTop();
  }

  function handlePrev() {
    setErrors({});
    setSubmitError(null);
    setStep((s) => Math.max(1, s - 1));
    scrollTop();
  }

  async function handleFinalSubmit() {
    setSubmitError(null);
    setSubmitting(true);

    const payloadCandidate = {
      requirementType,
      ...(requirementType === 'minerals'
        ? {
            minerals: {
              lines: mineralLines.map((l) => ({ ...l, quantity: Number(l.quantity) })),
              shipping: mineralShipping,
            },
          }
        : {}),
      ...(requirementType === 'china-sourcing'
        ? {
            chinaSourcing: {
              categories: chinaCategories,
              otherCategoryText: chinaOtherCategory,
              lines: chinaLines.map((l) => ({ ...l, quantity: Number(l.quantity) })),
              delivery: chinaDelivery,
            },
          }
        : {}),
      ...(requirementType === 'other'
        ? {
            otherRequirement,
          }
        : {}),
      customer,
      website: honeypot,
      formStartedAt: startedAtRef.current,
    };

    const parsed = quotationPayloadSchema.safeParse(payloadCandidate);
    if (!parsed.success) {
      setSubmitting(false);
      setErrors(flattenZodIssues('', parsed.error.issues));
      setSubmitError('Please review the highlighted fields before submitting.');
      scrollTop();
      return;
    }

    const res = await submitQuotation(parsed.data, files, idempotencyKeyRef.current);
    setSubmitting(false);

    if (res.ok) {
      setConfirmation({ reference: res.reference, ackSent: res.ackSent });
      scrollTop();
      return;
    }

    if (res.fieldErrors) {
      setErrors(res.fieldErrors);
    }
    setSubmitError(res.message);
    scrollTop();
  }

  function handleResetWizard() {
    setConfirmation(null);
    setSubmitError(null);
    setErrors({});
    setStep(1);
    setMineralLines([createDefaultMineralLine('Sulphur')]);
    setMineralShipping(defaultShipping);
    setChinaCategories([]);
    setChinaOtherCategory('');
    setChinaLines([createDefaultChinaLine()]);
    setChinaDelivery(defaultChinaDelivery);
    setOtherRequirement(defaultOtherReq);
    setCustomer(defaultCustomer);
    setFiles([]);
    setHoneypot('');
    idempotencyKeyRef.current = createIdempotencyKey();
    startedAtRef.current = Date.now();
    scrollTop();
  }

  const iconForType = {
    minerals: Mountain,
    'china-sourcing': Globe,
    other: FileSpreadsheet,
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rfq-modal-title"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#0B1220]/70 backdrop-blur-sm"
          onClick={() => {
            if (!submitting) closeRfq();
          }}
        >
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl max-h-[92vh] bg-[#F5F6F8] rounded-3xl shadow-[0_28px_80px_rgba(11,18,32,0.35)] border border-[#E2E6EC] flex flex-col overflow-hidden"
          >
            {/* Sticky Modal Header */}
            <div className="bg-[#0B1220] text-white px-5 sm:px-8 py-4 sm:py-5 flex items-center justify-between gap-4 shrink-0 obsidian-mesh border-b border-white/10">
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#E0AE48] truncate">
                  Gulf Minerals International Trading LLC
                </p>
                <h2
                  id="rfq-modal-title"
                  className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight truncate mt-0.5"
                >
                  Request for Quote
                </h2>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={closeRfq}
                aria-label="Close Request for Quote popup"
                className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 text-white hover:bg-white/20 flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Wizard Body */}
            <div
              ref={scrollBodyRef}
              className="flex-1 overflow-y-auto px-4 sm:px-7 py-5 sm:py-6"
            >
              {confirmation ? (
                <div className="max-w-3xl mx-auto">
                  <EnquiryConfirmation
                    reference={confirmation.reference}
                    ackSent={confirmation.ackSent}
                    heading="Quotation Request Received"
                    message="Thank you for contacting Gulf Minerals. Your quotation request has been received successfully. Our team will review your requirements and contact you using your preferred communication method."
                    summaryRows={summaryItems}
                    onReset={handleResetWizard}
                    resetLabel="Submit Another Request"
                  />
                </div>
              ) : (
                <>
                  <RfqStepIndicator
                    steps={WIZARD_STEPS}
                    currentStep={step}
                    onJumpTo={(target) => {
                      setErrors({});
                      setStep(target);
                      scrollTop();
                    }}
                  />

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Main Form Card */}
                    <div className="lg:col-span-8 bg-white border border-[#E2E6EC] rounded-2xl p-5 sm:p-7 space-y-6">
                      {/* Hidden Honeypot */}
                      <div className="hidden" aria-hidden="true">
                        <label htmlFor="rfq-modal-website">Leave blank</label>
                        <input
                          id="rfq-modal-website"
                          type="text"
                          tabIndex={-1}
                          autoComplete="off"
                          value={honeypot}
                          onChange={(e) => setHoneypot(e.target.value)}
                        />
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
                            type="button"
                            disabled={submitting}
                            onClick={handleFinalSubmit}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#991B1B] text-white rounded-lg hover:bg-[#7F1D1D] shrink-0 cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Retry</span>
                          </button>
                        </div>
                      )}

                      {step === 1 && (
                        <div className="space-y-5">
                          <div className="space-y-1">
                            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220]">
                              Select Requirement Type
                            </h3>
                            <p className="text-sm text-[#5A6578]">
                              Choose the option that best matches your enquiry to Gulf Minerals.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 gap-3.5">
                            {REQUIREMENT_TYPES.map((type) => {
                              const active = requirementType === type.id;
                              const Icon = iconForType[type.id];
                              return (
                                <button
                                  key={type.id}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => setRequirementType(type.id)}
                                  className={`text-left p-4 sm:p-5 rounded-2xl border flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#EEF1F5] border-[#0B1220] ring-1 ring-[#0B1220]'
                                      : 'bg-white border-[#E2E6EC] hover:border-[#0B1220]/60'
                                  }`}
                                >
                                  <div className="flex items-start gap-3.5">
                                    <div
                                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                                        active
                                          ? 'bg-[#0B1220] border-[#0B1220] text-[#E0AE48]'
                                          : 'bg-[#F5F6F8] border-[#E2E6EC] text-[#0B1220]'
                                      }`}
                                    >
                                      <Icon className="w-5 h-5" aria-hidden="true" />
                                    </div>
                                    <div>
                                      <h4 className="font-display text-base sm:text-lg font-bold text-[#0B1220]">
                                        {type.title}
                                      </h4>
                                      <p className="text-sm text-[#4A5568] mt-0.5 leading-relaxed">
                                        {type.description}
                                      </p>
                                    </div>
                                  </div>
                                  <span
                                    className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                                      active
                                        ? 'bg-[#0B1220] border-[#0B1220] text-white'
                                        : 'border-[#CFCAC0] bg-white'
                                    }`}
                                  >
                                    {active && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {step === 2 && requirementType === 'minerals' && (
                        <RfqMineralsStep
                          lines={mineralLines}
                          shipping={mineralShipping}
                          errors={errors}
                          files={files}
                          onFilesChange={setFiles}
                          onChangeLines={setMineralLines}
                          onChangeShipping={setMineralShipping}
                        />
                      )}

                      {step === 2 && requirementType === 'china-sourcing' && (
                        <RfqChinaStep
                          categories={chinaCategories}
                          otherCategoryText={chinaOtherCategory}
                          lines={chinaLines}
                          delivery={chinaDelivery}
                          errors={errors}
                          files={files}
                          onFilesChange={setFiles}
                          onChangeCategories={setChinaCategories}
                          onChangeOtherCategory={setChinaOtherCategory}
                          onChangeLines={setChinaLines}
                          onChangeDelivery={setChinaDelivery}
                        />
                      )}

                      {step === 2 && requirementType === 'other' && (
                        <RfqOtherStep
                          value={otherRequirement}
                          errors={errors}
                          files={files}
                          onFilesChange={setFiles}
                          onChange={setOtherRequirement}
                        />
                      )}

                      {step === 3 && (
                        <RfqCustomerStep
                          value={customer}
                          errors={errors}
                          files={files}
                          onFilesChange={setFiles}
                          onChange={setCustomer}
                        />
                      )}

                      {step === 4 && (
                        <RfqReviewStep
                          requirementType={requirementType}
                          mineralLines={mineralLines}
                          mineralShipping={mineralShipping}
                          chinaCategories={chinaCategories}
                          chinaOtherCategory={chinaOtherCategory}
                          chinaLines={chinaLines}
                          chinaDelivery={chinaDelivery}
                          otherRequirement={otherRequirement}
                          customer={customer}
                          files={files}
                          onEditStep={(target) => {
                            setErrors({});
                            setStep(target);
                            scrollTop();
                          }}
                        />
                      )}
                    </div>

                    {/* Live Summary Sidebar */}
                    <div className="lg:col-span-4 lg:sticky lg:top-0">
                      <RfqLiveSummary
                        requirementType={requirementType}
                        summaryItems={summaryItems}
                        fileCount={files.length}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Sticky Modal Action Footer */}
            {!confirmation && (
              <div className="bg-white border-t border-[#E2E6EC] px-5 sm:px-8 py-4 flex items-center justify-between gap-4 shrink-0">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-[#E2E6EC] text-[#0B1220] rounded-xl hover:bg-[#EEF1F5] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={closeRfq}
                    className="px-4 py-2 text-sm font-medium text-[#5A6578] hover:text-[#0B1220] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                )}

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-[#0B1220] text-white rounded-xl hover:bg-[#162238] transition-colors cursor-pointer"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-4 h-4 text-[#E0AE48]" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleFinalSubmit}
                    className="inline-flex items-center gap-2 px-7 py-2.5 text-sm font-semibold bg-[#0B1220] text-white rounded-xl hover:bg-[#162238] disabled:opacity-65 transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4 text-[#E0AE48]" aria-hidden="true" />
                    <span>{submitting ? 'Submitting Request…' : 'Submit Quotation Request'}</span>
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

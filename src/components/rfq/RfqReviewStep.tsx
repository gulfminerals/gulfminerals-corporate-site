import { Pencil } from 'lucide-react';
import type { RequirementTypeId } from '../../data/quotationOptions';
import type { MineralLineState, MineralsShippingState } from './RfqMineralsStep';
import type { ChinaDeliveryState, ChinaLineState } from './RfqChinaStep';
import type { OtherRequirementState } from './RfqOtherStep';
import type { CustomerDetailsState } from './RfqCustomerStep';
import { formatFileSize } from '../../utils/format';

interface RfqReviewStepProps {
  requirementType: RequirementTypeId;
  mineralLines: MineralLineState[];
  mineralShipping: MineralsShippingState;
  chinaCategories: string[];
  chinaOtherCategory: string;
  chinaLines: ChinaLineState[];
  chinaDelivery: ChinaDeliveryState;
  otherRequirement: OtherRequirementState;
  customer: CustomerDetailsState;
  files: File[];
  onEditStep: (step: number) => void;
}

export function RfqReviewStep({
  requirementType,
  mineralLines,
  mineralShipping,
  chinaCategories,
  chinaOtherCategory,
  chinaLines,
  chinaDelivery,
  otherRequirement,
  customer,
  files,
  onEditStep,
}: RfqReviewStepProps) {
  const typeLabel =
    requirementType === 'minerals'
      ? 'Minerals & Commodity Trading'
      : requirementType === 'china-sourcing'
        ? 'Product Sourcing from China'
        : 'Other Business Requirements';

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-bold text-[#0B1220]">
          Review &amp; Submit
        </h2>
        <p className="text-sm text-[#5A6578]">
          Verify your enquiry details below before submitting to Gulf Minerals International Trading LLC.
        </p>
      </div>

      {/* Category */}
      <div className="bg-[#F5F6F8] border border-[#E2E6EC] rounded-2xl p-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#5A6578]">Requirement Type</p>
          <p className="font-display text-base font-bold text-[#0B1220] mt-0.5">{typeLabel}</p>
        </div>
        <button
          type="button"
          onClick={() => onEditStep(1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1220] hover:text-[#8A5F0E] cursor-pointer"
        >
          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Edit</span>
        </button>
      </div>

      {/* Details section */}
      <div className="bg-[#F5F6F8] border border-[#E2E6EC] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-4 pb-2 border-b border-[#E2E6EC]">
          <h3 className="font-display text-base font-bold text-[#0B1220]">Requirement Details</h3>
          <button
            type="button"
            onClick={() => onEditStep(2)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1220] hover:text-[#8A5F0E] cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>
        </div>

        {requirementType === 'minerals' && (
          <div className="space-y-4 text-sm">
            {mineralLines.map((line, i) => (
              <div key={line.id} className="bg-white border border-[#E2E6EC] rounded p-4 space-y-1">
                <p className="font-semibold text-[#0B1220]">
                  {i + 1}. {line.product}
                  {line.customProductName ? ` — ${line.customProductName}` : ''}
                </p>
                <p className="text-[#4A5568]">
                  Quantity: {line.quantity} {line.unit === 'Other' ? line.unitOther : line.unit} · Packaging: {line.packaging === 'Other' ? line.packagingOther : line.packaging}
                </p>
                <p className="text-[#5A6578] text-xs">
                  Grade: {line.grade === 'Other' ? line.gradeOther : line.grade} · Frequency: {line.purchaseFrequency} · Delivery: {line.requiredDelivery}{line.requiredDelivery === 'Select Date' && line.requiredDeliveryDate ? ` (${line.requiredDeliveryDate})` : ''} · Certificates: {line.certificates}
                </p>
              </div>
            ))}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
              <div><span className="text-[#5A6578]">Destination:</span> <strong className="text-[#0B1220]">{mineralShipping.destinationCity}, {mineralShipping.destinationCountry}{mineralShipping.destinationPort ? ` (${mineralShipping.destinationPort})` : ''}</strong></div>
              <div><span className="text-[#5A6578]">Origin Preference:</span> <strong className="text-[#0B1220]">{mineralShipping.preferredOrigin === 'Other' ? mineralShipping.preferredOriginOther : mineralShipping.preferredOrigin}</strong></div>
              <div><span className="text-[#5A6578]">Freight Preference:</span> <strong className="text-[#0B1220]">{mineralShipping.preferredFreight === 'Other' ? mineralShipping.preferredFreightOther : mineralShipping.preferredFreight}</strong></div>
              <div><span className="text-[#5A6578]">Commercial Term:</span> <strong className="text-[#0B1220]">{mineralShipping.commercialTerm}{mineralShipping.namedPlace ? ` — ${mineralShipping.namedPlace}` : ''}</strong></div>
            </div>
          </div>
        )}

        {requirementType === 'china-sourcing' && (
          <div className="space-y-4 text-sm">
            <p className="text-[#4A5568]">
              <span className="text-[#5A6578]">Categories:</span>{' '}
              <strong className="text-[#0B1220]">
                {chinaCategories.join(', ')}
                {chinaOtherCategory ? ` (${chinaOtherCategory})` : ''}
              </strong>
            </p>
            {chinaLines.map((line, i) => (
              <div key={line.id} className="bg-white border border-[#E2E6EC] rounded p-4 space-y-1">
                <p className="font-semibold text-[#0B1220]">{i + 1}. {line.productName}</p>
                <p className="text-[#4A5568]">
                  Quantity: {line.quantity} {line.unit === 'Other' ? line.unitOther : line.unit} · Customisation: {line.customisation} · Sample: {line.sampleRequired}
                </p>
              </div>
            ))}
            <p className="text-xs text-[#4A5568]">
              Delivery: <strong className="text-[#0B1220]">{chinaDelivery.destinationCity}, {chinaDelivery.destinationCountry}</strong> · Shipping: <strong className="text-[#0B1220]">{chinaDelivery.preferredShippingMethod}</strong> · Frequency: <strong className="text-[#0B1220]">{chinaDelivery.purchaseFrequency}</strong>
            </p>
          </div>
        )}

        {requirementType === 'other' && (
          <div className="space-y-2 text-sm">
            <p><span className="text-[#5A6578]">Category:</span> <strong className="text-[#0B1220]">{otherRequirement.enquiryCategory}</strong></p>
            <p><span className="text-[#5A6578]">Subject:</span> <strong className="text-[#0B1220]">{otherRequirement.subject}</strong></p>
            <p className="text-[#4A5568]">{otherRequirement.description}</p>
            <p className="text-xs text-[#5A6578]">Location: {otherRequirement.location} · Timeline: {otherRequirement.expectedTimeline}</p>
          </div>
        )}
      </div>

      {/* Customer Details */}
      <div className="bg-[#F5F6F8] border border-[#E2E6EC] rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-4 pb-2 border-b border-[#E2E6EC]">
          <h3 className="font-display text-base font-bold text-[#0B1220]">Contact Details</h3>
          <button
            type="button"
            onClick={() => onEditStep(3)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1220] hover:text-[#8A5F0E] cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>
        </div>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div><dt className="text-xs text-[#5A6578]">Type</dt><dd className="text-[#0B1220] font-medium">{customer.customerType}</dd></div>
          <div><dt className="text-xs text-[#5A6578]">Full Name</dt><dd className="text-[#0B1220] font-medium">{customer.fullName}</dd></div>
          {customer.companyName && <div><dt className="text-xs text-[#5A6578]">Company</dt><dd className="text-[#0B1220] font-medium">{customer.companyName}</dd></div>}
          <div><dt className="text-xs text-[#5A6578]">Email</dt><dd className="text-[#0B1220] font-medium">{customer.email}</dd></div>
          <div><dt className="text-xs text-[#5A6578]">Mobile</dt><dd className="text-[#0B1220] font-medium">{customer.countryCode} {customer.mobileNumber}</dd></div>
          <div><dt className="text-xs text-[#5A6578]">Location</dt><dd className="text-[#0B1220] font-medium">{customer.city}, {customer.country}</dd></div>
          <div><dt className="text-xs text-[#5A6578]">Preferred Contact</dt><dd className="text-[#0B1220] font-medium">{customer.preferredContactMethod}</dd></div>
        </dl>
      </div>

      {/* Files */}
      {files.length > 0 && (
        <div className="bg-[#F5F6F8] border border-[#E2E6EC] rounded-2xl p-5 space-y-2">
          <h3 className="font-display text-sm font-bold text-[#0B1220]">Attached Documents</h3>
          <ul className="text-xs text-[#4A5568] space-y-1">
            {files.map((f) => (
              <li key={`${f.name}-${f.size}`}>
                {f.name} ({formatFileSize(f.size)})
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

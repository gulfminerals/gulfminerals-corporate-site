import { Link } from 'react-router-dom';
import { CUSTOMER_TYPES, PREFERRED_CONTACT_METHODS } from '../../data/quotationOptions';
import { countries } from '../../data/countries';
import { SearchableSelect } from '../forms/SearchableSelect';
import { FileUploadField } from '../forms/FileUploadField';

export interface CustomerDetailsState {
  customerType: (typeof CUSTOMER_TYPES)[number];
  fullName: string;
  companyName: string;
  email: string;
  countryCode: string;
  mobileNumber: string;
  country: string;
  city: string;
  preferredContactMethod: (typeof PREFERRED_CONTACT_METHODS)[number];
  remarks: string;
  privacyConsent: boolean;
}

interface RfqCustomerStepProps {
  value: CustomerDetailsState;
  errors: Record<string, string>;
  files: File[];
  onFilesChange: (files: File[]) => void;
  onChange: (value: CustomerDetailsState) => void;
}

const countrySelectOptions = countries.map((c) => ({ value: c.name, label: c.name }));
const dialCodeOptions = countries.map((c) => ({
  value: c.dialCode === '+' ? 'Other' : `${c.iso}-${c.dialCode}`,
  label: `${c.dialCode} (${c.iso})`,
  sublabel: c.name,
}));

export function RfqCustomerStep({ value, errors, files, onFilesChange, onChange }: RfqCustomerStepProps) {
  function patch(next: Partial<CustomerDetailsState>) {
    onChange({ ...value, ...next });
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-bold text-[#0B1220]">
          Your Contact Details
        </h2>
        <p className="text-sm text-[#5A6578]">
          Provide the details our Sohar team should use to follow up on your quotation request.
        </p>
      </div>

      {/* Customer Type Radio Cards */}
      <div className="grid grid-cols-2 gap-3 max-w-md">
        {CUSTOMER_TYPES.map((type) => {
          const active = value.customerType === type;
          return (
            <button
              key={type}
              type="button"
              aria-pressed={active}
              onClick={() => patch({ customerType: type })}
              className={`px-4 py-3 text-sm font-semibold rounded border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0B1220] border-[#0B1220] text-white'
                  : 'bg-white border-[#CFCAC0] text-[#0B1220] hover:border-[#0B1220]'
              }`}
            >
              {type}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cust-fullName" className="block text-sm font-medium text-[#0B1220] mb-1.5">
            Full Name <span className="text-[#B91C1C]">*</span>
          </label>
          <input
            id="cust-fullName"
            type="text"
            autoComplete="name"
            value={value.fullName}
            onChange={(e) => patch({ fullName: e.target.value })}
            className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
          />
          {errors['customer.fullName'] && (
            <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors['customer.fullName']}</p>
          )}
        </div>

        <div>
          <label htmlFor="cust-companyName" className="block text-sm font-medium text-[#0B1220] mb-1.5">
            Company Name {value.customerType === 'Business' && <span className="text-[#B91C1C]">*</span>}
          </label>
          <input
            id="cust-companyName"
            type="text"
            autoComplete="organization"
            value={value.companyName}
            onChange={(e) => patch({ companyName: e.target.value })}
            className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
          />
          {errors['customer.companyName'] && (
            <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors['customer.companyName']}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cust-email" className="block text-sm font-medium text-[#0B1220] mb-1.5">
            Email Address <span className="text-[#B91C1C]">*</span>
          </label>
          <input
            id="cust-email"
            type="email"
            autoComplete="email"
            value={value.email}
            onChange={(e) => patch({ email: e.target.value })}
            className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
          />
          {errors['customer.email'] && (
            <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors['customer.email']}</p>
          )}
        </div>

        <div className="grid grid-cols-5 gap-2.5">
          <div className="col-span-2">
            <SearchableSelect
              id="cust-dialCode"
              label="Code"
              required
              value={
                dialCodeOptions.find((o) => o.label.split(' ')[0] === value.countryCode)?.value || 'OM-+968'
              }
              options={dialCodeOptions}
              onChange={(val) => {
                const code = val.includes('-') ? val.split('-')[1] : '+';
                patch({ countryCode: code });
              }}
              error={errors['customer.countryCode']}
            />
          </div>
          <div className="col-span-3">
            <label htmlFor="cust-mobile" className="block text-sm font-medium text-[#0B1220] mb-1.5">
              Mobile Number <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="cust-mobile"
              type="tel"
              autoComplete="tel-national"
              value={value.mobileNumber}
              onChange={(e) => patch({ mobileNumber: e.target.value })}
              className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
            />
            {errors['customer.mobileNumber'] && (
              <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors['customer.mobileNumber']}</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SearchableSelect
          id="cust-country"
          label="Country"
          required
          value={value.country}
          options={countrySelectOptions}
          onChange={(val) => patch({ country: val })}
          error={errors['customer.country']}
        />

        <div>
          <label htmlFor="cust-city" className="block text-sm font-medium text-[#0B1220] mb-1.5">
            City <span className="text-[#B91C1C]">*</span>
          </label>
          <input
            id="cust-city"
            type="text"
            value={value.city}
            onChange={(e) => patch({ city: e.target.value })}
            className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
          />
          {errors['customer.city'] && (
            <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors['customer.city']}</p>
          )}
        </div>

        <div>
          <label htmlFor="cust-preferredMethod" className="block text-sm font-medium text-[#0B1220] mb-1.5">
            Preferred Contact Method
          </label>
          <select
            id="cust-preferredMethod"
            value={value.preferredContactMethod}
            onChange={(e) =>
              patch({
                preferredContactMethod: e.target.value as CustomerDetailsState['preferredContactMethod'],
              })
            }
            className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
          >
            {PREFERRED_CONTACT_METHODS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="cust-remarks" className="block text-sm font-medium text-[#0B1220] mb-1.5">
          Additional Remarks (optional)
        </label>
        <textarea
          id="cust-remarks"
          rows={3}
          value={value.remarks}
          onChange={(e) => patch({ remarks: e.target.value })}
          className="w-full p-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none resize-y"
        />
      </div>

      <FileUploadField
        id="rfq-common-files"
        label="Additional Documents (shared across request)"
        files={files}
        onChange={onFilesChange}
      />

      <div className="pt-2">
        <label className="flex items-start gap-2.5 text-sm text-[#4A5568] cursor-pointer">
          <input
            type="checkbox"
            checked={value.privacyConsent}
            onChange={(e) => patch({ privacyConsent: e.target.checked })}
            className="mt-1 h-4 w-4 rounded border-[#CFCAC0] text-[#0B1220]"
          />
          <span>
            I agree that Gulf Minerals International Trading LLC may process these details to review my quotation request in accordance with the{' '}
            <Link
              to="/privacy-policy"
              className="text-[#0B1220] font-medium underline underline-offset-2 hover:text-[#8A5F0E]"
            >
              Privacy Policy
            </Link>
            . <span className="text-[#B91C1C]">*</span>
          </span>
        </label>
        {errors['customer.privacyConsent'] && (
          <p role="alert" className="text-xs text-[#B91C1C] mt-1">
            {errors['customer.privacyConsent']}
          </p>
        )}
      </div>
    </div>
  );
}

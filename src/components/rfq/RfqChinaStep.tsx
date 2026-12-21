import { Check, Plus, Trash2 } from 'lucide-react';
import {
  CHINA_SHIPPING_OPTIONS,
  CHINA_SOURCING_CATEGORIES,
  CURRENCY_OPTIONS,
  PURCHASE_FREQUENCY_OPTIONS,
  SAMPLE_OPTIONS,
  UNIT_OPTIONS,
  YES_NO_NOT_SURE,
} from '../../data/quotationOptions';
import { countries } from '../../data/countries';
import { generateLineId } from '../../utils/format';
import { SearchableSelect } from '../forms/SearchableSelect';
import { FileUploadField } from '../forms/FileUploadField';

export interface ChinaLineState {
  id: string;
  productName: string;
  quantity: number | string;
  unit: (typeof UNIT_OPTIONS)[number];
  unitOther: string;
  preferredBrand: string;
  customisation: (typeof YES_NO_NOT_SURE)[number];
  sampleRequired: (typeof SAMPLE_OPTIONS)[number];
  targetBudget: string;
  currency: (typeof CURRENCY_OPTIONS)[number];
  currencyOther: string;
  referenceUrl: string;
}

export interface ChinaDeliveryState {
  destinationCountry: string;
  destinationCity: string;
  preferredShippingMethod: (typeof CHINA_SHIPPING_OPTIONS)[number];
  requiredDate: string;
  purchaseFrequency: (typeof PURCHASE_FREQUENCY_OPTIONS)[number];
  additionalRequirements: string;
}

interface RfqChinaStepProps {
  categories: string[];
  otherCategoryText: string;
  lines: ChinaLineState[];
  delivery: ChinaDeliveryState;
  errors: Record<string, string>;
  files: File[];
  onFilesChange: (files: File[]) => void;
  onChangeCategories: (categories: string[]) => void;
  onChangeOtherCategory: (val: string) => void;
  onChangeLines: (lines: ChinaLineState[]) => void;
  onChangeDelivery: (delivery: ChinaDeliveryState) => void;
}

const countrySelectOptions = countries.map((c) => ({ value: c.name, label: c.name }));

export function createDefaultChinaLine(): ChinaLineState {
  return {
    id: generateLineId('chn'),
    productName: '',
    quantity: 1,
    unit: 'Containers',
    unitOther: '',
    preferredBrand: '',
    customisation: 'Not Sure',
    sampleRequired: 'To Be Discussed',
    targetBudget: '',
    currency: 'USD',
    currencyOther: '',
    referenceUrl: '',
  };
}

export function RfqChinaStep({
  categories,
  otherCategoryText,
  lines,
  delivery,
  errors,
  files,
  onFilesChange,
  onChangeCategories,
  onChangeOtherCategory,
  onChangeLines,
  onChangeDelivery,
}: RfqChinaStepProps) {
  function toggleCategory(cat: string) {
    if (categories.includes(cat)) {
      onChangeCategories(categories.filter((c) => c !== cat));
    } else {
      onChangeCategories([...categories, cat]);
    }
  }

  function updateLine(index: number, patch: Partial<ChinaLineState>) {
    onChangeLines(lines.map((line, i) => (i === index ? { ...line, ...patch } : line)));
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-bold text-[#0B1220]">
          Product Sourcing from China
        </h2>
        <p className="text-sm text-[#5A6578]">
          Select one or more product categories and outline your sourcing lines for commercial review.
        </p>
      </div>

      {/* Category Selection Cards */}
      <div className="space-y-3">
        <p className="text-sm font-medium text-[#0B1220]">
          Categories <span className="text-[#B91C1C]">*</span>
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {CHINA_SOURCING_CATEGORIES.map((category) => {
            const active = categories.includes(category);
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => toggleCategory(category)}
                className={`px-3.5 py-2.5 rounded border text-left text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B1220] border-[#0B1220] text-white'
                    : 'bg-white border-[#CFCAC0] text-[#0B1220] hover:border-[#0B1220]'
                }`}
              >
                <span className="truncate">{category}</span>
                {active && <Check className="w-4 h-4 text-[#E0C06B] shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        {errors['chinaSourcing.categories'] && (
          <p role="alert" className="text-xs text-[#B91C1C]">
            {errors['chinaSourcing.categories']}
          </p>
        )}
        {categories.includes('Other') && (
          <div className="max-w-md pt-2">
            <label htmlFor="china-other-cat" className="block text-sm font-medium text-[#0B1220] mb-1.5">
              Specify Other Category
            </label>
            <input
              id="china-other-cat"
              type="text"
              value={otherCategoryText}
              onChange={(e) => onChangeOtherCategory(e.target.value)}
              className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Repeatable China Lines */}
      <div className="space-y-5">
        {lines.map((line, idx) => {
          const prefix = `chinaSourcing.lines.${idx}`;
          return (
            <div key={line.id} className="bg-[#F5F6F8] border border-[#E2E6EC] rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2E6EC]">
                <h3 className="font-display text-base font-bold text-[#0B1220]">
                  Sourcing Item {idx + 1}
                </h3>
                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onChangeLines(lines.filter((_, i) => i !== idx))}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#991B1B] hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor={`${line.id}-name`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Product Name <span className="text-[#B91C1C]">*</span>
                  </label>
                  <input
                    id={`${line.id}-name`}
                    type="text"
                    value={line.productName}
                    onChange={(e) => updateLine(idx, { productName: e.target.value })}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  />
                  {errors[`${prefix}.productName`] && (
                    <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors[`${prefix}.productName`]}</p>
                  )}
                </div>

                <div>
                  <label htmlFor={`${line.id}-brand`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Preferred Brand (optional)
                  </label>
                  <input
                    id={`${line.id}-brand`}
                    type="text"
                    value={line.preferredBrand}
                    onChange={(e) => updateLine(idx, { preferredBrand: e.target.value })}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label htmlFor={`${line.id}-qty`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Quantity <span className="text-[#B91C1C]">*</span>
                  </label>
                  <input
                    id={`${line.id}-qty`}
                    type="number"
                    min="1"
                    step="any"
                    value={line.quantity}
                    onChange={(e) => updateLine(idx, { quantity: e.target.value })}
                    className="w-full h-11 px-3.5 text-sm font-mono tabular-nums bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  />
                  {errors[`${prefix}.quantity`] && (
                    <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors[`${prefix}.quantity`]}</p>
                  )}
                </div>

                <div>
                  <label htmlFor={`${line.id}-unit`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Unit
                  </label>
                  <select
                    id={`${line.id}-unit`}
                    value={line.unit}
                    onChange={(e) => updateLine(idx, { unit: e.target.value as ChinaLineState['unit'] })}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  >
                    {UNIT_OPTIONS.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>

                <div>
                  <label htmlFor={`${line.id}-custom`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Customisation
                  </label>
                  <select
                    id={`${line.id}-custom`}
                    value={line.customisation}
                    onChange={(e) => updateLine(idx, { customisation: e.target.value as ChinaLineState['customisation'] })}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  >
                    {YES_NO_NOT_SURE.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>

                <div>
                  <label htmlFor={`${line.id}-sample`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Sample Required
                  </label>
                  <select
                    id={`${line.id}-sample`}
                    value={line.sampleRequired}
                    onChange={(e) => updateLine(idx, { sampleRequired: e.target.value as ChinaLineState['sampleRequired'] })}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  >
                    {SAMPLE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor={`${line.id}-budget`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Target Budget (optional)
                  </label>
                  <input
                    id={`${line.id}-budget`}
                    type="text"
                    value={line.targetBudget}
                    onChange={(e) => updateLine(idx, { targetBudget: e.target.value })}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor={`${line.id}-currency`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Currency
                  </label>
                  <select
                    id={`${line.id}-currency`}
                    value={line.currency}
                    onChange={(e) => updateLine(idx, { currency: e.target.value as ChinaLineState['currency'] })}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  >
                    {CURRENCY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor={`${line.id}-url`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Reference URL (optional)
                  </label>
                  <input
                    id={`${line.id}-url`}
                    type="url"
                    placeholder="https://"
                    value={line.referenceUrl}
                    onChange={(e) => updateLine(idx, { referenceUrl: e.target.value })}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  />
                  {errors[`${prefix}.referenceUrl`] && (
                    <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors[`${prefix}.referenceUrl`]}</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        <button
          type="button"
          onClick={() => onChangeLines([...lines, createDefaultChinaLine()])}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1220] bg-white border border-[#0B1220]/35 rounded hover:bg-[#EEF1F5] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Another Product Line</span>
        </button>
      </div>

      <FileUploadField
        id="rfq-china-files"
        label="Product Specifications & Reference Images"
        files={files}
        onChange={onFilesChange}
      />

      {/* Delivery Details */}
      <div className="pt-6 border-t border-[#E2E6EC] space-y-5">
        <h3 className="font-display text-lg font-bold text-[#0B1220]">Delivery Requirements</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SearchableSelect
            id="china-dest-country"
            label="Destination Country"
            required
            value={delivery.destinationCountry}
            options={countrySelectOptions}
            onChange={(val) => onChangeDelivery({ ...delivery, destinationCountry: val })}
            error={errors['chinaSourcing.delivery.destinationCountry']}
          />
          <div>
            <label htmlFor="china-dest-city" className="block text-sm font-medium text-[#0B1220] mb-1.5">
              Destination City <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="china-dest-city"
              type="text"
              value={delivery.destinationCity}
              onChange={(e) => onChangeDelivery({ ...delivery, destinationCity: e.target.value })}
              className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
            />
            {errors['chinaSourcing.delivery.destinationCity'] && (
              <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors['chinaSourcing.delivery.destinationCity']}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="china-ship-method" className="block text-sm font-medium text-[#0B1220] mb-1.5">
              Preferred Shipping Method
            </label>
            <select
              id="china-ship-method"
              value={delivery.preferredShippingMethod}
              onChange={(e) =>
                onChangeDelivery({
                  ...delivery,
                  preferredShippingMethod: e.target.value as ChinaDeliveryState['preferredShippingMethod'],
                })
              }
              className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
            >
              {CHINA_SHIPPING_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="china-req-date" className="block text-sm font-medium text-[#0B1220] mb-1.5">
              Required Date (optional)
            </label>
            <input
              id="china-req-date"
              type="date"
              value={delivery.requiredDate}
              onChange={(e) => onChangeDelivery({ ...delivery, requiredDate: e.target.value })}
              className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="china-freq" className="block text-sm font-medium text-[#0B1220] mb-1.5">
              Purchase Frequency
            </label>
            <select
              id="china-freq"
              value={delivery.purchaseFrequency}
              onChange={(e) =>
                onChangeDelivery({
                  ...delivery,
                  purchaseFrequency: e.target.value as ChinaDeliveryState['purchaseFrequency'],
                })
              }
              className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
            >
              {PURCHASE_FREQUENCY_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="china-add-req" className="block text-sm font-medium text-[#0B1220] mb-1.5">
            Additional Requirements
          </label>
          <textarea
            id="china-add-req"
            rows={3}
            value={delivery.additionalRequirements}
            onChange={(e) => onChangeDelivery({ ...delivery, additionalRequirements: e.target.value })}
            className="w-full p-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none resize-y"
          />
        </div>
      </div>
    </div>
  );
}

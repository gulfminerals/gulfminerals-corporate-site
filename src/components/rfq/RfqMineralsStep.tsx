import { Plus, Trash2 } from 'lucide-react';
import {
  CERTIFICATE_OPTIONS,
  FREIGHT_OPTIONS,
  GRADE_OPTIONS,
  PURCHASE_FREQUENCY_OPTIONS,
  REQUIRED_DELIVERY_OPTIONS,
  RFQ_MINERAL_PRODUCTS,
  UNIT_OPTIONS,
  getCommercialTermsForFreight,
  getPackagingOptionsForProduct,
} from '../../data/quotationOptions';
import { ORIGIN_COUNTRY_OPTIONS, countries } from '../../data/countries';
import { generateLineId } from '../../utils/format';
import { SearchableSelect } from '../forms/SearchableSelect';
import { FileUploadField } from '../forms/FileUploadField';

export interface MineralLineState {
  id: string;
  product: (typeof RFQ_MINERAL_PRODUCTS)[number];
  customProductName: string;
  grade: (typeof GRADE_OPTIONS)[number];
  gradeOther: string;
  quantity: number | string;
  unit: (typeof UNIT_OPTIONS)[number];
  unitOther: string;
  packaging: string;
  packagingOther: string;
  purchaseFrequency: (typeof PURCHASE_FREQUENCY_OPTIONS)[number];
  requiredDelivery: (typeof REQUIRED_DELIVERY_OPTIONS)[number];
  requiredDeliveryDate: string;
  certificates: (typeof CERTIFICATE_OPTIONS)[number];
}

export interface MineralsShippingState {
  destinationCountry: string;
  destinationCity: string;
  destinationPort: string;
  preferredOrigin: string;
  preferredOriginOther: string;
  preferredFreight: (typeof FREIGHT_OPTIONS)[number];
  preferredFreightOther: string;
  commercialTerm: string;
  namedPlace: string;
}

interface RfqMineralsStepProps {
  lines: MineralLineState[];
  shipping: MineralsShippingState;
  errors: Record<string, string>;
  files: File[];
  onFilesChange: (files: File[]) => void;
  onChangeLines: (lines: MineralLineState[]) => void;
  onChangeShipping: (shipping: MineralsShippingState) => void;
}

const countrySelectOptions = countries.map((c) => ({ value: c.name, label: c.name }));
const originSelectOptions = ORIGIN_COUNTRY_OPTIONS.map((name) => ({ value: name, label: name }));

export function createDefaultMineralLine(productName = 'Sulphur'): MineralLineState {
  const safeProduct = (RFQ_MINERAL_PRODUCTS as readonly string[]).includes(productName)
    ? (productName as MineralLineState['product'])
    : 'Sulphur';
  const defaultPkg = getPackagingOptionsForProduct(safeProduct)[0] || 'Bulk';

  return {
    id: generateLineId('min'),
    product: safeProduct,
    customProductName: '',
    grade: 'Standard Requirement',
    gradeOther: '',
    quantity: 100,
    unit: 'Metric Tonnes',
    unitOther: '',
    packaging: defaultPkg,
    packagingOther: '',
    purchaseFrequency: 'One-Time',
    requiredDelivery: '30 Days',
    requiredDeliveryDate: '',
    certificates: 'To Be Discussed',
  };
}

export function RfqMineralsStep({
  lines,
  shipping,
  errors,
  files,
  onFilesChange,
  onChangeLines,
  onChangeShipping,
}: RfqMineralsStepProps) {
  const availableTerms = getCommercialTermsForFreight(shipping.preferredFreight);

  function updateLine(index: number, patch: Partial<MineralLineState>) {
    const next = lines.map((line, idx) => {
      if (idx !== index) return line;
      const merged = { ...line, ...patch };
      if (patch.product) {
        const validPkg = getPackagingOptionsForProduct(patch.product);
        if (!validPkg.includes(merged.packaging)) {
          merged.packaging = validPkg[0];
          merged.packagingOther = '';
        }
      }
      return merged;
    });
    onChangeLines(next);
  }

  function updateShipping(patch: Partial<MineralsShippingState>) {
    const merged = { ...shipping, ...patch };
    if (patch.preferredFreight) {
      const allowedTerms = getCommercialTermsForFreight(patch.preferredFreight);
      if (!allowedTerms.includes(merged.commercialTerm)) {
        merged.commercialTerm = 'To Be Discussed';
      }
    }
    onChangeShipping(merged);
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-bold text-[#0B1220]">
          Minerals &amp; Commodity Requirements
        </h2>
        <p className="text-sm text-[#5A6578]">
          Add one or more product lines. Packaging options automatically filter to each selected commodity.
        </p>
      </div>

      {/* Product Lines */}
      <div className="space-y-6">
        {lines.map((line, idx) => {
          const pkgOptions = getPackagingOptionsForProduct(line.product);
          const prefix = `minerals.lines.${idx}`;

          return (
            <div
              key={line.id}
              className="bg-[#F5F6F8] border border-[#E2E6EC] rounded-2xl p-5 sm:p-6 space-y-5"
            >
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2E6EC]">
                <h3 className="font-display text-base font-bold text-[#0B1220]">
                  Product Line {idx + 1}
                </h3>
                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onChangeLines(lines.filter((_, i) => i !== idx))}
                    aria-label={`Remove product line ${idx + 1}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#991B1B] hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor={`${line.id}-product`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Commodity / Product <span className="text-[#B91C1C]">*</span>
                  </label>
                  <select
                    id={`${line.id}-product`}
                    value={line.product}
                    onChange={(e) => updateLine(idx, { product: e.target.value as MineralLineState['product'] })}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  >
                    {RFQ_MINERAL_PRODUCTS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={`${line.id}-grade`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Grade Preference <span className="text-[#B91C1C]">*</span>
                  </label>
                  <select
                    id={`${line.id}-grade`}
                    value={line.grade}
                    onChange={(e) => updateLine(idx, { grade: e.target.value as MineralLineState['grade'] })}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              {(line.product === 'Other Minerals' || line.product === 'Multiple Products') && (
                <div>
                  <label htmlFor={`${line.id}-customProductName`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Specify Product / Mineral Name(s) <span className="text-[#B91C1C]">*</span>
                  </label>
                  <input
                    id={`${line.id}-customProductName`}
                    type="text"
                    value={line.customProductName}
                    onChange={(e) => updateLine(idx, { customProductName: e.target.value })}
                    placeholder="e.g. Gypsum, Limestone or list of commodities"
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  />
                  {errors[`${prefix}.customProductName`] && (
                    <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                      {errors[`${prefix}.customProductName`]}
                    </p>
                  )}
                </div>
              )}

              {line.grade === 'Other' && (
                <div>
                  <label htmlFor={`${line.id}-gradeOther`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Specify Grade Requirement <span className="text-[#B91C1C]">*</span>
                  </label>
                  <input
                    id={`${line.id}-gradeOther`}
                    type="text"
                    value={line.gradeOther}
                    onChange={(e) => updateLine(idx, { gradeOther: e.target.value })}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  />
                  {errors[`${prefix}.gradeOther`] && (
                    <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                      {errors[`${prefix}.gradeOther`]}
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor={`${line.id}-qty`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Quantity <span className="text-[#B91C1C]">*</span>
                  </label>
                  <div className="flex items-center">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() =>
                        updateLine(idx, {
                          quantity: Math.max(1, (Number(line.quantity) || 0) - 10),
                        })
                      }
                      className="h-11 w-10 bg-white border border-r-0 border-[#CFCAC0] rounded-l text-[#0B1220] font-semibold hover:bg-[#EEF1F5] cursor-pointer"
                    >
                      −
                    </button>
                    <input
                      id={`${line.id}-qty`}
                      type="number"
                      min="1"
                      step="any"
                      value={line.quantity}
                      onChange={(e) => updateLine(idx, { quantity: e.target.value })}
                      className="w-full h-11 px-3 text-sm text-center font-mono tabular-nums bg-white border border-[#CFCAC0] focus:border-[#0B1220] focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() =>
                        updateLine(idx, {
                          quantity: (Number(line.quantity) || 0) + 10,
                        })
                      }
                      className="h-11 w-10 bg-white border border-l-0 border-[#CFCAC0] rounded-r text-[#0B1220] font-semibold hover:bg-[#EEF1F5] cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  {errors[`${prefix}.quantity`] && (
                    <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                      {errors[`${prefix}.quantity`]}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor={`${line.id}-unit`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Unit <span className="text-[#B91C1C]">*</span>
                  </label>
                  <select
                    id={`${line.id}-unit`}
                    value={line.unit}
                    onChange={(e) => updateLine(idx, { unit: e.target.value as MineralLineState['unit'] })}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  >
                    {UNIT_OPTIONS.map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={`${line.id}-pkg`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Packaging Preference <span className="text-[#B91C1C]">*</span>
                  </label>
                  <select
                    id={`${line.id}-pkg`}
                    value={line.packaging}
                    onChange={(e) => updateLine(idx, { packaging: e.target.value })}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  >
                    {pkgOptions.map((pkg) => (
                      <option key={pkg} value={pkg}>{pkg}</option>
                    ))}
                  </select>
                </div>
              </div>

              {(line.unit === 'Other' || line.packaging === 'Other') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {line.unit === 'Other' && (
                    <div>
                      <label htmlFor={`${line.id}-unitOther`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                        Specify Unit <span className="text-[#B91C1C]">*</span>
                      </label>
                      <input
                        id={`${line.id}-unitOther`}
                        type="text"
                        value={line.unitOther}
                        onChange={(e) => updateLine(idx, { unitOther: e.target.value })}
                        className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                      />
                    </div>
                  )}
                  {line.packaging === 'Other' && (
                    <div>
                      <label htmlFor={`${line.id}-pkgOther`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                        Specify Packaging <span className="text-[#B91C1C]">*</span>
                      </label>
                      <input
                        id={`${line.id}-pkgOther`}
                        type="text"
                        value={line.packagingOther}
                        onChange={(e) => updateLine(idx, { packagingOther: e.target.value })}
                        className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor={`${line.id}-freq`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Purchase Frequency
                  </label>
                  <select
                    id={`${line.id}-freq`}
                    value={line.purchaseFrequency}
                    onChange={(e) =>
                      updateLine(idx, {
                        purchaseFrequency: e.target.value as MineralLineState['purchaseFrequency'],
                      })
                    }
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  >
                    {PURCHASE_FREQUENCY_OPTIONS.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={`${line.id}-delivery`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Required Delivery
                  </label>
                  <select
                    id={`${line.id}-delivery`}
                    value={line.requiredDelivery}
                    onChange={(e) =>
                      updateLine(idx, {
                        requiredDelivery: e.target.value as MineralLineState['requiredDelivery'],
                      })
                    }
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  >
                    {REQUIRED_DELIVERY_OPTIONS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={`${line.id}-certs`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Certificates
                  </label>
                  <select
                    id={`${line.id}-certs`}
                    value={line.certificates}
                    onChange={(e) =>
                      updateLine(idx, {
                        certificates: e.target.value as MineralLineState['certificates'],
                      })
                    }
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  >
                    {CERTIFICATE_OPTIONS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {line.requiredDelivery === 'Select Date' && (
                <div className="max-w-xs">
                  <label htmlFor={`${line.id}-date`} className="block text-sm font-medium text-[#0B1220] mb-1.5">
                    Target Delivery Date <span className="text-[#B91C1C]">*</span>
                  </label>
                  <input
                    id={`${line.id}-date`}
                    type="date"
                    value={line.requiredDeliveryDate}
                    onChange={(e) => updateLine(idx, { requiredDeliveryDate: e.target.value })}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
                  />
                  {errors[`${prefix}.requiredDeliveryDate`] && (
                    <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                      {errors[`${prefix}.requiredDeliveryDate`]}
                    </p>
                  )}
                </div>
              )}

              <p className="text-xs text-[#5A6578]">
                Packaging options reflect customer preferences, not confirmed supply commitments.
              </p>
            </div>
          );
        })}

        <button
          type="button"
          onClick={() => onChangeLines([...lines, createDefaultMineralLine('Sulphur')])}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1220] bg-white border border-[#0B1220]/35 rounded hover:bg-[#EEF1F5] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Another Product Line</span>
        </button>
      </div>

      {/* Specification Sheet Upload */}
      <FileUploadField
        id="rfq-minerals-spec"
        label="Specification Sheet / Supporting Documents"
        files={files}
        onChange={onFilesChange}
      />

      {/* Shipping & Commercial Terms Preferences */}
      <div className="pt-6 border-t border-[#E2E6EC] space-y-5">
        <div>
          <h3 className="font-display text-lg font-bold text-[#0B1220]">
            Shipping &amp; Delivery Preferences
          </h3>
          <p className="text-xs text-[#5A6578] mt-1">
            All selections are customer preferences subject to commercial confirmation. Sea-specific terms (FOB, CFR, CIF) appear only for Sea, Supplier Recommendation or Other freight.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SearchableSelect
            id="ship-dest-country"
            label="Destination Country"
            required
            value={shipping.destinationCountry}
            options={countrySelectOptions}
            onChange={(val) => updateShipping({ destinationCountry: val })}
            error={errors['minerals.shipping.destinationCountry']}
          />

          <div>
            <label htmlFor="ship-dest-city" className="block text-sm font-medium text-[#0B1220] mb-1.5">
              Destination City <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="ship-dest-city"
              type="text"
              value={shipping.destinationCity}
              onChange={(e) => updateShipping({ destinationCity: e.target.value })}
              className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
            />
            {errors['minerals.shipping.destinationCity'] && (
              <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                {errors['minerals.shipping.destinationCity']}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ship-dest-port" className="block text-sm font-medium text-[#0B1220] mb-1.5">
              Destination Port (where relevant)
            </label>
            <input
              id="ship-dest-port"
              type="text"
              value={shipping.destinationPort}
              onChange={(e) => updateShipping({ destinationPort: e.target.value })}
              className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
            />
          </div>

          <SearchableSelect
            id="ship-origin"
            label="Preferred Country of Origin"
            required
            value={shipping.preferredOrigin}
            options={originSelectOptions}
            onChange={(val) => updateShipping({ preferredOrigin: val })}
            error={errors['minerals.shipping.preferredOrigin']}
          />
        </div>

        {shipping.preferredOrigin === 'Other' && (
          <div className="max-w-sm">
            <label htmlFor="ship-origin-other" className="block text-sm font-medium text-[#0B1220] mb-1.5">
              Specify Preferred Origin <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="ship-origin-other"
              type="text"
              value={shipping.preferredOriginOther}
              onChange={(e) => updateShipping({ preferredOriginOther: e.target.value })}
              className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="ship-freight" className="block text-sm font-medium text-[#0B1220] mb-1.5">
              Preferred Freight <span className="text-[#B91C1C]">*</span>
            </label>
            <select
              id="ship-freight"
              value={shipping.preferredFreight}
              onChange={(e) =>
                updateShipping({
                  preferredFreight: e.target.value as MineralsShippingState['preferredFreight'],
                })
              }
              className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
            >
              {FREIGHT_OPTIONS.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ship-term" className="block text-sm font-medium text-[#0B1220] mb-1.5">
              Commercial Term (Incoterms)
            </label>
            <select
              id="ship-term"
              value={shipping.commercialTerm}
              onChange={(e) => updateShipping({ commercialTerm: e.target.value })}
              className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
            >
              {availableTerms.map((term) => (
                <option key={term} value={term}>{term}</option>
              ))}
            </select>
            {errors['minerals.shipping.commercialTerm'] && (
              <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                {errors['minerals.shipping.commercialTerm']}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="ship-named-place" className="block text-sm font-medium text-[#0B1220] mb-1.5">
              Named Place or Port
            </label>
            <input
              id="ship-named-place"
              type="text"
              value={shipping.namedPlace}
              onChange={(e) => updateShipping({ namedPlace: e.target.value })}
              placeholder="e.g. Sohar Port"
              className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
            />
          </div>
        </div>

        {shipping.preferredFreight === 'Other' && (
          <div className="max-w-sm">
            <label htmlFor="ship-freight-other" className="block text-sm font-medium text-[#0B1220] mb-1.5">
              Specify Preferred Freight <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="ship-freight-other"
              type="text"
              value={shipping.preferredFreightOther}
              onChange={(e) => updateShipping({ preferredFreightOther: e.target.value })}
              className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
            />
          </div>
        )}
      </div>
    </div>
  );
}

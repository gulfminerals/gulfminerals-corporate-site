import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCommercialTermsForFreight,
  getPackagingOptionsForProduct,
} from '../src/data/quotationOptions';
import {
  contactPayloadSchema,
  mineralLineSchema,
  mineralsShippingSchema,
  quotationPayloadSchema,
} from '../src/validations/forms';
import { slugToMineralOption } from '../src/utils/format';

test('packaging preferences filter strictly per product', () => {
  const sulphur = getPackagingOptionsForProduct('Sulphur');
  assert.ok(sulphur.includes('Standard Bags'));
  assert.ok(!sulphur.includes('Drums'));

  const bitumen = getPackagingOptionsForProduct('Bitumen');
  assert.ok(bitumen.includes('Drums'));
  assert.ok(!bitumen.includes('Standard Bags'));
  assert.ok(!bitumen.includes('Jumbo Bags'));

  const chrome = getPackagingOptionsForProduct('Chrome Ore');
  assert.deepEqual(chrome, ['Bulk', 'Jumbo Bags', 'Containers', 'Other']);

  const other = getPackagingOptionsForProduct('Other Minerals');
  assert.ok(other.includes('Drums'));
  assert.ok(other.includes('Standard Bags'));
});

test('FOB, CFR, CIF shown only for Sea, Supplier Recommendation or Other', () => {
  const roadTerms = getCommercialTermsForFreight('Road');
  assert.ok(!roadTerms.includes('FOB'));
  assert.ok(!roadTerms.includes('CFR'));
  assert.ok(!roadTerms.includes('CIF'));
  assert.ok(roadTerms.includes('DAP'));

  const airTerms = getCommercialTermsForFreight('Air');
  assert.ok(!airTerms.includes('FOB'));
  assert.ok(!airTerms.includes('CFR'));
  assert.ok(!airTerms.includes('CIF'));

  const seaTerms = getCommercialTermsForFreight('Sea');
  assert.ok(seaTerms.includes('FOB'));
  assert.ok(seaTerms.includes('CFR'));
  assert.ok(seaTerms.includes('CIF'));

  const recTerms = getCommercialTermsForFreight('Supplier Recommendation');
  assert.ok(recTerms.includes('FOB'));
});

test('shipping schema rejects CIF on Road freight', () => {
  const invalid = mineralsShippingSchema.safeParse({
    destinationCountry: 'Oman',
    destinationCity: 'Sohar',
    preferredOrigin: 'Supplier Recommendation',
    preferredFreight: 'Road',
    commercialTerm: 'CIF',
  });
  assert.equal(invalid.success, false);
});

test('mineral line schema rejects invalid packaging for product', () => {
  const invalid = mineralLineSchema.safeParse({
    id: 'line-1',
    product: 'Bitumen',
    grade: 'Standard Requirement',
    quantity: 50,
    unit: 'Metric Tonnes',
    packaging: 'Standard Bags', // Not allowed for Bitumen
    purchaseFrequency: 'One-Time',
    requiredDelivery: '30 Days',
    certificates: 'To Be Discussed',
  });
  assert.equal(invalid.success, false);
});

test('business customer requires company name', () => {
  const res = quotationPayloadSchema.safeParse({
    requirementType: 'other',
    otherRequirement: {
      enquiryCategory: 'Custom Commodity Trading',
      subject: 'Port shipment inquiry',
      description: 'Coordinated bulk shipment requirement from Sohar.',
      location: 'Sohar, Oman',
      expectedTimeline: '30 Days',
    },
    customer: {
      customerType: 'Business',
      fullName: 'Tariq Al Balushi',
      companyName: '',
      email: 'buyer@example.com',
      countryCode: '+968',
      mobileNumber: '91234567',
      country: 'Oman',
      city: 'Sohar',
      preferredContactMethod: 'Email',
      privacyConsent: true,
    },
    formStartedAt: Date.now() - 5000,
  });
  assert.equal(res.success, false);
});

test('contact payload rejects missing privacy consent and honeypot', () => {
  const res = contactPayloadSchema.safeParse({
    fullName: 'Amina Hassan',
    email: 'amina@example.com',
    countryCode: '+968',
    mobileNumber: '98765432',
    country: 'Oman',
    enquiryType: 'General Enquiry',
    subject: 'Sulphur supply',
    message: 'Please share commercial review instructions.',
    privacyConsent: false,
    website: 'https://spam.example',
    formStartedAt: Date.now() - 5000,
  });
  assert.equal(res.success, false);
});

test('slugToMineralOption maps URL slugs accurately', () => {
  assert.equal(slugToMineralOption('chrome-ore'), 'Chrome Ore');
  assert.equal(slugToMineralOption('other-minerals'), 'Other Minerals');
  assert.equal(slugToMineralOption(null), 'Sulphur');
});

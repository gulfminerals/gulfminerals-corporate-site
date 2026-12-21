import { OTHER_ENQUIRY_CATEGORIES } from '../../data/quotationOptions';
import { FileUploadField } from '../forms/FileUploadField';

export interface OtherRequirementState {
  enquiryCategory: (typeof OTHER_ENQUIRY_CATEGORIES)[number];
  subject: string;
  description: string;
  estimatedQuantity: string;
  location: string;
  expectedTimeline: string;
  remarks: string;
}

interface RfqOtherStepProps {
  value: OtherRequirementState;
  errors: Record<string, string>;
  files: File[];
  onFilesChange: (files: File[]) => void;
  onChange: (value: OtherRequirementState) => void;
}

export function RfqOtherStep({ value, errors, files, onFilesChange, onChange }: RfqOtherStepProps) {
  function patch(next: Partial<OtherRequirementState>) {
    onChange({ ...value, ...next });
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-bold text-[#0B1220]">
          Other Business Requirements
        </h2>
        <p className="text-sm text-[#5A6578]">
          Share details of your custom procurement or commercial enquiry.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="other-category" className="block text-sm font-medium text-[#0B1220] mb-1.5">
            Enquiry Category <span className="text-[#B91C1C]">*</span>
          </label>
          <select
            id="other-category"
            value={value.enquiryCategory}
            onChange={(e) => patch({ enquiryCategory: e.target.value as OtherRequirementState['enquiryCategory'] })}
            className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
          >
            {OTHER_ENQUIRY_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="other-subject" className="block text-sm font-medium text-[#0B1220] mb-1.5">
            Requirement Subject <span className="text-[#B91C1C]">*</span>
          </label>
          <input
            id="other-subject"
            type="text"
            value={value.subject}
            onChange={(e) => patch({ subject: e.target.value })}
            className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
          />
          {errors['otherRequirement.subject'] && (
            <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors['otherRequirement.subject']}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="other-desc" className="block text-sm font-medium text-[#0B1220] mb-1.5">
          Description <span className="text-[#B91C1C]">*</span>
        </label>
        <textarea
          id="other-desc"
          rows={4}
          value={value.description}
          onChange={(e) => patch({ description: e.target.value })}
          className="w-full p-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none resize-y"
        />
        {errors['otherRequirement.description'] && (
          <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors['otherRequirement.description']}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="other-qty" className="block text-sm font-medium text-[#0B1220] mb-1.5">
            Estimated Quantity / Project Size
          </label>
          <input
            id="other-qty"
            type="text"
            value={value.estimatedQuantity}
            onChange={(e) => patch({ estimatedQuantity: e.target.value })}
            className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="other-location" className="block text-sm font-medium text-[#0B1220] mb-1.5">
            Location <span className="text-[#B91C1C]">*</span>
          </label>
          <input
            id="other-location"
            type="text"
            value={value.location}
            onChange={(e) => patch({ location: e.target.value })}
            className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
          />
          {errors['otherRequirement.location'] && (
            <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors['otherRequirement.location']}</p>
          )}
        </div>
        <div>
          <label htmlFor="other-timeline" className="block text-sm font-medium text-[#0B1220] mb-1.5">
            Expected Timeline <span className="text-[#B91C1C]">*</span>
          </label>
          <input
            id="other-timeline"
            type="text"
            placeholder="e.g. 30 Days"
            value={value.expectedTimeline}
            onChange={(e) => patch({ expectedTimeline: e.target.value })}
            className="w-full h-11 px-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none"
          />
          {errors['otherRequirement.expectedTimeline'] && (
            <p role="alert" className="text-xs text-[#B91C1C] mt-1">{errors['otherRequirement.expectedTimeline']}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="other-remarks" className="block text-sm font-medium text-[#0B1220] mb-1.5">
          Remarks
        </label>
        <textarea
          id="other-remarks"
          rows={3}
          value={value.remarks}
          onChange={(e) => patch({ remarks: e.target.value })}
          className="w-full p-3.5 text-sm bg-white border border-[#CFCAC0] rounded focus:border-[#0B1220] focus:outline-none resize-y"
        />
      </div>

      <FileUploadField
        id="rfq-other-files"
        label="Supporting Documents"
        files={files}
        onChange={onFilesChange}
      />
    </div>
  );
}

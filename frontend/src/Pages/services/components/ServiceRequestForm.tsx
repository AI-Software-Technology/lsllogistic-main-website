import { useMemo, useState, type FormEvent } from "react";
import {
  getServiceFormConfig,
  defaultServiceFormConfig,
  type ServiceFormConfig,
  type FormField,
} from "@/Data/serviceRequests";
import { apiRequest } from "@/Services/apiClient";

interface ServiceRequestFormProps {
  serviceSlug: string;
  serviceName: string;
}

type FieldValues = Record<string, string>;

interface SubmittedEnquiry {
  enquiryId: string;
  serviceName: string;
  status: string;
  submittedAt: string;
}

interface CreateEnquiryResponse {
  ok: boolean;
  enquiry?: SubmittedEnquiry;
}

const BASE_FIELDS: FormField[] = [
  { name: "fullName", label: "Full Name", type: "text", required: true, placeholder: "Your full name" },
  { name: "companyName", label: "Company Name", type: "text", placeholder: "Your company name" },
  { name: "email", label: "Email Address", type: "email", required: true, placeholder: "you@company.com" },
  { name: "phone", label: "Phone Number", type: "tel", required: true, placeholder: "+91 98000 00000" },
];

function Field({ field, value, onChange }: { field: FormField; value: string; onChange: (v: string) => void }) {
  const base = {
    id: field.name,
    name: field.name,
    required: field.required,
    value,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
    className:
      "w-full rounded-md border border-background-300 bg-background-50 px-3.5 py-3 text-base text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200 sm:px-4 sm:text-sm",
  };

  if (field.type === "textarea") {
    return (
      <textarea
        {...base}
        rows={4}
        placeholder={field.placeholder}
        className={`${base.className} resize-none`}
      />
    );
  }
  if (field.type === "select") {
    return (
      <select {...base} required={field.required}>
        <option value="">Select...</option>
        {(field.options ?? []).map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    );
  }
  return <input {...base} type={field.type} placeholder={field.placeholder} />;
}

export default function ServiceRequestForm({ serviceSlug, serviceName }: ServiceRequestFormProps) {
  const config: ServiceFormConfig = useMemo(
    () => getServiceFormConfig(serviceSlug) ?? defaultServiceFormConfig,
    [serviceSlug]
  );

  const originField: FormField = {
    name: "origin",
    label: config.originLabel,
    type: "text",
    required: true,
    placeholder: config.originPlaceholder,
  };
  const destinationField: FormField = {
    name: "destination",
    label: config.destinationLabel,
    type: "text",
    required: true,
    placeholder: config.destinationPlaceholder,
  };

  const allFields = [originField, destinationField, ...config.extras];
  const baseNames = BASE_FIELDS.map((f) => f.name);

  const [values, setValues] = useState<FieldValues>({});
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [enquiry, setEnquiry] = useState<SubmittedEnquiry | null>(null);

  const setValue = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const fullName = (values.fullName ?? "").trim();
    const email = (values.email ?? "").trim();
    const phone = (values.phone ?? "").trim();
    const origin = (values.origin ?? "").trim();
    const destination = (values.destination ?? "").trim();

    if (fullName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!phone) {
      setError("Please enter your phone number.");
      return;
    }
    if (!origin) {
      setError(`Please enter the ${originField.label.toLowerCase()}.`);
      return;
    }
    if (!destination) {
      setError(`Please enter the ${destinationField.label.toLowerCase()}.`);
      return;
    }

    for (const extraField of config.extras) {
      if (extraField.required && !(values[extraField.name] ?? "").trim()) {
        setError(`Please select or enter ${extraField.label}.`);
        return;
      }
    }

    const details: Record<string, string> = {};
    allFields.forEach((field) => {
      if (!baseNames.includes(field.name) && field.name !== "origin" && field.name !== "destination") {
        const v = (values[field.name] ?? "").trim();
        if (v) details[field.label] = v;
      }
    });

    setSubmitting(true);
    try {
      const response = await apiRequest<CreateEnquiryResponse>("/api/enquiries", {
        method: "POST",
        body: {
          source: "service_page",
          customerName: fullName,
          companyName: (values.companyName ?? "").trim(),
          email,
          phone,
          serviceSlug,
          serviceName,
          origin,
          destination,
          cargoType:
            (values.cargoType ?? "").trim() ||
            (values.productType ?? "").trim() ||
            "General Cargo",
          details,
          message: (values.message ?? "").trim(),
          companyAlt: honeypot,
        },
      });

      if (response.enquiry) {
        setEnquiry(response.enquiry);
      } else {
        setEnquiry({
          enquiryId: "SUBMITTED",
          serviceName,
          status: "New",
          submittedAt: "",
        });
      }
      setValues({});
      setHoneypot("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your enquiry right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (enquiry) {
    return (
      <div className="rounded-lg border border-background-200 bg-background-50 p-5 text-center sm:p-8 md:p-12">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-100">
          <i className="ri-checkbox-circle-fill text-3xl text-accent-600" aria-hidden />
        </span>
        <h3 className="mt-6 font-heading text-xl font-bold text-foreground-950 md:text-2xl">
          Enquiry Submitted Successfully
        </h3>
        <p className="mx-auto mt-3 max-w-md text-sm text-foreground-600">
          Your logistics enquiry has been received successfully. Our team will review the
          requirements and create your shipment order shortly. Please save your Enquiry ID for
          reference.
        </p>
        <div className="mx-auto mt-6 inline-flex max-w-full flex-col items-center rounded-lg border border-background-200 bg-background-100 px-5 py-4 sm:px-8 sm:py-5">
          <span className="text-xs uppercase tracking-wide text-foreground-500">Your Enquiry ID</span>
          <span className="mt-1 break-all font-heading text-xl font-bold tracking-wide text-primary-700 sm:text-2xl">
            {enquiry.enquiryId}
          </span>
        </div>
        <div className="mt-4 flex items-start justify-center gap-2 text-xs text-foreground-500">
          <i className="ri-information-line mt-0.5 shrink-0" aria-hidden />
          <span>You will receive an AWB (Air Waybill) number once your enquiry is confirmed — use it to track your shipment.</span>
        </div>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => {
              setEnquiry(null);
              setValues({});
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-primary-600 px-6 py-3 text-sm font-semibold text-background-50 transition hover:bg-primary-700 sm:w-auto sm:whitespace-nowrap"
          >
            <i className="ri-add-line" aria-hidden />
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-background-200 bg-background-50 p-4 sm:p-6 md:p-8" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {BASE_FIELDS.map((field) => (
          <div key={field.name}>
            <label htmlFor={field.name} className="mb-1.5 block text-xs font-semibold text-foreground-700">
              {field.label}
              {field.required && <span className="ml-0.5 text-red-500">*</span>}
            </label>
            <Field field={field} value={values[field.name] ?? ""} onChange={(v) => setValue(field.name, v)} />
          </div>
        ))}

        {allFields.map((field) => (
          <div key={field.name} className={field.full || field.type === "textarea" ? "sm:col-span-2" : ""}>
            <label htmlFor={field.name} className="mb-1.5 block text-xs font-semibold text-foreground-700">
              {field.label}
              {field.required && <span className="ml-0.5 text-red-500">*</span>}
            </label>
            <Field field={field} value={values[field.name] ?? ""} onChange={(v) => setValue(field.name, v)} />
          </div>
        ))}

        <div className="sm:col-span-2">
          <label htmlFor="message" className="mb-1.5 block text-xs font-semibold text-foreground-700">
            Additional Requirements / Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            maxLength={500}
            placeholder="Tell us about your shipment requirements and our logistics team will get back to you with the next steps."
            value={values.message ?? ""}
            onChange={(e) => setValue("message", e.target.value)}
            className="w-full resize-none rounded-md border border-background-300 bg-background-50 px-3.5 py-3 text-base text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200 sm:px-4 sm:text-sm"
          />
        </div>
      </div>

      <input
        type="text"
        name="company_alt"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="lsl-hp-field"
      />

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <i className="ri-error-warning-line mt-0.5" aria-hidden />
          {error}
        </div>
      )}

      <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-foreground-500">
          By submitting, you agree to be contacted by our logistics team regarding your request.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary-600 px-6 py-3.5 text-sm font-semibold text-background-50 transition hover:bg-primary-700 disabled:opacity-60 sm:w-auto"
        >
          {submitting ? (
            <i className="ri-loader-4-line animate-spin" aria-hidden />
          ) : (
            <i className="ri-send-plane-fill" aria-hidden />
          )}
          {submitting ? "Submitting..." : "Submit Enquiry"}
        </button>
      </div>
    </form>
  );
}
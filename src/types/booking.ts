export interface EstimateLine {
  label: string;
  amount: number;
}

export interface Estimate {
  nights: number;
  lines: EstimateLine[];
  total: number;
  /** Things the estimate deliberately does not cover. */
  notes: string[];
}

export interface EnquiryFormState {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string>;
  reference?: string;
  /** null when no WhatsApp number is configured */
  whatsappUrl?: string | null;
}

export const initialEnquiryState: EnquiryFormState = { status: "idle" };

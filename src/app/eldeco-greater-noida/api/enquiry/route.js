import { submitEnquiry } from "@/eld-g-noida/controllers/enquiryController";

export const dynamic = "force-dynamic";

/** POST /eldeco-greater-noida/api/enquiry — see controllers/enquiryController.js */
export async function POST(request) {
  return submitEnquiry(request);
}

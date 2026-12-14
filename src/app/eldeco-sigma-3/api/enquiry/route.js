import { submitEnquiry } from "@/eldeco-sigma-3/controllers/enquiryController";

export const dynamic = "force-dynamic";

/** POST /eldeco-sigma-3/api/enquiry — see controllers/enquiryController.js */
export async function POST(request) {
  return submitEnquiry(request);
}

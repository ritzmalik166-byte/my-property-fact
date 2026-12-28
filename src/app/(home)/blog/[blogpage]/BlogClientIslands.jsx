"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Form } from "react-bootstrap";
import { toast } from "react-toastify";
import { usePathname } from "next/navigation";
import { LoadingSpinner } from "@/app/_global_components/LoadingSpinner";
import detailStyles from "./blogpage.module.css";
import { submitBlogEnquiryAction } from "../actions";
import { buildEnquirySubmitData } from "@/lib/leadTracker";
import LeadFormOtpStep from "@/components/LeadFormOtpStep";
import { useLeadOtp } from "@/hooks/useLeadOtp";
import { gateLeadFormOtp } from "@/lib/leadFormOtpGate";
import { leadFormOtpActiveClass } from "@/lib/leadFormOtpUi";
import {
  validateLeadEmail,
  validateLeadName,
  validateLeadPhone,
} from "@/lib/leadValidation";

export function BlogTocInteractive({ toc = [] }) {
  const tocNavRef = useRef(null);
  const [activeTocId, setActiveTocId] = useState("");
  const [mainTocScrolledPast, setMainTocScrolledPast] = useState(false);
  const [floatingTocDismissed, setFloatingTocDismissed] = useState(false);
  const [userHasScrolled, setUserHasScrolled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    let acceptScrolls = false;
    const t = window.setTimeout(() => {
      acceptScrolls = true;
    }, 200);
    const onScroll = () => {
      if (acceptScrolls) setUserHasScrolled(true);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!toc.length) return undefined;
    const el = tocNavRef.current;
    if (!el) return undefined;

    const io = new IntersectionObserver(
      ([entry]) => {
        const inView = entry.isIntersecting;
        const { bottom } = entry.boundingClientRect;
        const pastDown = !inView && bottom < 0;
        setMainTocScrolledPast(pastDown);
        if (inView) setFloatingTocDismissed(false);
      },
      { root: null, rootMargin: "0px", threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [toc.length]);

  useEffect(() => {
    if (!toc.length) return undefined;
    const els = toc
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);
    if (!els.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveTocId(visible[0].target.id);
      },
      { rootMargin: "-120px 0px -60% 0px", threshold: [0, 0.25, 0.5, 0.75] },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [toc]);

  const handleTocClick = (e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    const offset = 100;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: "smooth" });
    if (typeof window.history?.replaceState === "function") {
      window.history.replaceState(null, "", `#${id}`);
    }
    setActiveTocId(id);
  };

  if (!toc.length) return null;

  return (
    <>
      <nav
        ref={tocNavRef}
        className={detailStyles.tocCard}
        aria-label="Table of contents"
      >
        <div className={detailStyles.tocTitle}>Table of Contents</div>
        <ol className={detailStyles.tocList}>
          {toc.map((item, idx) => (
            <li key={item.id} className={detailStyles.tocItem}>
              <a
                href={`#${item.id}`}
                title={`Go to: ${item.text}`}
                onClick={(e) => handleTocClick(e, item.id)}
                className={`${detailStyles.tocLink} ${activeTocId === item.id ? detailStyles.tocLinkActive : ""}`}
              >
                <span className={detailStyles.tocIndex}>{idx + 1}.</span>
                <span className={detailStyles.tocText}>{item.text}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {userHasScrolled && mainTocScrolledPast && !floatingTocDismissed && (
        <div
          className={detailStyles.tocFloat}
          role="complementary"
          aria-label="On this page — jump to a section"
        >
          <div className={detailStyles.tocFloatHeader}>
            <span className={detailStyles.tocFloatHeaderTitle}>Table Of Content</span>
            <button
              type="button"
              className={detailStyles.tocFloatClose}
              onClick={() => setFloatingTocDismissed(true)}
              aria-label="Hide section navigation"
            >
              ×
            </button>
          </div>
          <ol className={detailStyles.tocFloatList}>
            {toc.map((item, idx) => (
              <li key={item.id} className={detailStyles.tocFloatItem}>
                <a
                  href={`#${item.id}`}
                  title={`Go to: ${item.text}`}
                  onClick={(e) => handleTocClick(e, item.id)}
                  className={`${detailStyles.tocFloatLink} ${activeTocId === item.id ? detailStyles.tocFloatLinkActive : ""}`}
                >
                  <span className={detailStyles.tocFloatIndex}>{idx + 1}.</span>
                  <span className={detailStyles.tocFloatText}>{item.text}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}
    </>
  );
}

export function BlogEnquirySidebar({ blogTitle = "", blogKeywords = "" }) {
  const [showLoading, setShowLoading] = useState(false);
  const [buttonName, setButtonName] = useState("Submit Enquiry");
  const initialFormData = {
    name: "",
    email: "",
    phone: "",
    message: "",
    enquiryFrom: "",
    projectLink: "",
    pageName: "",
  };
  const [formData, setFormData] = useState(initialFormData);
  const [validated, setValidated] = useState(false);
  const leadOtp = useLeadOtp(formData.phone);
  const blogFormRef = useRef(null);
  const pathname = usePathname();
  const [errors, setErrors] = useState({ name: "", email: "", phone: "" });
  const [showAllCategories, setShowAllCategories] = useState(false);

  const categoriesList = String(blogKeywords || "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
  const initialCategoriesCount = 6;
  const visibleCategories = showAllCategories
    ? categoriesList
    : categoriesList.slice(0, initialCategoriesCount);
  const hasMoreCategories = categoriesList.length > initialCategoriesCount;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;

    const nameError = validateLeadName(formData.name);
    const emailError = validateLeadEmail(formData.email);
    const phoneError = validateLeadPhone(formData.phone);
    setErrors({ name: nameError, email: emailError, phone: phoneError });

    const isFormValid = form.checkValidity() && !nameError && !emailError && !phoneError;
    if (!isFormValid) {
      setValidated(true);
      event.stopPropagation();
      toast.error(nameError || emailError || phoneError || "Please fill all fields correctly!");
      return;
    }

    const otpGate = await gateLeadFormOtp(leadOtp, formData.phone);
    if (!otpGate.ok) {
      if (otpGate.tone === "info") toast.info(otpGate.message);
      else toast.error(otpGate.message);
      return;
    }

    try {
      setShowLoading(true);
      setButtonName("");
      const submitData = {
        ...formData,
        enquiryFrom: String(blogTitle || "").replace(/\u00A0/g, " "),
        projectLink: process.env.NEXT_PUBLIC_UI_URL + pathname,
        pageName: "Blog Page",
      };
      const payload = await buildEnquirySubmitData(submitData);
      const response = await submitBlogEnquiryAction(payload);
      if (response.ok) {
        if (typeof window !== "undefined" && typeof window.gtag === "function") {
          window.gtag("event", "generate_lead", { page_location: window.location.href });
        }
        setFormData(initialFormData);
        setValidated(false);
        setErrors({ name: "", email: "", phone: "" });
        leadOtp.reset();
        toast.success("Enquiry sent successfully");
      } else {
        toast.error(response.message || "Failed to send enquiry. Please try again.");
      }
    } catch (error) {
      toast.error(error?.message || "Something went wrong");
      console.error("Error submitting form:", error);
    } finally {
      setShowLoading(false);
      setButtonName("Submit Enquiry");
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (name === "name" || name === "email" || name === "phone") {
      const error =
        name === "name"
          ? validateLeadName(value)
          : name === "email"
            ? validateLeadEmail(value)
            : validateLeadPhone(value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  return (
    <div className={detailStyles.stickyRail}>
      <div className={detailStyles.formCard}>
        <div className={detailStyles.formCardTitle} id="blog-detail-get-in-touch">
          Get in Touch
        </div>
        <Form
          ref={blogFormRef}
          noValidate
          validated={validated}
          onSubmit={handleSubmit}
          aria-labelledby="blog-detail-get-in-touch"
          className={`lead-form-fields ${leadFormOtpActiveClass(leadOtp)}`.trim()}
        >
          <Form.Group className="mb-3" controlId="name">
            <Form.Control
              type="text"
              placeholder="Your name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              isInvalid={!!errors.name || (validated && !formData.name.trim())}
              required
            />
            <Form.Control.Feedback type="invalid">
              {errors.name || "Please enter your name."}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="email">
            <Form.Control
              type="email"
              placeholder="Your email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              isInvalid={!!errors.email || (validated && !formData.email.trim())}
              required
            />
            <Form.Control.Feedback type="invalid">
              {errors.email || "Please enter a valid email address."}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="phone">
            <Form.Control
              type="tel"
              placeholder="Your phone number"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              isInvalid={!!errors.phone || (validated && !formData.phone.trim())}
              required
            />
            <Form.Control.Feedback type="invalid">
              {errors.phone || "Please enter a valid phone number."}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="message">
            <Form.Control
              as="textarea"
              rows={4}
              placeholder="Write your message here..."
              name="message"
              value={formData.message}
              onChange={handleChange}
            />
          </Form.Group>

          <LeadFormOtpStep
            phone={formData.phone}
            leadOtp={leadOtp}
            className="mb-3"
            autoSubmitFormRef={blogFormRef}
          />

          <Button
            type="submit"
            className={detailStyles.blogDetailSubmitBtn}
            disabled={showLoading}
          >
            {buttonName} <LoadingSpinner show={showLoading} />
          </Button>
        </Form>
      </div>

      {categoriesList.length > 0 && (
        <div className={detailStyles.sidebarCard}>
          <div className={detailStyles.sidebarCardTitle}>Blog Tags</div>
          <div className={detailStyles.sidebarCategoriesWrap}>
            {visibleCategories.map((keyword, index) => (
              <span key={index} className={detailStyles.sidebarCategoryTag}>
                {keyword}
              </span>
            ))}
          </div>
          {hasMoreCategories && (
            <button
              type="button"
              className={detailStyles.readMoreCategoriesBtn}
              onClick={() => setShowAllCategories((prev) => !prev)}
            >
              {showAllCategories ? "Show less" : "Read more"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}


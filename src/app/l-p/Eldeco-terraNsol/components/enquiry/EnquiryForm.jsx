"use client";

import { useEffect, useRef, useState } from "react";
import { THANK_YOU_PATH } from "../../config/paths";
import Icon from "../ui/Icon";
import { icons } from "../../assets";
import { CONSENT_TEXT, RERA } from "../../data/content";
import { LeadValidationError, submitLead } from "../../lib/leadSubmit";
import { RETURN_SECTIONS, markLeadSubmitted } from "../../lib/leadUnlock";
import {
  EMAIL_MAX,
  MESSAGE_MAX,
  NAME_MAX,
  sanitizeNameInput,
  sanitizePhoneInput,
} from "../../lib/validation";
import styles from "./EnquiryForm.module.css";

const NO_ERRORS = { name: "", phone: "", email: "", message: "" };
const FIELDS = ["name", "phone", "email", "message"];

/**
 * "Enquiry form" component (23:561 sidebar, 23:595 final CTA, 23:690 mobile, popup).
 * Every instance submits through lib/leadSubmit.js → RMW CRM + Eldeco CRM + Google Sheet.
 *   source       form name stored with the lead (CRM `form_name`, sheet "Form" column)
 */
export default function EnquiryForm({
  title = "Get Exclusive Price from Developer",
  submitLabel = "Get Exclusive Price",
  source = "Enquiry form",
  className = "",
  idPrefix = "ets",
  headingLevel = "h2",
  returnTo = "",
}) {
  // idle → sending → success (redirecting) | error
  const [state, setState] = useState("idle");
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState(NO_ERRORS);
  const busy = state === "sending" || state === "success";
  const Heading = headingLevel;
  // synchronous lock — state updates are async, so a fast double click could slip through
  const submittingRef = useRef(false);

  // back button after redirect restores the page from bfcache with the form still locked
  useEffect(() => {
    const onPageShow = (event) => {
      if (!event.persisted) return;
      submittingRef.current = false;
      setState("idle");
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  async function onSubmit(event) {
    event.preventDefault();
    if (busy || submittingRef.current) return; // no double submits
    submittingRef.current = true;
    const form = event.currentTarget;

    setState("sending");
    setFormError("");
    setFieldErrors(NO_ERRORS);

    try {
      await submitLead(form, source);
      markLeadSubmitted();
      setState("success");
      // e.g. the Location map gate → thank-you page sends them back to #location (now unlocked)
      window.location.href = RETURN_SECTIONS.includes(returnTo)
        ? `${THANK_YOU_PATH}?return=${returnTo}`
        : THANK_YOU_PATH;
    } catch (error) {
      submittingRef.current = false;
      setState("error");
      if (error instanceof LeadValidationError) {
        setFieldErrors({ ...NO_ERRORS, ...error.fieldErrors });
        const firstInvalid = FIELDS.find((f) => error.fieldErrors[f]);
        form.elements.namedItem(firstInvalid)?.focus({ preventScroll: false });
      } else {
        setFormError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
      }
    }
  }

  // clear a field's error as soon as the visitor edits it
  const clearError = (field) => () => {
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    if (formError) setFormError("");
  };

  const id = (name) => `${idPrefix}-${name}`;
  const fieldProps = (name) => ({
    id: id(name),
    name,
    "aria-invalid": fieldErrors[name] ? true : undefined,
    "aria-describedby": fieldErrors[name] ? id(`${name}-error`) : undefined,
    onInput: clearError(name),
  });
  const errorText = (name) =>
    fieldErrors[name] ? (
      <p id={id(`${name}-error`)} className={styles.fieldError}>
        {fieldErrors[name]}
      </p>
    ) : null;

  return (
    <form
      className={`${styles.form} ${className}`}
      onSubmit={onSubmit}
      noValidate
      aria-busy={busy}
      data-crm-form={source}
    >
      <Heading className={styles.title}>{title}</Heading>

      {/* fieldset[disabled] locks every input + the submit button while sending */}
      <fieldset className={styles.fieldset} disabled={busy}>
        <div className={styles.field}>
          <label htmlFor={id("name")} className={styles.label}>
            Full Name
          </label>
          <div className={`${styles.input} ${fieldErrors.name ? styles.invalid : ""}`}>
            <input
              {...fieldProps("name")}
              type="text"
              autoComplete="name"
              placeholder="Enter your name"
              maxLength={NAME_MAX}
              onChange={(e) => {
                // letters and spaces only
                const clean = sanitizeNameInput(e.target.value);
                if (clean !== e.target.value) e.target.value = clean;
              }}
            />
          </div>
          {errorText("name")}
        </div>

        <div className={styles.field}>
          <label htmlFor={id("phone")} className={styles.label}>
            Phone Number
          </label>
          <div className={`${styles.input} ${fieldErrors.phone ? styles.invalid : ""}`}>
            <span className={styles.prefix} aria-hidden="true">
              +91
              <span className={styles.prefixRule} />
            </span>
            <input
              {...fieldProps("phone")}
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="98XXXXXXXX"
              maxLength={10}
              onChange={(e) => {
                // digits only
                const digits = sanitizePhoneInput(e.target.value);
                if (digits !== e.target.value) e.target.value = digits;
              }}
            />
          </div>
          {errorText("phone")}
        </div>

        <div className={styles.field}>
          <label htmlFor={id("email")} className={styles.label}>
            Email Address
          </label>
          <div className={`${styles.input} ${fieldErrors.email ? styles.invalid : ""}`}>
            <input {...fieldProps("email")} type="email" autoComplete="email" placeholder="name@gmail.com" maxLength={EMAIL_MAX} />
          </div>
          {errorText("email")}
        </div>

        <div className={styles.field}>
          <label htmlFor={id("message")} className={styles.label}>
            Message <span className={styles.optional}>(optional)</span>
          </label>
          <div className={`${styles.input} ${styles.textarea} ${fieldErrors.message ? styles.invalid : ""}`}>
            <textarea
              {...fieldProps("message")}
              rows={3}
              placeholder="Tell us what you're looking for (e.g. 3 BHK, budget)"
              maxLength={MESSAGE_MAX}
            />
          </div>
          {errorText("message")}
        </div>

        <button type="submit" className={`ets-water ${styles.submit} ${busy ? styles.submitBusy : ""}`}>
          {busy ? <span className={styles.spinner} aria-hidden="true" /> : null}
          <span>{state === "sending" ? "Submitting…" : state === "success" ? "Redirecting…" : submitLabel}</span>
          {busy ? null : <Icon src={icons.chevron} size={18} />}
        </button>
      </fieldset>

      <p className={styles.srStatus} role="status" aria-live="polite">
        {state === "sending" ? "Submitting your details" : state === "success" ? "Submitted. Redirecting…" : ""}
      </p>

      {formError ? (
        <p className={styles.error} role="alert">
          {formError}
        </p>
      ) : null}

      <p className={styles.consent}>{CONSENT_TEXT}</p>

      <p className={styles.trust}>
        <Icon src={icons.checkGold16} size={16} />
        <span>{RERA}</span>
      </p>
    </form>
  );
}

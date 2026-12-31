'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Cookies from 'js-cookie';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  Check,
  ChevronLeft,
  Home,
  KeyRound,
  Mail,
  Phone,
  User,
  UserX,
  X,
} from 'lucide-react';
import { extractAccessToken } from '@/lib/apiAuth';
import { validateLeadFields, validateLeadPhone } from '@/lib/leadValidation';
import { MpfBrandMark } from './MpfLeadFormCards';

const BENEFITS = [
  'Post unlimited listings',
  'Reach verified buyers',
  'Manage leads in one place',
];

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function saveAuthCookies(data) {
  const token = extractAccessToken(data);
  if (!token) return;
  Cookies.set('token', token, {
    expires: 7,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    path: '/',
  });
  if (data.refreshToken) {
    Cookies.set('refreshToken', data.refreshToken, {
      expires: 7,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      path: '/',
    });
  }
  if (data.user) {
    Cookies.set('userData', JSON.stringify(data.user), {
      expires: 7,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      path: '/',
    });
  }
}

function formatTimer(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(s / 60);
  const secs = String(s % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

/**
 * Figma 2366:4990 (Step 1), 2366:4665 (Step 2), 2366:4774 (Step 3) + Account Login flows.
 * Reuses exact /api/broker/send-otp, /verify-otp, /login-otp, /login-password endpoints and auth cookies.
 */
export default function MpfPostPropertyModal({
  onClose,
  redirectPath = '/portal/dashboard',
}) {
  const [flow, setFlow] = useState('register'); // 'register' | 'login'
  const [step, setStep] = useState('persona'); // 'persona' | 'details' | 'otp' | 'login-phone' | 'login-password' | 'login-otp' | 'login-no-account'
  const [persona, setPersona] = useState('OWNER');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '']);
  const [otpStatus, setOtpStatus] = useState('idle'); // 'idle' | 'verifying' | 'success' | 'fail'
  const [fieldErrors, setFieldErrors] = useState({ name: '', email: '', phone: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [direction, setDirection] = useState(1);

  const otpRefs = useRef([]);
  const timerRef = useRef(null);

  const otp = otpDigits.join('');
  const isLogin = flow === 'login';
  const stepNumber = isLogin
    ? step === 'login-otp'
      ? 2
      : 1
    : step === 'persona'
      ? 1
      : step === 'details'
        ? 2
        : 3;
  const stepTotal = isLogin ? 2 : 3;

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startResendCooldown = useCallback(() => {
    clearTimer();
    setResendSeconds(30);
    timerRef.current = setInterval(() => {
      setResendSeconds((prev) => {
        if (prev <= 1) {
          clearTimer();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const navigateStep = (nextStep, nextDir = 1) => {
    setDirection(nextDir);
    setError('');
    setStep(nextStep);
  };

  const goToLogin = () => {
    setFlow('login');
    setOtpDigits(['', '', '', '']);
    setOtpStatus('idle');
    navigateStep('login-phone', 1);
  };

  const goToRegister = () => {
    setFlow('register');
    setOtpDigits(['', '', '', '']);
    setOtpStatus('idle');
    navigateStep('persona', -1);
  };

  const completeLoginSuccess = async (data) => {
    setOtpStatus('success');
    saveAuthCookies(data);
    await wait(900);
    onClose?.();
    window.location.href = redirectPath;
  };

  const completeLoginMissingAccount = async () => {
    setOtpStatus('fail');
    await wait(900);
    setOtpStatus('idle');
    navigateStep('login-no-account', 1);
  };

  const completeVerifyFail = async (message) => {
    setOtpStatus('fail');
    await wait(900);
    setOtpStatus('idle');
    setError(message);
  };

  const handleContinueFromPersona = () => {
    if (!persona) {
      setError('Please select whether you are posting as a Property Owner or Broker / Agent.');
      return;
    }
    navigateStep('details', 1);
  };

  const requestBrokerOtp = async (targetPhone) => {
    const res = await fetch('/api/broker/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: targetPhone }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || 'Could not send OTP. Please try again.');
    }
    return data;
  };

  const handleSendRegisterOtp = async (e) => {
    e?.preventDefault();
    const validation = validateLeadFields({ name: fullName, email, phone });
    setFieldErrors({
      name: validation.name || '',
      email: validation.email || '',
      phone: validation.phone || '',
    });
    if (!validation.isValid) {
      setError(validation.name || validation.email || validation.phone);
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      await requestBrokerOtp(phone);
      setOtpDigits(['', '', '', '']);
      setOtpStatus('idle');
      startResendCooldown();
      navigateStep('otp', 1);
      setTimeout(() => otpRefs.current[0]?.focus(), 140);
    } catch (err) {
      setError(err?.message || 'Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyRegisterOtp = async (e) => {
    e?.preventDefault();
    if (otp.length !== 4) {
      setError('Please enter the 4-digit OTP');
      return;
    }

    setIsLoading(true);
    setError('');
    setOtpStatus('verifying');
    try {
      const res = await fetch('/api/broker/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          otp,
          fullName: fullName.trim(),
          email: email.trim(),
          userType: persona,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !extractAccessToken(data)) {
        await completeVerifyFail(
          data.message || data.error || 'Verification failed. Please try again.'
        );
        return;
      }
      await completeLoginSuccess(data);
    } catch {
      await completeVerifyFail('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendLoginOtp = async (e) => {
    e?.preventDefault();
    const phoneErr = validateLeadPhone(phone);
    setFieldErrors((prev) => ({ ...prev, phone: phoneErr || '' }));
    if (phoneErr) {
      setError(phoneErr);
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      await requestBrokerOtp(phone);
      setOtpDigits(['', '', '', '']);
      setOtpStatus('idle');
      startResendCooldown();
      navigateStep('login-otp', 1);
      setTimeout(() => otpRefs.current[0]?.focus(), 140);
    } catch (err) {
      setError(err?.message || 'Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyLoginOtp = async (e) => {
    e?.preventDefault();
    if (otp.length !== 4) {
      setError('Please enter the 4-digit OTP');
      return;
    }

    setIsLoading(true);
    setError('');
    setOtpStatus('verifying');
    try {
      const res = await fetch('/api/broker/login-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.error === 'account_not_found' || res.status === 404) {
        await completeLoginMissingAccount();
        return;
      }
      if (!res.ok || !extractAccessToken(data)) {
        await completeVerifyFail(
          data.message || data.error || 'Verification failed. Please try again.'
        );
        return;
      }
      await completeLoginSuccess(data);
    } catch {
      await completeVerifyFail('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordLogin = async (e) => {
    e?.preventDefault();
    if (!userId.trim() || !password) {
      setError('Enter your User ID and password');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const res = await fetch('/api/broker/login-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userId.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !extractAccessToken(data)) {
        setError(data.message || 'Invalid User ID or password');
        return;
      }
      saveAuthCookies(data);
      onClose?.();
      window.location.href = redirectPath;
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendSeconds > 0 || isLoading) return;
    setIsLoading(true);
    setError('');
    try {
      await requestBrokerOtp(phone);
      setOtpDigits(['', '', '', '']);
      setOtpStatus('idle');
      startResendCooldown();
      otpRefs.current[0]?.focus();
    } catch (err) {
      setError(err?.message || 'Could not resend OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index, val) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    setError('');
    setOtpStatus((prev) => (prev === 'fail' ? 'idle' : prev));
    if (digit && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (!pasted) return;
    const next = ['', '', '', ''];
    pasted.split('').forEach((d, idx) => {
      next[idx] = d;
    });
    setOtpDigits(next);
    setError('');
    setOtpStatus((prev) => (prev === 'fail' ? 'idle' : prev));
    otpRefs.current[Math.min(pasted.length, 3)]?.focus();
  };

  const stepVariants = {
    enter: (dir) => ({ opacity: 0, x: dir >= 0 ? 18 : -18 }),
    center: { opacity: 1, x: 0 },
    exit: (dir) => ({ opacity: 0, x: dir >= 0 ? -18 : 18 }),
  };

  return (
    <div className="mpf-post-bento">
      <div className="mpf-post-bento__grid-overlay" aria-hidden="true" />
      <div className="mpf-post-bento__glow mpf-post-bento__glow--top" aria-hidden="true" />
      <div className="mpf-post-bento__glow mpf-post-bento__glow--bottom" aria-hidden="true" />

      {/* Top Command Header */}
      <header className="mpf-post-bento__header">
        <div className="mpf-post-bento__brand">
          <span className="mpf-post-bento__logo-box">
            <MpfBrandMark size={20} />
          </span>
          <span className="mpf-post-bento__brand-name">My Property Fact</span>
          <span className="mpf-post-bento__portal-pill">POST PROPERTY PORTAL</span>
        </div>

        <div className="mpf-post-bento__header-right">
          <div className="mpf-post-bento__stepper" aria-label={`Step ${stepNumber} of ${stepTotal}`}>
            {Array.from({ length: stepTotal }, (_, idx) => {
              const num = idx + 1;
              const isCompleted = stepNumber > num;
              const isCurrent = stepNumber === num;
              return (
                <div key={num} className="mpf-post-bento__step-group">
                  {idx > 0 ? (
                    <span
                      className={`mpf-post-bento__step-line${
                        stepNumber >= num ? ' is-filled' : ''
                      }`}
                    />
                  ) : null}
                  <span
                    className={`mpf-post-bento__step-node${
                      isCompleted ? ' is-done' : isCurrent ? ' is-active' : ''
                    }`}
                  >
                    {isCompleted ? <Check size={12} strokeWidth={3} /> : num}
                  </span>
                </div>
              );
            })}
          </div>

          <span className="mpf-post-bento__step-badge">
            STEP {stepNumber} OF {stepTotal}
          </span>

          <button
            type="button"
            className="mpf-post-bento__close"
            onClick={onClose}
            aria-label="Close Post Property Portal"
          >
            <X size={16} />
          </button>
        </div>
      </header>

      {/* Main 12-Col Bento Workspace */}
      <div className="mpf-post-bento__workspace">
        <div className="mpf-post-bento__stage">
          <AnimatePresence mode="wait" custom={direction}>
            {step === 'persona' && (
              <motion.div
                key="persona"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="mpf-post-bento__stage-inner"
              >
                <div className="mpf-post-bento__stage-body">
                  <div className="mpf-post-bento__title-group">
                    <div className="mpf-post-bento__title-row">
                      <h3 className="mpf-post-bento__title">Post a Property</h3>
                      <span className="mpf-post-bento__free-pill">FREE</span>
                    </div>
                    <p className="mpf-post-bento__subtitle">
                      Tell us who you are before we continue
                    </p>
                  </div>

                  <div className="mpf-post-bento__roles-section">
                    <p className="mpf-post-bento__field-label">I am posting as a</p>
                    <div className="mpf-post-bento__roles-grid" role="radiogroup" aria-label="Account role">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={persona === 'OWNER'}
                        className={`mpf-post-role-card${persona === 'OWNER' ? ' is-selected' : ''}`}
                        onClick={() => {
                          setPersona('OWNER');
                          setError('');
                        }}
                      >
                        <div className="mpf-post-role-card__top">
                          <span className="mpf-post-role-card__icon">
                            <Home size={20} />
                          </span>
                          <span className="mpf-post-role-card__radio" aria-hidden="true">
                            <span className="mpf-post-role-card__radio-dot" />
                          </span>
                        </div>
                        <div className="mpf-post-role-card__copy">
                          <strong>Property Owner</strong>
                          <span>I own this property and want to list it myself</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        role="radio"
                        aria-checked={persona === 'BROKER'}
                        className={`mpf-post-role-card${persona === 'BROKER' ? ' is-selected' : ''}`}
                        onClick={() => {
                          setPersona('BROKER');
                          setError('');
                        }}
                      >
                        <div className="mpf-post-role-card__top">
                          <span className="mpf-post-role-card__icon">
                            <Briefcase size={20} />
                          </span>
                          <span className="mpf-post-role-card__radio" aria-hidden="true">
                            <span className="mpf-post-role-card__radio-dot" />
                          </span>
                        </div>
                        <div className="mpf-post-role-card__copy">
                          <strong>Broker / Agent</strong>
                          <span>I list properties on behalf of owners or builders</span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {error ? <p className="mpf-post-bento__error">{error}</p> : null}
                </div>

                <div className="mpf-post-bento__action-bar">
                  <p className="mpf-post-bento__switch-copy">
                    Already have an account?{' '}
                    <button
                      type="button"
                      className="mpf-post-bento__inline-link"
                      onClick={goToLogin}
                    >
                      Login
                    </button>
                  </p>
                  <button
                    type="button"
                    className="mpf-post-bento__primary-btn"
                    onClick={handleContinueFromPersona}
                  >
                    <span>Continue</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 'details' && (
              <motion.form
                key="details"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="mpf-post-bento__stage-inner"
                onSubmit={handleSendRegisterOtp}
                noValidate
              >
                <div className="mpf-post-bento__stage-body">
                  <div className="mpf-post-bento__title-group">
                    <h3 className="mpf-post-bento__title">Create an account</h3>
                    <p className="mpf-post-bento__subtitle">
                      Enter your details — we’ll send an OTP to your mobile
                    </p>
                  </div>

                  <div className="mpf-post-bento__form-fields">
                    <div className="mpf-post-bento__field-group">
                      <label htmlFor="mpf-post-fullname" className="mpf-post-bento__field-label">
                        Full name
                      </label>
                      <div
                        className={`mpf-enq-field mpf-post-bento__input-wrap${
                          fieldErrors.name ? ' is-invalid' : ''
                        }`}
                      >
                        <span className="mpf-enq-field__icon" aria-hidden="true">
                          <User size={16} />
                        </span>
                        <input
                          id="mpf-post-fullname"
                          type="text"
                          className="mpf-enq-field__input"
                          placeholder="Your full name"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            setFieldErrors((p) => ({ ...p, name: '' }));
                            setError('');
                          }}
                          required
                        />
                      </div>
                      {fieldErrors.name ? (
                        <p className="mpf-form-error-text">{fieldErrors.name}</p>
                      ) : null}
                    </div>

                    <div className="mpf-post-bento__two-col">
                      <div className="mpf-post-bento__field-group">
                        <label htmlFor="mpf-post-email" className="mpf-post-bento__field-label">
                          Email address
                        </label>
                        <div
                          className={`mpf-enq-field mpf-post-bento__input-wrap${
                            fieldErrors.email ? ' is-invalid' : ''
                          }`}
                        >
                          <span className="mpf-enq-field__icon" aria-hidden="true">
                            <Mail size={16} />
                          </span>
                          <input
                            id="mpf-post-email"
                            type="email"
                            className="mpf-enq-field__input"
                            placeholder="you@company.com"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              setFieldErrors((p) => ({ ...p, email: '' }));
                              setError('');
                            }}
                            required
                          />
                        </div>
                        {fieldErrors.email ? (
                          <p className="mpf-form-error-text">{fieldErrors.email}</p>
                        ) : null}
                      </div>

                      <div className="mpf-post-bento__field-group">
                        <label htmlFor="mpf-post-phone" className="mpf-post-bento__field-label">
                          Mobile number
                        </label>
                        <div
                          className={`mpf-enq-field mpf-post-bento__input-wrap${
                            fieldErrors.phone ? ' is-invalid' : ''
                          }`}
                        >
                          <span className="mpf-enq-field__icon" aria-hidden="true">
                            <Phone size={16} />
                          </span>
                          <input
                            id="mpf-post-phone"
                            type="tel"
                            className="mpf-enq-field__input"
                            placeholder="10-digit mobile number"
                            value={phone}
                            onChange={(e) => {
                              setPhone(e.target.value);
                              setFieldErrors((p) => ({ ...p, phone: '' }));
                              setError('');
                            }}
                            required
                          />
                        </div>
                        {fieldErrors.phone ? (
                          <p className="mpf-form-error-text">{fieldErrors.phone}</p>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {error ? <p className="mpf-post-bento__error">{error}</p> : null}
                </div>

                <div className="mpf-post-bento__action-bar">
                  <button
                    type="button"
                    className="mpf-post-bento__back-btn"
                    onClick={() => navigateStep('persona', -1)}
                    disabled={isLoading}
                  >
                    <ChevronLeft size={15} aria-hidden="true" />
                    <span>Change role</span>
                  </button>

                  <button
                    type="submit"
                    className="mpf-post-bento__primary-btn"
                    disabled={isLoading}
                  >
                    <span>{isLoading ? 'Sending OTP...' : 'Send OTP'}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </motion.form>
            )}

            {step === 'otp' && (
              <motion.form
                key="otp"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="mpf-post-bento__stage-inner"
                onSubmit={handleVerifyRegisterOtp}
                noValidate
              >
                <div className="mpf-post-bento__stage-body">
                  <div className="mpf-post-bento__title-group">
                    <h3 className="mpf-post-bento__title">Verify your mobile</h3>
                    <p className="mpf-post-bento__subtitle">
                      Enter the 4-digit OTP sent to{' '}
                      <strong className="mpf-post-bento__phone-em">{phone}</strong>
                    </p>
                  </div>

                  <div className="mpf-post-bento__otp-section">
                    <p className="mpf-post-bento__field-label">Enter 4-digit OTP</p>
                    <div
                      className={`mpf-post-bento__otp-grid is-${otpStatus}`}
                      onPaste={handleOtpPaste}
                    >
                      {otpDigits.map((digit, i) => (
                        <input
                          key={i}
                          ref={(el) => {
                            otpRefs.current[i] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={1}
                          value={digit}
                          placeholder="•"
                          disabled={isLoading || otpStatus === 'verifying' || otpStatus === 'success'}
                          onChange={(e) => handleOtpChange(i, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(i, e)}
                          className={`mpf-post-bento__otp-box${digit ? ' is-filled' : ''}`}
                          aria-label={`OTP digit ${i + 1}`}
                        />
                      ))}
                    </div>

                    <div className="mpf-post-bento__resend-bar">
                      <span>Didn’t receive the code?</span>
                      <button
                        type="button"
                        className="mpf-post-bento__resend-btn"
                        disabled={resendSeconds > 0 || isLoading}
                        onClick={handleResendOtp}
                      >
                        {resendSeconds > 0
                          ? `Resend OTP (${formatTimer(resendSeconds)})`
                          : 'Resend OTP'}
                      </button>
                    </div>

                    {otpStatus === 'success' ? (
                      <p className="mpf-post-bento__success">
                        Verified! Redirecting to your portal...
                      </p>
                    ) : null}
                    {error ? <p className="mpf-post-bento__error">{error}</p> : null}
                  </div>
                </div>

                <div className="mpf-post-bento__action-bar">
                  <button
                    type="button"
                    className="mpf-post-bento__back-btn"
                    onClick={() => navigateStep('details', -1)}
                    disabled={isLoading || otpStatus === 'success'}
                  >
                    <ChevronLeft size={15} aria-hidden="true" />
                    <span>Edit details</span>
                  </button>

                  <button
                    type="submit"
                    className="mpf-post-bento__primary-btn"
                    disabled={isLoading || otpStatus === 'verifying' || otpStatus === 'success'}
                  >
                    <span>
                      {otpStatus === 'verifying' || isLoading
                        ? 'Verifying...'
                        : 'Verify & Continue'}
                    </span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </motion.form>
            )}

            {step === 'login-phone' && (
              <motion.form
                key="login-phone"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="mpf-post-bento__stage-inner"
                onSubmit={handleSendLoginOtp}
                noValidate
              >
                <div className="mpf-post-bento__stage-body">
                  <div className="mpf-post-bento__title-group">
                    <h3 className="mpf-post-bento__title">Welcome back</h3>
                    <p className="mpf-post-bento__subtitle">
                      Enter the mobile number linked with your account
                    </p>
                  </div>

                  <div className="mpf-post-bento__form-fields">
                    <div className="mpf-post-bento__field-group">
                      <label htmlFor="mpf-login-phone" className="mpf-post-bento__field-label">
                        Mobile number
                      </label>
                      <div
                        className={`mpf-enq-field mpf-post-bento__input-wrap${
                          fieldErrors.phone ? ' is-invalid' : ''
                        }`}
                      >
                        <span className="mpf-enq-field__icon" aria-hidden="true">
                          <Phone size={16} />
                        </span>
                        <input
                          id="mpf-login-phone"
                          type="tel"
                          className="mpf-enq-field__input"
                          placeholder="10-digit mobile number"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            setFieldErrors((p) => ({ ...p, phone: '' }));
                            setError('');
                          }}
                          required
                        />
                      </div>
                    </div>

                    <div className="mpf-post-bento__resend-bar">
                      <span>Prefer User ID &amp; password?</span>
                      <button
                        type="button"
                        className="mpf-post-bento__resend-btn"
                        onClick={() => navigateStep('login-password', 1)}
                      >
                        Login with password
                      </button>
                    </div>
                  </div>

                  {error ? <p className="mpf-post-bento__error">{error}</p> : null}
                </div>

                <div className="mpf-post-bento__action-bar">
                  <button
                    type="button"
                    className="mpf-post-bento__back-btn"
                    onClick={goToRegister}
                    disabled={isLoading}
                  >
                    <ChevronLeft size={15} aria-hidden="true" />
                    <span>Create account</span>
                  </button>

                  <button
                    type="submit"
                    className="mpf-post-bento__primary-btn"
                    disabled={isLoading}
                  >
                    <span>{isLoading ? 'Sending OTP...' : 'Send OTP'}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </motion.form>
            )}

            {step === 'login-otp' && (
              <motion.form
                key="login-otp"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="mpf-post-bento__stage-inner"
                onSubmit={handleVerifyLoginOtp}
                noValidate
              >
                <div className="mpf-post-bento__stage-body">
                  <div className="mpf-post-bento__title-group">
                    <h3 className="mpf-post-bento__title">Verify your mobile</h3>
                    <p className="mpf-post-bento__subtitle">
                      Enter the 4-digit OTP sent to{' '}
                      <strong className="mpf-post-bento__phone-em">{phone}</strong>
                    </p>
                  </div>

                  <div className="mpf-post-bento__otp-section">
                    <p className="mpf-post-bento__field-label">Enter 4-digit OTP</p>
                    <div
                      className={`mpf-post-bento__otp-grid is-${otpStatus}`}
                      onPaste={handleOtpPaste}
                    >
                      {otpDigits.map((digit, i) => (
                        <input
                          key={i}
                          ref={(el) => {
                            otpRefs.current[i] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={1}
                          value={digit}
                          placeholder="•"
                          disabled={isLoading || otpStatus === 'verifying' || otpStatus === 'success'}
                          onChange={(e) => handleOtpChange(i, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(i, e)}
                          className={`mpf-post-bento__otp-box${digit ? ' is-filled' : ''}`}
                          aria-label={`Login OTP digit ${i + 1}`}
                        />
                      ))}
                    </div>

                    <div className="mpf-post-bento__resend-bar">
                      <span>Didn’t receive the code?</span>
                      <button
                        type="button"
                        className="mpf-post-bento__resend-btn"
                        disabled={resendSeconds > 0 || isLoading}
                        onClick={handleResendOtp}
                      >
                        {resendSeconds > 0
                          ? `Resend OTP (${formatTimer(resendSeconds)})`
                          : 'Resend OTP'}
                      </button>
                    </div>

                    {otpStatus === 'success' ? (
                      <p className="mpf-post-bento__success">
                        Verified! Redirecting to your dashboard...
                      </p>
                    ) : null}
                    {error ? <p className="mpf-post-bento__error">{error}</p> : null}
                  </div>
                </div>

                <div className="mpf-post-bento__action-bar">
                  <button
                    type="button"
                    className="mpf-post-bento__back-btn"
                    onClick={() => navigateStep('login-phone', -1)}
                    disabled={isLoading || otpStatus === 'success'}
                  >
                    <ChevronLeft size={15} aria-hidden="true" />
                    <span>Change number</span>
                  </button>

                  <button
                    type="submit"
                    className="mpf-post-bento__primary-btn"
                    disabled={isLoading || otpStatus === 'verifying' || otpStatus === 'success'}
                  >
                    <span>{isLoading ? 'Signing in...' : 'Verify & Login'}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </motion.form>
            )}

            {step === 'login-password' && (
              <motion.form
                key="login-password"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="mpf-post-bento__stage-inner"
                onSubmit={handlePasswordLogin}
                noValidate
              >
                <div className="mpf-post-bento__stage-body">
                  <div className="mpf-post-bento__title-group">
                    <h3 className="mpf-post-bento__title">Password Sign In</h3>
                    <p className="mpf-post-bento__subtitle">
                      Sign in with your User ID and password
                    </p>
                  </div>

                  <div className="mpf-post-bento__form-fields">
                    <div className="mpf-post-bento__two-col">
                      <div className="mpf-post-bento__field-group">
                        <label htmlFor="mpf-login-uid" className="mpf-post-bento__field-label">
                          User ID or Email
                        </label>
                        <div className="mpf-enq-field mpf-post-bento__input-wrap">
                          <span className="mpf-enq-field__icon" aria-hidden="true">
                            <User size={16} />
                          </span>
                          <input
                            id="mpf-login-uid"
                            type="text"
                            className="mpf-enq-field__input"
                            placeholder="User ID or email"
                            value={userId}
                            onChange={(e) => {
                              setUserId(e.target.value);
                              setError('');
                            }}
                            required
                          />
                        </div>
                      </div>

                      <div className="mpf-post-bento__field-group">
                        <label htmlFor="mpf-login-pass" className="mpf-post-bento__field-label">
                          Password
                        </label>
                        <div className="mpf-enq-field mpf-post-bento__input-wrap">
                          <span className="mpf-enq-field__icon" aria-hidden="true">
                            <KeyRound size={16} />
                          </span>
                          <input
                            id="mpf-login-pass"
                            type="password"
                            className="mpf-enq-field__input"
                            placeholder="Enter password"
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              setError('');
                            }}
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {error ? <p className="mpf-post-bento__error">{error}</p> : null}
                </div>

                <div className="mpf-post-bento__action-bar">
                  <button
                    type="button"
                    className="mpf-post-bento__back-btn"
                    onClick={() => navigateStep('login-phone', -1)}
                    disabled={isLoading}
                  >
                    <ChevronLeft size={15} aria-hidden="true" />
                    <span>Use OTP instead</span>
                  </button>

                  <button
                    type="submit"
                    className="mpf-post-bento__primary-btn"
                    disabled={isLoading}
                  >
                    <span>{isLoading ? 'Signing in...' : 'Sign In'}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </motion.form>
            )}

            {step === 'login-no-account' && (
              <motion.div
                key="login-no-account"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="mpf-post-bento__stage-inner"
              >
                <div className="mpf-post-bento__stage-body mpf-post-bento__no-account">
                  <span className="mpf-post-bento__no-account-icon" aria-hidden="true">
                    <UserX size={26} />
                  </span>
                  <h3 className="mpf-post-bento__title">Account not found</h3>
                  <p className="mpf-post-bento__subtitle">
                    We couldn’t find an account for <strong>{phone}</strong>. Would you like to
                    create one now?
                  </p>
                </div>

                <div className="mpf-post-bento__action-bar">
                  <button
                    type="button"
                    className="mpf-post-bento__back-btn"
                    onClick={() => navigateStep('login-phone', -1)}
                  >
                    <ChevronLeft size={15} aria-hidden="true" />
                    <span>Try another number</span>
                  </button>
                  <button
                    type="button"
                    className="mpf-post-bento__primary-btn"
                    onClick={goToRegister}
                  >
                    <span>Register now</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right 4-Col Modular Bento Stack */}
        <aside className="mpf-post-bento__aside">
          <div className="mpf-post-bento__hero-card">
            {step === 'persona' ? (
              <>
                <h4 className="mpf-post-bento__hero-title">
                  List properties. Reach{' '}
                  <span className="mpf-post-bento__hero-accent">verified</span> buyers.
                </h4>
                <p className="mpf-post-bento__hero-copy">
                  Choose how you will post properties on My Property Fact.
                </p>
              </>
            ) : (
              <>
                <h4 className="mpf-post-bento__hero-title">
                  List your property{' '}
                  <span className="mpf-post-bento__hero-accent">directly</span>
                </h4>
                <p className="mpf-post-bento__hero-copy">
                  One account for login and registration — verified by mobile OTP.
                </p>
              </>
            )}
          </div>

          <div className="mpf-post-bento__benefits">
            {BENEFITS.map((item) => (
              <div key={item} className="mpf-post-bento__benefit-tile">
                <span className="mpf-post-bento__benefit-check" aria-hidden="true">
                  <Check size={14} strokeWidth={2.75} />
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

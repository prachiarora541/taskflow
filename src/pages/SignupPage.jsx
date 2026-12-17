import { useDispatch, useSelector } from "react-redux";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { AuthLayout } from "../components/AuthLayout";
import { PasswordField } from "../components/PasswordField";
import { profileRegistered } from "../features/profile/profileSlice";
import {
  normalizeEmail,
  passwordRequirements,
  validatePassword,
  validatePhoneNumber,
  validateUsername,
} from "../utils/formValidation";

export function SignupPage() {
  const dispatch = useDispatch();
  const existingAccount = useSelector((state) => state.profile);
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    clearErrors,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      username: "",
      email: "",
      phone: "",
      password: "",
      confirm: "",
    },
  });
  const navigate = useNavigate();
  const watchedPassword = useWatch({ control, name: "password" }) || "";
  const watchedConfirm = useWatch({ control, name: "confirm" });
  const passwordsMatch =
    watchedPassword.length > 0 && watchedPassword === watchedConfirm;

  const signup = ({ name, username, email, phone, password }) => {
    clearErrors("root.account");
    if (existingAccount) {
      setError("root.account", {
        type: "manual",
        message:
          "An account is already saved in this browser. Log in or reset its password instead.",
      });
      return;
    }

    const account = {
      name: name.trim(),
      username: username.trim(),
      email: normalizeEmail(email),
      phone: phone.trim(),
      password,
    };

    dispatch(profileRegistered(account));
    navigate("/login?created=true");
  };

  return (
    <AuthLayout
      eyebrow="Start fresh"
      title="Create your TaskFlow account."
      footer={
        <p className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      }
    >
      <p className="subtitle">A few details, then your workspace is ready.</p>
      <p className="form-note">
        Your account is saved in this browser for this frontend demo.
      </p>
      {passwordsMatch && <div className="form-success">Passwords match.</div>}
      {errors.root?.account && (
        <div className="form-error" role="alert">
          {errors.root.account.message}
        </div>
      )}
      <form
        className="auth-form"
        noValidate
        onSubmit={handleSubmit(signup)}
      >
        <label>
          <span className="field-label">
            Full name <b className="required-mark">*</b>
          </span>
          <input
            id="signup-name"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "signup-name-error" : undefined}
            {...register("name", {
              required: "Name is required.",
              validate: (value) => Boolean(value.trim()) || "Name is required.",
            })}
          />
          {errors.name && (
            <span id="signup-name-error" className="form-error" role="alert">
              {errors.name.message}
            </span>
          )}
        </label>
        <label>
          <span className="field-label">
            Username <b className="required-mark">*</b>
          </span>
          <input
            id="signup-username"
            autoComplete="username"
            aria-invalid={Boolean(errors.username)}
            aria-describedby={
              errors.username ? "signup-username-error" : "signup-username-hint"
            }
            {...register("username", {
              required: "Username is required.",
              validate: (value) => {
                const formatError = validateUsername(value);
                if (formatError !== true) return formatError;
                if (
                  existingAccount?.username?.toLowerCase() ===
                  value.trim().toLowerCase()
                ) {
                  return "This username is already registered.";
                }
                return true;
              },
            })}
          />
          {errors.username ? (
            <span
              id="signup-username-error"
              className="form-error"
              role="alert"
            >
              {errors.username.message}
            </span>
          ) : (
            <span id="signup-username-hint" className="form-hint">
              3–20 letters, numbers, or underscores.
            </span>
          )}
        </label>
        <label>
          <span className="field-label">
            Email <b className="required-mark">*</b>
          </span>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "signup-email-error" : undefined}
            {...register("email", {
              required: "Email is required.",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Please enter a valid email address.",
              },
              validate: (value) =>
                existingAccount?.email?.toLowerCase() !==
                  normalizeEmail(value) ||
                "An account with this email is already registered.",
            })}
          />
          {errors.email && (
            <span id="signup-email-error" className="form-error" role="alert">
              {errors.email.message}
            </span>
          )}
        </label>
        <label>
          <span className="field-label">Phone number (optional)</span>
          <input
            id="signup-phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={
              errors.phone ? "signup-phone-error" : "signup-phone-hint"
            }
            {...register("phone", { validate: validatePhoneNumber })}
          />
          {errors.phone ? (
            <span id="signup-phone-error" className="form-error" role="alert">
              {errors.phone.message}
            </span>
          ) : (
            <span id="signup-phone-hint" className="form-hint">
              Enter 7–15 digits; country code is optional.
            </span>
          )}
        </label>
        <div className="form-grid">
          <label>
            <span className="field-label">
              Password <b className="required-mark">*</b>
            </span>
            <PasswordField
              id="signup-password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password
                  ? "signup-password-error"
                  : "signup-password-hint"
              }
              {...register("password", {
                required: "Password is required.",
                validate: validatePassword,
                deps: ["confirm"],
              })}
            />
            {errors.password && (
              <span
                id="signup-password-error"
                className="form-error"
                role="alert"
              >
                {errors.password.message}
              </span>
            )}
            <ul id="signup-password-hint" className="password-requirements">
              {passwordRequirements.map(({ label, test }) => (
                <li
                  key={label}
                  className={test(watchedPassword) ? "met" : ""}
                >
                  {label}
                </li>
              ))}
            </ul>
          </label>
          <label>
            <span className="field-label">
              Confirm password <b className="required-mark">*</b>
            </span>
            <PasswordField
              id="signup-confirm"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.confirm)}
              aria-describedby={
                errors.confirm ? "signup-confirm-error" : undefined
              }
              {...register("confirm", {
                required: "Please confirm your password.",
                validate: (value) =>
                  value === getValues("password") || "Passwords do not match.",
              })}
            />
            {errors.confirm && (
              <span
                id="signup-confirm-error"
                className="form-error"
                role="alert"
              >
                {errors.confirm.message}
              </span>
            )}
          </label>
        </div>
        <button type="submit" className="primary-button full">
          Create account <ArrowLeft size={16} className="flip" />
        </button>
      </form>
    </AuthLayout>
  );
}

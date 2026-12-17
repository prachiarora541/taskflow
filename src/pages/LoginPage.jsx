import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { AuthLayout } from "../components/AuthLayout";
import { PasswordField } from "../components/PasswordField";
import { profileUpdated } from "../features/profile/profileSlice";
import {
  normalizeEmail,
  passwordRequirements,
  validatePassword,
} from "../utils/formValidation";
import { startSession } from "../utils/session";

export function LoginPage() {
  const [message, setMessage] = useState("");
  const account = useSelector((state) => state.profile);
  const dispatch = useDispatch();
  const [resettingPassword, setResettingPassword] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: account?.email || "",
      password: "",
    },
  });
  const navigate = useNavigate();

  const login = ({ email, password }) => {
    clearErrors("root.authentication");

    if (
      account &&
      normalizeEmail(account.email) === normalizeEmail(email) &&
      account.password === password
    ) {
      startSession(account);
      navigate("/dashboard");
      return;
    }

    setError("root.authentication", {
      type: "manual",
      message:
        "Invalid email or password. Create an account first if you are new here.",
    });
  };

  const resetPassword = (password) => {
    dispatch(profileUpdated({ password }));
    setResettingPassword(false);
    setMessage("Password updated for this browser demo account. You can log in.");
  };

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title={resettingPassword ? "Reset your password." : "Log in to keep moving."}
      footer={
        <p className="auth-footer">
          {resettingPassword ? (
            <button
              type="button"
              className="text-button"
              onClick={() => setResettingPassword(false)}
            >
              Back to login
            </button>
          ) : (
            <>
              Don't have an account? <Link to="/signup">Sign up</Link>
            </>
          )}
        </p>
      }
    >
      <p className="subtitle">
        {resettingPassword
          ? "This frontend demo updates the password stored in this browser; no email is sent."
          : "Log in to continue managing your tasks."}
      </p>
      {message && <div className="form-success">{message}</div>}
      {resettingPassword ? (
        <PasswordResetForm
          account={account}
          onCancel={() => setResettingPassword(false)}
          onReset={resetPassword}
        />
      ) : (
        <>
          {errors.root?.authentication && (
            <div className="form-error" role="alert">
              {errors.root.authentication.message}
            </div>
          )}
          <form
            className="auth-form"
            noValidate
            onSubmit={handleSubmit(login)}
          >
            <label>
              <span className="field-label">
                Email <b className="required-mark">*</b>
              </span>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "login-email-error" : undefined
                }
                {...register("email", {
                  required: "Email is required.",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid email address.",
                  },
                })}
              />
              {errors.email && (
                <span
                  id="login-email-error"
                  className="form-error"
                  role="alert"
                >
                  {errors.email.message}
                </span>
              )}
            </label>
            <label>
              <span className="field-label">
                Password <b className="required-mark">*</b>
              </span>
              <PasswordField
                id="login-password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "login-password-error" : undefined
                }
                {...register("password", {
                  required: "Password is required.",
                  minLength: {
                    value: 8,
                    message: "Password must be at least 8 characters.",
                  },
                })}
              />
              {errors.password && (
                <span
                  id="login-password-error"
                  className="form-error"
                  role="alert"
                >
                  {errors.password.message}
                </span>
              )}
            </label>
            <button
              type="button"
              className="forgot"
              onClick={() => {
                clearErrors();
                setMessage("");
                setResettingPassword(true);
              }}
            >
              Forgot password?
            </button>
            <button type="submit" className="primary-button full">
              Login <ArrowLeft size={16} className="flip" />
            </button>
            <Link className="secondary-button full auth-secondary" to="/signup">
              Create an account
            </Link>
          </form>
        </>
      )}
    </AuthLayout>
  );
}

function PasswordResetForm({ account, onCancel, onReset }) {
  const {
    register,
    handleSubmit,
    getValues,
    control,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: account?.email || "",
      password: "",
      confirm: "",
    },
  });
  const password = useWatch({ control, name: "password" }) || "";

  const submitReset = ({ email, password: newPassword }) => {
    if (!account || normalizeEmail(account.email) !== normalizeEmail(email)) {
      setError("root.account", {
        type: "manual",
        message: "No local account matches that email address.",
      });
      return;
    }
    onReset(newPassword);
  };

  return (
    <form
      className="auth-form"
      noValidate
      onSubmit={handleSubmit(submitReset)}
    >
      {errors.root?.account && (
        <div className="form-error" role="alert">
          {errors.root.account.message}
        </div>
      )}
      <label>
        <span className="field-label">
          Account email <b className="required-mark">*</b>
        </span>
        <input
          id="reset-email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "reset-email-error" : undefined}
          {...register("email", {
            required: "Email is required.",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Enter a valid email address.",
            },
          })}
        />
        {errors.email && (
          <span id="reset-email-error" className="form-error" role="alert">
            {errors.email.message}
          </span>
        )}
      </label>
      <label>
        <span className="field-label">
          New password <b className="required-mark">*</b>
        </span>
        <PasswordField
          id="reset-password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={
            errors.password ? "reset-password-error" : "reset-password-hint"
          }
          {...register("password", {
            required: "Password is required.",
            validate: validatePassword,
            deps: ["confirm"],
          })}
        />
        {errors.password && (
          <span id="reset-password-error" className="form-error" role="alert">
            {errors.password.message}
          </span>
        )}
        <ul id="reset-password-hint" className="password-requirements">
          {passwordRequirements.map(({ label, test }) => (
            <li key={label} className={test(password) ? "met" : ""}>
              {label}
            </li>
          ))}
        </ul>
      </label>
      <label>
        <span className="field-label">
          Confirm new password <b className="required-mark">*</b>
        </span>
        <PasswordField
          id="reset-confirm"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.confirm)}
          aria-describedby={errors.confirm ? "reset-confirm-error" : undefined}
          {...register("confirm", {
            required: "Please confirm your password.",
            validate: (value) =>
              value === getValues("password") || "Passwords do not match.",
          })}
        />
        {errors.confirm && (
          <span id="reset-confirm-error" className="form-error" role="alert">
            {errors.confirm.message}
          </span>
        )}
      </label>
      <button type="submit" className="primary-button full">
        Update password
      </button>
      <button type="button" className="secondary-button full" onClick={onCancel}>
        Cancel
      </button>
    </form>
  );
}

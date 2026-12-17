import { Link } from "react-router-dom";
import { ArrowUpRight, Check, Sparkles } from "lucide-react";

export function AuthLayout({ children, eyebrow, title, footer }) {
  return (
    <div className="auth-page">
      <div className="auth-aside">
        <Link className="brand" to="/">
          task<span>flow</span>
        </Link>
        <div className="auth-quote">
          <span className="auth-kicker">
            <Sparkles size={15} />
            A little more focus, a lot less overwhelm
          </span>
          <h1>Make room for the work that matters.</h1>
          <p>Plan with intention. Move with momentum.</p>
          <div className="auth-preview">
            <div className="auth-preview-heading">
              <span>YOUR DAY, IN FOCUS</span>
              <ArrowUpRight size={16} />
            </div>
            <div className="auth-preview-progress">
              <span />
            </div>
            <div className="auth-preview-footer">
              <span>
                <Check size={14} /> One clear next step
              </span>
              <strong>Good things take focus.</strong>
            </div>
          </div>
        </div>
      </div>
      <div className="auth-content">
        <div className="auth-box">
          <p className="overline">{eyebrow}</p>
          <h1>{title}</h1>
          {children}
          {footer}
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function PasswordField({ ...inputProps }) {
  const [visible, setVisible] = useState(false);

  return (
    <span className="password-field">
      <input type={visible ? "text" : "password"} required {...inputProps} />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </span>
  );
}

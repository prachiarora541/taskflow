import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Home as HomeIcon } from "lucide-react";

export function Page({ kicker, title, children }) {
  const navigate = useNavigate();
  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <p className="overline">{kicker}</p>
          <h1>{title}</h1>
        </div>
        <div className="page-nav">
          <button className="secondary-button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} /> Back
          </button>
          <Link className="secondary-button" to="/">
            <HomeIcon size={16} /> Home
          </Link>
        </div>
      </div>
      {children}
    </div>
  );
}

export function Fact({ label, value, tone = "" }) {
  return (
    <div className={tone}>
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}

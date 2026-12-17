import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

export function NotFound() {
  const profile = useSelector((state) => state.profile);

  return (
    <div className="not-found">
      <p className="overline">Lost in the workflow</p>
      <h1>404</h1>
      <p>This task seems to have disappeared.</p>
      <Link className="primary-button" to={profile ? "/dashboard" : "/"}>
        Back to safety
      </Link>
    </div>
  );
}

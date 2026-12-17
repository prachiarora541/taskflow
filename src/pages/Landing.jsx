import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  CircleCheck,
  Clock3,
  ListTodo,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { hasActiveSession } from "../utils/session";

const features = [
  {
    number: "01",
    title: "Capture your tasks",
    copy: "Turn a busy mind into a clear next step.",
    icon: ListTodo,
  },
  {
    number: "02",
    title: "Build momentum",
    copy: "Move work forward, one small win at a time.",
    icon: Clock3,
  },
  {
    number: "03",
    title: "See your progress",
    copy: "Make the work you finish visible.",
    icon: TrendingUp,
  },
];

export function Landing() {
  const navigate = useNavigate();
  const loggedIn = hasActiveSession();

  return (
    <div className="landing">
      <header className="landing-nav">
        <Link className="brand" to="/">
          task<span>flow</span>
        </Link>
        <div className="landing-nav-actions">
          <span className="landing-nav-note">Make space for what matters</span>
          <button
            className="landing-signin"
            onClick={() => navigate(loggedIn ? "/dashboard" : "/login")}
          >
            {loggedIn ? "Open workspace" : "Sign in"}
            <ArrowLeft size={15} className="flip" />
          </button>
        </div>
      </header>
      <main className="landing-content">
        <div className="hero-copy">
          <p className="hero-eyebrow">
            <Sparkles size={14} />A calmer way to move forward
          </p>
          <h1>
            Plan your day.
            <br />
            <em>Find your flow.</em>
          </h1>
          <p>
            Bring your to-dos into focus, move them forward, and enjoy seeing
            your progress add up.
          </p>
          <div className="hero-benefits">
            <span>
              <Check size={14} /> A clear view of your day
            </span>
            <span>
              <Check size={14} /> Progress that feels good
            </span>
          </div>
          <div className="hero-actions">
            <button
              className="primary-button"
              onClick={() => navigate(loggedIn ? "/dashboard" : "/signup")}
            >
              Get started free <ArrowLeft size={17} className="flip" />
            </button>
            <button
              className="landing-demo-button"
              onClick={() => navigate(loggedIn ? "/dashboard" : "/login")}
            >
              Explore the demo <span aria-hidden="true">↗</span>
            </button>
          </div>
          <div className="hero-note">
            <span className="hero-note-avatars" aria-hidden="true">
              <i>Y</i>
              <i>+</i>
            </span>
            <span>Small steps. A steadier kind of productivity.</span>
          </div>
        </div>
        <div className="hero-visual">
          <div className="preview-orbit preview-orbit-one" />
          <div className="preview-orbit preview-orbit-two" />
          <div className="hero-preview">
            <div className="preview-window-bar">
              <div className="preview-window-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <span>taskflow.app</span>
              <span className="preview-window-menu">•••</span>
            </div>
            <div className="preview-workspace">
              <div className="preview-top">
                <div>
                  <span className="preview-greeting">YOUR WORKSPACE</span>
                  <h2>Today at a glance</h2>
                </div>
                <span className="preview-date">MON, AUG 24</span>
              </div>
              <div className="preview-summary">
                <div className="preview-progress-copy">
                  <span>Daily progress</span>
                  <strong>4 of 6 tasks complete</strong>
                </div>
                <strong className="preview-percent">68%</strong>
              </div>
              <div
                className="preview-progress"
                role="progressbar"
                aria-label="Daily progress"
                aria-valuenow="68"
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <span style={{ width: "68%" }} />
              </div>
              <div className="preview-columns">
                <div className="preview-column">
                  <div className="preview-column-heading">
                    <span className="preview-status-dot todo-dot" />
                    <b>TO DO</b>
                    <span>2</span>
                  </div>
                  <i>
                    <span className="preview-task-check" />
                    Finish neural notes
                  </i>
                  <i>
                    <span className="preview-task-check" />
                    Read chapter four
                  </i>
                </div>
                <div className="preview-column">
                  <div className="preview-column-heading">
                    <span className="preview-status-dot progress-dot" />
                    <b>IN PROGRESS</b>
                    <span>1</span>
                  </div>
                  <i>
                    <span className="preview-task-check" />
                    Build interactions
                  </i>
                  <div className="preview-focus">
                    <Clock3 size={12} />
                    Focus session
                  </div>
                </div>
                <div className="preview-column">
                  <div className="preview-column-heading">
                    <span className="preview-status-dot complete-dot" />
                    <b>DONE</b>
                    <span>3</span>
                  </div>
                  <i className="done-line">
                    <CircleCheck size={13} />
                    Morning run
                  </i>
                  <i className="done-line">
                    <CircleCheck size={13} />
                    Buy groceries
                  </i>
                </div>
              </div>
              <div className="preview-footer">
                <span>
                  <Sparkles size={13} /> Keep your momentum going
                </span>
                <span>+ New task</span>
              </div>
            </div>
          </div>
          <div className="preview-floating-note">
            <span className="floating-note-icon">
              <CircleCheck size={17} />
            </span>
            <span>
              <strong>Nice work!</strong>
              <small>Another task completed</small>
            </span>
          </div>
        </div>
      </main>
      <section className="landing-features">
        <div className="features-intro">
          <span className="features-label">A little more focus</span>
          <h2>Simple tools. Real momentum.</h2>
        </div>
        <div className="feature-cards">
          {features.map(({ number, title, copy, icon: Icon }) => (
            <article className="feature-card" key={number}>
              <div className="feature-card-top">
                <span>{number}</span>
                <Icon size={18} />
              </div>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>
      <footer className="landing-footer">
        <Link className="brand" to="/">
          task<span>flow</span>
        </Link>
        <span>A calmer way to get things done.</span>
      </footer>
    </div>
  );
}

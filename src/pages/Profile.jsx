import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { profileUpdated } from "../features/profile/profileSlice";
import { defaultUser } from "../utils/user";
import {
  normalizeEmail,
  validatePhoneNumber,
  validateUsername,
} from "../utils/formValidation";
import { Fact, Page } from "../components/Page";

export function Profile() {
  const storedProfile = useSelector((state) => state.profile);
  const profile = storedProfile || defaultUser;
  const tasks = useSelector((state) => state.tasks);
  const dispatch = useDispatch();
  const [editing, setEditing] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: profile.name,
      username: profile.username,
      email: profile.email,
      phone: profile.phone || "",
    },
  });
  const completed = tasks.filter((task) => task.status === "done").length;

  const save = (form) => {
    dispatch(
      profileUpdated({
        ...form,
        name: form.name.trim(),
        username: form.username.trim(),
        email: normalizeEmail(form.email),
        phone: form.phone.trim(),
      }),
    );
    setEditing(false);
  };

  return (
    <Page title="My profile" kicker="Your workspace identity">
      <div className="profile-panel">
        <div className="profile-hero">
          <div className="profile-avatar">{profile.name[0]}</div>
          <div>
            <h2>{profile.name}</h2>
            <p>
              @{profile.username} · {profile.email}
              {profile.phone ? ` · ${profile.phone}` : ""}
            </p>
          </div>
          <button
            className="primary-button"
            onClick={() => {
              reset(profile);
              setEditing(true);
            }}
          >
            Edit profile
          </button>
        </div>
        <div className="profile-stats">
          <Fact label="Total tasks" value={tasks.length} />
          <Fact label="Completed" value={completed} tone="completed-fact" />
          <Fact
            label="Pending"
            value={tasks.length - completed}
            tone="pending-fact"
          />
          <Fact
            label="Progress"
            value={`${tasks.length ? Math.round((completed / tasks.length) * 100) : 0}%`}
            tone="completed-fact"
          />
        </div>
        {editing && (
          <form
            className="profile-edit"
            noValidate
            onSubmit={handleSubmit(save)}
          >
            <label>
              Name
              <input
                id="profile-name"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={
                  errors.name ? "profile-name-error" : undefined
                }
                {...register("name", {
                  required: "Name is required.",
                  validate: (value) =>
                    Boolean(value.trim()) || "Name is required.",
                })}
              />
              {errors.name && (
                <span
                  id="profile-name-error"
                  className="form-error"
                  role="alert"
                >
                  {errors.name.message}
                </span>
              )}
            </label>
            <label>
              Username
              <input
                id="profile-username"
                aria-invalid={Boolean(errors.username)}
                aria-describedby={
                  errors.username ? "profile-username-error" : undefined
                }
                {...register("username", {
                  required: "Username is required.",
                  validate: validateUsername,
                })}
              />
              {errors.username && (
                <span
                  id="profile-username-error"
                  className="form-error"
                  role="alert"
                >
                  {errors.username.message}
                </span>
              )}
            </label>
            <label>
              Email
              <input
                id="profile-email"
                type="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "profile-email-error" : undefined
                }
                {...register("email", {
                  required: "Email is required.",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Please enter a valid email address.",
                  },
                })}
              />
              {errors.email && (
                <span
                  id="profile-email-error"
                  className="form-error"
                  role="alert"
                >
                  {errors.email.message}
                </span>
              )}
            </label>
            <label>
              Phone number (optional)
              <input
                id="profile-phone"
                type="tel"
                autoComplete="tel"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={
                  errors.phone ? "profile-phone-error" : undefined
                }
                {...register("phone", { validate: validatePhoneNumber })}
              />
              {errors.phone && (
                <span
                  id="profile-phone-error"
                  className="form-error"
                  role="alert"
                >
                  {errors.phone.message}
                </span>
              )}
            </label>
            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  reset(profile);
                  setEditing(false);
                }}
              >
                Cancel
              </button>
              <button className="primary-button">Save profile</button>
            </div>
          </form>
        )}
      </div>
    </Page>
  );
}

import { useState } from "react";
import Icon from "../components/Icon";

const emptyForm = {
  fullName: "",
  email: "",
  phone: "",
  college: "",
  courseYear: "",
  interests: "",
  website: "",
};

export default function Join() {
  const [form, setForm] = useState(emptyForm);
  const [state, setState] = useState("idle");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[event.target.name];
      return next;
    });
    if (state !== "idle") {
      setState("idle");
      setMessage("");
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setMessage("");
    setFieldErrors({});

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          college: form.college.trim(),
          courseYear: form.courseYear.trim(),
          interests: form.interests.trim(),
          website: form.website,
        }),
      });
      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("The registration service returned an invalid response. Please try again.");
      }
      if (!response.ok) {
        setFieldErrors(result.fields ?? {});
        throw new Error(result.error || "We couldn’t submit your registration. Please try again.");
      }
      setState("success");
      setMessage("Your registration was sent successfully. Thank you for joining TechAlfa.");
      setForm(emptyForm);
    } catch (error) {
      setState("error");
      setMessage(error instanceof TypeError
        ? "We couldn’t connect to the registration service. Please try again."
        : error instanceof Error ? error.message : "We couldn’t submit your registration. Please try again.");
    }
  }

  return (
    <main className="join-page">
      <section className="page-hero">
        <div className="wrap">
          <span className="eyebrow">Join the community</span>
          <h1>Let’s build something together.</h1>
          <p className="lead">Tell us a little about yourself. We’ll use your details to connect you with the TechAlfa community.</p>
        </div>
      </section>
      <section className="wrap section join-layout">
        <aside className="join-aside">
          <span className="feature-icon"><Icon name="users" /></span>
          <h2>A community for student builders.</h2>
          <p>Share what you’re interested in and where you study so the TechAlfa team can learn how you’d like to take part.</p>
          <ul className="join-points"><li>Hackathons and events</li><li>Learning and collaboration</li><li>Community opportunities</li></ul>
        </aside>
        <form className="join-form" onSubmit={submit}>
          <div className="form-heading"><span className="eyebrow">Registration form</span><h2>Your details</h2><p>Fields marked <span aria-hidden="true">*</span> are required.</p></div>
          <div className="form-grid">
            <label className="field">Full name <span aria-hidden="true">*</span><input autoComplete="name" name="fullName" value={form.fullName} onChange={updateField} required maxLength={100} aria-invalid={Boolean(fieldErrors.fullName)} aria-describedby={fieldErrors.fullName ? "fullName-error" : undefined} />{fieldErrors.fullName && <small className="form-field-error" id="fullName-error">{fieldErrors.fullName}</small>}</label>
            <label className="field">Email address <span aria-hidden="true">*</span><input autoComplete="email" type="email" name="email" value={form.email} onChange={updateField} required maxLength={254} aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "email-error" : undefined} />{fieldErrors.email && <small className="form-field-error" id="email-error">{fieldErrors.email}</small>}</label>
            <label className="field">Phone number <span aria-hidden="true">*</span><input autoComplete="tel" type="tel" name="phone" value={form.phone} onChange={updateField} required pattern="[0-9+\(\) .\-]{7,20}" title="Enter a phone number using 7–20 digits or common phone punctuation." maxLength={20} aria-invalid={Boolean(fieldErrors.phone)} aria-describedby={fieldErrors.phone ? "phone-error" : undefined} />{fieldErrors.phone && <small className="form-field-error" id="phone-error">{fieldErrors.phone}</small>}</label>
            <label className="field">College / university <span aria-hidden="true">*</span><input autoComplete="organization" name="college" value={form.college} onChange={updateField} required maxLength={150} aria-invalid={Boolean(fieldErrors.college)} aria-describedby={fieldErrors.college ? "college-error" : undefined} />{fieldErrors.college && <small className="form-field-error" id="college-error">{fieldErrors.college}</small>}</label>
            <label className="field">Course and year <span aria-hidden="true">*</span><input name="courseYear" placeholder="e.g. B.Tech Computer Science, 2nd year" value={form.courseYear} onChange={updateField} required maxLength={100} aria-invalid={Boolean(fieldErrors.courseYear)} aria-describedby={fieldErrors.courseYear ? "courseYear-error" : undefined} />{fieldErrors.courseYear && <small className="form-field-error" id="courseYear-error">{fieldErrors.courseYear}</small>}</label>
            <label className="field">Areas of interest <span className="optional">(optional)</span><input name="interests" placeholder="e.g. AI, web development, hackathons" value={form.interests} onChange={updateField} maxLength={300} /></label>
          </div>
          <label className="honeypot" aria-hidden="true" tabIndex="-1">Leave this field empty<input name="website" value={form.website} onChange={updateField} autoComplete="off" tabIndex="-1" /></label>
          {message && <p className={`form-message ${state}`} role={state === "error" ? "alert" : "status"}>{message}</p>}
          <button className={`btn primary submit-button${state === "success" ? " success" : ""}`} type="submit" disabled={state === "sending" || state === "success"}>
            {state === "sending" ? <><span className="spinner" aria-hidden="true" /> Sending registration…</> : state === "success" ? <>Registration received <Icon name="check" /></> : <>Submit registration <Icon name="arrow" /></>}
          </button>
          <p className="form-privacy">Your details are used only to process your TechAlfa community registration.</p>
        </form>
      </section>
    </main>
  );
}

import { useState } from "react";
import Icon from "../components/Icon";
import { firebaseEnabled, savePublicSubmission } from "../firebase";
import { submitForm } from "../forms";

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

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    if (state !== "idle") {
      setState("idle");
      setMessage("");
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (state === "sending") return;
    if (![form.fullName, form.email, form.phone, form.college, form.courseYear].every((value) => value.trim())) {
      setState("error");
      setMessage("Please complete all required fields before submitting.");
      return;
    }
    setState("sending");
    setMessage("");

    try {
      await submitForm("Join Community Registration", {
        "Full name": form.fullName.trim(),
        Email: form.email.trim(),
        Phone: form.phone.trim(),
        "College / university": form.college.trim(),
        "Course and year": form.courseYear.trim(),
        "Areas of interest": form.interests.trim() || "Not provided",
        _replyto: form.email.trim(),
      }, form.website);
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        college: form.college.trim(),
        courseYear: form.courseYear.trim(),
        interests: form.interests.trim(),
        submittedAt: new Date().toISOString(),
        status: "new",
      };
      let archiveError = "";
      if (firebaseEnabled) {
        try {
          await savePublicSubmission("communityApplications", payload);
        } catch (error) {
          archiveError = error instanceof Error ? error.message : "The application could not be saved to the TechAlfa inbox.";
        }
      }
      setState("success");
      setMessage(archiveError
        ? `Your registration was emailed, but could not be added to the TechAlfa inbox: ${archiveError}`
        : firebaseEnabled
          ? "Your registration was sent and added to the TechAlfa inbox. Thank you for joining."
          : "Your registration was emailed successfully. It could not be saved to the TechAlfa inbox because Firebase is not configured.");
      setForm(emptyForm);
    } catch (error) {
      setState("error");
      setMessage(error instanceof TypeError
        ? "We couldn’t connect to the email service. Please try again."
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
            <label className="field">Full name <span aria-hidden="true">*</span><input autoComplete="name" name="fullName" value={form.fullName} onChange={updateField} required maxLength={100} /></label>
            <label className="field">Email address <span aria-hidden="true">*</span><input autoComplete="email" type="email" name="email" value={form.email} onChange={updateField} required maxLength={254} /></label>
            <label className="field">Phone number <span aria-hidden="true">*</span><input autoComplete="tel" type="tel" name="phone" value={form.phone} onChange={updateField} required pattern="[0-9+\(\) .\-]{7,20}" title="Enter a phone number using 7–20 digits or common phone punctuation." maxLength={20} /></label>
            <label className="field">College / university <span aria-hidden="true">*</span><input autoComplete="organization" name="college" value={form.college} onChange={updateField} required maxLength={150} /></label>
            <label className="field">Course and year <span aria-hidden="true">*</span><input name="courseYear" placeholder="e.g. B.Tech Computer Science, 2nd year" value={form.courseYear} onChange={updateField} required maxLength={100} /></label>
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

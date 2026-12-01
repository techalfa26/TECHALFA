import { useState } from "react";
import Icon from "../components/Icon";
import { firebaseEnabled, savePublicSubmission } from "../firebase";
import { submitForm } from "../forms";

const emptyForm = { name: "", email: "", subject: "", message: "", website: "" };

export default function Contact() {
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
    if (![form.name, form.email, form.subject, form.message].every((value) => value.trim())) {
      setState("error");
      setMessage("Please complete all required fields before sending your message.");
      return;
    }
    setState("sending");
    setMessage("");
    try {
      await submitForm("Contact Us Submission", {
        Name: form.name.trim(),
        Email: form.email.trim(),
        Subject: form.subject.trim(),
        Message: form.message.trim(),
        _replyto: form.email.trim(),
      }, form.website);
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        submittedAt: new Date().toISOString(),
        status: "unread",
      };
      let archiveError = "";
      if (firebaseEnabled) {
        try {
          await savePublicSubmission("contactMessages", payload);
        } catch (error) {
          archiveError = error instanceof Error ? error.message : "The message could not be saved to the TechAlfa inbox.";
        }
      }
      setState("success");
      setMessage(archiveError
        ? `Your message was emailed, but could not be added to the TechAlfa inbox: ${archiveError}`
        : firebaseEnabled
          ? "Your message was sent and added to the TechAlfa inbox. Thank you for contacting us."
          : "Your message was emailed successfully. It could not be saved to the TechAlfa inbox because Firebase is not configured.");
      setForm(emptyForm);
    } catch (error) {
      setState("error");
      setMessage(error instanceof TypeError
        ? "We couldn’t connect to the email service. Please try again."
        : error instanceof Error ? error.message : "We couldn’t send your message. Please try again.");
    }
  }

  return (
    <main>
      <section className="page-hero">
        <div className="wrap page-hero-row">
          <div><span className="eyebrow">Get in touch</span><h1>Contact TechAlfa</h1></div>
          <p className="lead">Have a question about joining the community or getting involved? Send the TechAlfa team a message.</p>
        </div>
      </section>
      <section className="wrap section contact-section">
        <article className="contact-card">
          <span className="feature-icon"><Icon name="chat" /></span>
          <h2>Community enquiries</h2>
          <p>Send your message using the form below, or email us at <a href="mailto:techalfa2026@gmail.com">techalfa2026@gmail.com</a> or call <a href="tel:+918830079798">+91 8830079798</a>.</p>
          <form className="contact-form" onSubmit={submit}>
            <label className="field">Your name <span aria-hidden="true">*</span><input name="name" value={form.name} onChange={updateField} autoComplete="name" required maxLength={100} /></label>
            <label className="field">Email address <span aria-hidden="true">*</span><input name="email" type="email" value={form.email} onChange={updateField} autoComplete="email" required maxLength={254} /></label>
            <label className="field">Subject <span aria-hidden="true">*</span><input name="subject" value={form.subject} onChange={updateField} required maxLength={150} /></label>
            <label className="field">Message <span aria-hidden="true">*</span><textarea name="message" value={form.message} onChange={updateField} required minLength={10} maxLength={2000} rows={5} /></label>
            <label className="honeypot" aria-hidden="true" tabIndex="-1">Leave this field empty<input name="website" value={form.website} onChange={updateField} autoComplete="off" tabIndex="-1" /></label>
            {message && <p className={`form-message ${state}`} role={state === "error" ? "alert" : "status"}>{message}</p>}
            <button className="btn primary submit-button" type="submit" disabled={state === "sending" || state === "success"}>
              {state === "sending" ? <><span className="spinner" aria-hidden="true" /> Sending message…</> : state === "success" ? <>Message sent <Icon name="check" /></> : <>Send message <Icon name="arrow" /></>}
            </button>
          </form>
        </article>
      </section>
    </main>
  );
}

import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "./Admin";
import { logoutAdminSession } from "./adminSession";
import { auth, deleteDocument, deleteStorageFile, firebaseEnabled, readCollection, saveDocument, saveDocumentById, updateDocumentStatus, uploadImage } from "../firebase";

function useAdminCollection(name) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    readCollection(name).then((records) => {
      if (active) setItems(records);
    }).catch((loadError) => {
      if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load records.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [name]);

  return { items, setItems, loading, error };
}

function AdminFeedback({ error, message }) {
  if (error) return <p className="form-message error" role="alert">{error}</p>;
  if (message) return <p className="form-message success" role="status">{message}</p>;
  return null;
}

function SectionPage({ path, title, subtitle, children }) {
  return <AdminShell currentPath={path} title={title} subtitle={subtitle} onLogout={logoutAdminSession}>{children}</AdminShell>;
}

export function AdminGallery() {
  const { items, setItems, loading, error } = useAdminCollection("galleryImages");
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const previews = useMemo(() => files.map((file) => ({ name: file.name, src: URL.createObjectURL(file) })), [files]);

  useEffect(() => () => previews.forEach((preview) => URL.revokeObjectURL(preview.src)), [previews]);

  async function addImages(event) {
    event.preventDefault();
    if (!files.length) {
      setActionError("Select one or more images to upload.");
      return;
    }
    setUploading(true);
    setMessage("");
    setActionError("");
    const completed = [];
    try {
      for (const file of files) {
        const uploaded = await uploadImage(file, "gallery");
        try {
          const record = await saveDocument("galleryImages", {
            url: uploaded.url,
            storagePath: uploaded.path,
            alt: file.name.replace(/\.[^.]+$/, ""),
          });
          completed.push(record);
        } catch (saveError) {
          await deleteStorageFile(uploaded.path);
          throw saveError;
        }
      }
      setItems((current) => [...completed, ...current]);
      setFiles([]);
      event.target.reset();
      setMessage(`${completed.length} image${completed.length === 1 ? "" : "s"} uploaded.`);
    } catch (uploadError) {
      setItems((current) => [...completed, ...current]);
      setActionError(uploadError instanceof Error ? uploadError.message : "Unable to upload images.");
    } finally {
      setUploading(false);
    }
  }

  async function removeImage(item) {
    if (!window.confirm("Delete this gallery image?")) return;
    setActionError("");
    try {
      await deleteDocument("galleryImages", item.id);
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (item.storagePath) await deleteStorageFile(item.storagePath);
      setMessage("Image deleted.");
    } catch (deleteError) {
      setActionError(deleteError instanceof Error ? deleteError.message : "Unable to delete this image.");
    }
  }

  return (
    <SectionPage path="/admin/gallery" title="Gallery management" subtitle="Media library">
      <AdminFeedback error={error || actionError} message={message} />
      <form className="admin-card admin-upload-form" onSubmit={addImages}>
        <div><h2>Upload event photos</h2><p>Choose image files to add them to the public gallery. Each image must be under 10 MB.</p></div>
        <label className="field">Images<input type="file" accept="image/*" multiple onChange={(event) => setFiles(Array.from(event.target.files || []))} /></label>
        {previews.length > 0 && <div className="admin-upload-preview" aria-live="polite">{previews.map((preview) => <figure key={preview.src}><img src={preview.src} alt={`Preview: ${preview.name}`} /><figcaption>{preview.name}</figcaption></figure>)}</div>}
        <button className="btn primary" type="submit" disabled={uploading || !firebaseEnabled}>{uploading ? "Uploading…" : "Upload images"}</button>
      </form>
      {loading ? <p className="empty-note">Loading gallery…</p> : items.length ? (
        <div className="admin-gallery-grid">
          {items.map((item) => (
            <article className="admin-card admin-gallery-card" key={item.id}>
              <img src={item.url} alt={item.alt || "Gallery photo"} loading="lazy" />
              <div><strong>{item.alt || "Gallery photo"}</strong><button type="button" className="btn secondary" onClick={() => removeImage(item)}>Delete</button></div>
            </article>
          ))}
        </div>
      ) : <div className="admin-card admin-empty-state"><h2>Your gallery is ready</h2><p>Uploaded images will be stored in Firebase Storage and shown on the public gallery page.</p></div>}
    </SectionPage>
  );
}

const emptyMember = { name: "", role: "", image: "", socialLink: "" };

export function AdminTeamMembers() {
  const { items, setItems, loading, error } = useAdminCollection("teamMembers");
  const [form, setForm] = useState(emptyMember);
  const [editingId, setEditingId] = useState("");
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState("");
  const photoPreview = useMemo(() => photo ? URL.createObjectURL(photo) : "", [photo]);

  useEffect(() => () => { if (photoPreview) URL.revokeObjectURL(photoPreview); }, [photoPreview]);

  function startEdit(item) {
    setEditingId(item.id);
    setForm({ name: item.name || "", role: item.role || item.position || "", image: item.image || "", socialLink: item.socialLink || "" });
    setPhoto(null);
    setActionError("");
  }

  function cancelEdit() {
    setEditingId("");
    setForm(emptyMember);
    setPhoto(null);
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setActionError("");
    setMessage("");
    try {
      let image = form.image;
      let storagePath = items.find((item) => item.id === editingId)?.storagePath || "";
      if (photo) {
        const uploaded = await uploadImage(photo, "team");
        image = uploaded.url;
        storagePath = uploaded.path;
      }
      const payload = {
        name: form.name.trim(),
        role: form.role.trim(),
        position: form.role.trim(),
        image,
        socialLink: form.socialLink.trim(),
        ...(storagePath ? { storagePath } : {}),
      };
      if (!payload.name || !payload.role) throw new Error("Enter a name and role.");
      if (editingId) {
        await updateDocumentStatus("teamMembers", editingId, payload);
        setItems((current) => current.map((item) => item.id === editingId ? { ...item, ...payload } : item));
        setMessage("Team member updated.");
      } else {
        const created = await saveDocument("teamMembers", payload);
        setItems((current) => [created, ...current]);
        setMessage("Team member added.");
      }
      cancelEdit();
    } catch (saveError) {
      setActionError(saveError instanceof Error ? saveError.message : "Unable to save this team member.");
    } finally {
      setSaving(false);
    }
  }

  async function removeMember(item) {
    if (!window.confirm(`Remove ${item.name} from the team?`)) return;
    setActionError("");
    try {
      await deleteDocument("teamMembers", item.id);
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (item.storagePath) await deleteStorageFile(item.storagePath);
      setMessage("Team member removed.");
    } catch (deleteError) {
      setActionError(deleteError instanceof Error ? deleteError.message : "Unable to remove this team member.");
    }
  }

  return (
    <SectionPage path="/admin/team-members" title="Team management" subtitle="People">
      <AdminFeedback error={error || actionError} message={message} />
      <form className="admin-card admin-edit-form" onSubmit={submit}>
        <div className="admin-section-heading"><div><h2>{editingId ? "Edit team member" : "Add a team member"}</h2><p>Changes are published to the public Team page.</p></div>{editingId && <button type="button" className="btn secondary" onClick={cancelEdit}>Cancel</button>}</div>
        <div className="admin-form-grid">
          <label className="field">Name<input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required maxLength={100} /></label>
          <label className="field">Role<input value={form.role} onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))} required maxLength={100} /></label>
          <label className="field">Social profile URL<input type="url" value={form.socialLink} onChange={(event) => setForm((current) => ({ ...current, socialLink: event.target.value }))} placeholder="https://" /></label>
          <label className="field">Profile picture<input type="file" accept="image/*" onChange={(event) => setPhoto(event.target.files?.[0] || null)} /></label>
        </div>
        {photoPreview && <img className="admin-profile-preview" src={photoPreview} alt="Selected profile preview" />}
        <button className="btn primary" type="submit" disabled={saving || !firebaseEnabled}>{saving ? "Saving…" : editingId ? "Save changes" : "Add team member"}</button>
      </form>
      {loading ? <p className="empty-note">Loading team members…</p> : (
        <div className="admin-card-grid admin-people-grid">
          {items.map((item) => (
            <article className="admin-card admin-person-card" key={item.id}>
              {item.image ? <img src={item.image} alt="" /> : <div className="admin-person-placeholder">{item.name?.slice(0, 1) || "T"}</div>}
              <div><h3>{item.name}</h3><p>{item.role || item.position}</p>{item.socialLink && <a href={item.socialLink} target="_blank" rel="noreferrer">Social profile</a>}</div>
              <div className="button-set"><button type="button" className="btn secondary" onClick={() => startEdit(item)}>Edit</button><button type="button" className="btn secondary" onClick={() => removeMember(item)}>Delete</button></div>
            </article>
          ))}
          {!items.length && <div className="admin-card admin-empty-state"><p>No managed team profiles yet. Add members above; existing site content remains visible.</p></div>}
        </div>
      )}
    </SectionPage>
  );
}

const contentSections = [
  {
    id: "home",
    label: "Homepage",
    fields: [
      ["heroTitle", "Hero heading"],
      ["heroSubtitle", "Hero introduction"],
      ["homeAboutTitle", "About section heading"],
      ["homeAboutText", "About section text"],
      ["heroImage", "Hero banner image"],
      ["homeAboutImage", "About section image"],
    ],
  },
  {
    id: "about",
    label: "About page",
    fields: [
      ["intro", "Introduction"],
      ["visionTitle", "Vision heading"],
      ["vision", "Vision"],
      ["missionTitle", "Mission heading"],
      ["mission", "Mission"],
      ["aboutImage", "About page image"],
    ],
  },
];

const defaultContent = {
  home: {
    heroTitle: "Learn together. Build what’s next.",
    heroSubtitle: "TechAlfa brings students together in Nagpur and across India through coding, AI, hackathons, technical learning, peer collaboration, and hands-on projects.",
    homeAboutTitle: "Connect curious minds. Turn shared ideas into real-world skills.",
    homeAboutText: "TechAlfa is a technology-driven community connecting students, colleges, and industry through learning, collaboration, innovation, and practical opportunities. We create space for students to learn by building, collaborate on meaningful projects, participate in technical events, and develop skills for real-world challenges.",
    heroImage: "",
    homeAboutImage: "",
  },
  about: {
    intro: "TechAlfa brings students, educational institutions, and industry closer through technology, practical learning, and a community built to help people grow.",
    visionTitle: "Make connection a catalyst for impact.",
    vision: "To build an inclusive technology ecosystem where students, educational institutions, and industry connect to learn, innovate, and create meaningful impact.",
    missionTitle: "Make growth practical, shared, and open to all.",
    mission: "To empower aspiring technologists through collaborative learning, practical projects, technical events, knowledge sharing, and opportunities that support continuous growth.",
    aboutImage: "",
  },
};

export function AdminWebsiteContent() {
  const { items, loading, error } = useAdminCollection("websiteContent");
  const [forms, setForms] = useState({});
  const [imageFiles, setImageFiles] = useState({});
  const [saving, setSaving] = useState("");
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");

  function contentValue(sectionId, key) {
    return forms[sectionId]?.[key] ?? items.find((item) => item.id === sectionId)?.[key] ?? defaultContent[sectionId][key] ?? "";
  }

  async function saveSection(event, section) {
    event.preventDefault();
    setSaving(section.id);
    setActionError("");
    setMessage("");
    try {
      const textFields = section.fields.filter(([key]) => !key.endsWith("Image"));
      const values = Object.fromEntries(textFields.map(([key]) => [key, String(contentValue(section.id, key)).trim()]));
      if (Object.values(values).some((value) => !value)) throw new Error("Complete all text fields before saving.");
      for (const [key] of section.fields.filter(([fieldKey]) => fieldKey.endsWith("Image"))) {
        if (imageFiles[`${section.id}:${key}`]) {
          const uploaded = await uploadImage(imageFiles[`${section.id}:${key}`], "website");
          values[key] = uploaded.url;
          values[`${key}StoragePath`] = uploaded.path;
        } else {
          const existing = items.find((item) => item.id === section.id);
          if (existing?.[key]) values[key] = existing[key];
        }
      }
      await saveDocumentById("websiteContent", section.id, values);
      setMessage(`${section.label} content updated. The public website uses these values automatically.`);
    } catch (saveError) {
      setActionError(saveError instanceof Error ? saveError.message : "Unable to save website content.");
    } finally {
      setSaving("");
    }
  }

  return (
    <SectionPage path="/admin/website-content" title="Website content" subtitle="Content studio">
      <AdminFeedback error={error || actionError} message={message} />
      <div className="admin-content-note">Saved text is published to the website. Leave an existing section unchanged until you are ready to replace it.</div>
      {loading ? <p className="empty-note">Loading content…</p> : contentSections.map((section) => (
        <form className="admin-card admin-edit-form" key={section.id} onSubmit={(event) => saveSection(event, section)}>
          <h2>{section.label}</h2>
          {section.fields.map(([key, label]) => (
            key.endsWith("Image")
              ? <label className="field" key={key}>{label}<input type="file" accept="image/*" onChange={(event) => setImageFiles((current) => ({ ...current, [`${section.id}:${key}`]: event.target.files?.[0] || null }))} />{contentValue(section.id, key) && <img className="admin-event-preview" src={contentValue(section.id, key)} alt="" />}</label>
              : <label className="field" key={key}>{label}
                  {key.endsWith("Title")
                    ? <input value={contentValue(section.id, key)} onChange={(event) => setForms((current) => ({ ...current, [section.id]: { ...current[section.id], [key]: event.target.value } }))} maxLength={180} required />
                    : <textarea value={contentValue(section.id, key)} onChange={(event) => setForms((current) => ({ ...current, [section.id]: { ...current[section.id], [key]: event.target.value } }))} rows={4} maxLength={2000} required />}
                </label>
          ))}
          <button className="btn primary" type="submit" disabled={saving === section.id || !firebaseEnabled}>{saving === section.id ? "Saving…" : `Save ${section.label.toLowerCase()}`}</button>
        </form>
      ))}
    </SectionPage>
  );
}

export function AdminSettings() {
  const authStatus = auth?.currentUser ? "Signed in with Firebase Authentication" : "No active Firebase session";
  return (
    <SectionPage path="/admin/settings" title="Settings" subtitle="Workspace">
      <div className="admin-card admin-settings-card">
        <span className="eyebrow">Project connections</span>
        <h2>Firebase configuration</h2>
        <p>Admin access is verified with Firebase Authentication custom claims. Firestore and Storage require the same administrator claim in their deployed security rules.</p>
        <ul className="admin-connection-list">
          <li><span>Firebase app</span><strong>{firebaseEnabled ? "Configured" : "Not configured"}</strong></li>
          <li><span>Authentication</span><strong>{authStatus}</strong></li>
          <li><span>Content database</span><strong>{firebaseEnabled ? "Firestore connection available" : "Not configured"}</strong></li>
          <li><span>Image storage</span><strong>{import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ? "Bucket configured" : "Bucket not configured"}</strong></li>
        </ul>
        {!firebaseEnabled && <p className="form-message error">Add the required VITE_FIREBASE_* settings to the deployment environment to enable admin operations.</p>}
      </div>
    </SectionPage>
  );
}

import React, { useEffect, useState } from "react";
import Modal from "../Modal/Modal";
import { useProjects } from "../../services/context/ProjectsContext";
import "./ProjectFormModal.css";

export default function ProjectFormModal({ open, onClose, initialData = {}, mode = "new", onSaved }) {
  const { addNewProject, updateProjectData } = useProjects();
  const [tab, setTab] = useState("פרטים");
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    projectName: "",
    agaff: "",
    yechidaMevatzat: "",
    maslol: "0",
    logHemsheci: false,
    teur: "",
    hearot: "",
    totalTakzuvCoachAdam: 0,
    totalTakzivRechesh: 0,
    coachAdam: 0,
  });

  useEffect(() => {
    if (open) {
      setTab("פרטים");
      setErrors({});
      setForm({
        projectName: initialData.projectName || "",
        agaff: initialData.agaff || "",
        yechidaMevatzat: initialData.yechidaMevatzat || "",
        maslol: initialData.maslol != null ? String(initialData.maslol) : "0",
        logHemsheci: !!initialData.logHemsheci,
        teur: initialData.teur || "",
        hearot: initialData.hearot || initialData.remarks || "",
        totalTakzuvCoachAdam: initialData.totalTakzuvCoachAdam || initialData.totalTakzivCoachAdam || 0,
        totalTakzivRechesh: initialData.totalTakzivRechesh || 0,
        coachAdam: initialData.coachAdam || 0,
      });
    }
  }, [open, initialData]);

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const totalBudget = Number(form.totalTakzuvCoachAdam) + Number(form.totalTakzivRechesh);
  const gaps = totalBudget - Number(form.coachAdam);

  const handleSave = async () => {
    const newErrors = {};
    if (!form.projectName.trim()) newErrors.projectName = true;
    if (!form.yechidaMevatzat.trim()) newErrors.yechidaMevatzat = true;
    if (!form.agaff.trim()) newErrors.agaff = true;
    if (Number(form.totalTakzivRechesh) === 0) newErrors.totalTakzivRechesh = true;
    if (Number(form.totalTakzuvCoachAdam) === 0) newErrors.totalTakzuvCoachAdam = true;
    if (Number(form.coachAdam) === 0) newErrors.coachAdam = true;
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }
    setErrors({});

    const payload = {
      ...initialData,
      projectName: form.projectName,
      agaff: form.agaff,
      yechidaMevatzat: form.yechidaMevatzat,
      maslol: Number(form.maslol),
      logHemsheci: form.logHemsheci,
      teur: form.teur,
      hearot: form.hearot,
      totalTakzuvCoachAdam: Number(form.totalTakzuvCoachAdam),
      totalTakzivRechesh: Number(form.totalTakzivRechesh),
      coachAdam: Number(form.coachAdam),
    };

    try {
      let saved;
      if (mode === "new") {
        saved = await addNewProject(payload);
      } else {
        saved = await updateProjectData(payload);
      }
      if (onSaved) onSaved(saved);
      onClose();
    } catch (err) {
      console.error("שגיאה בשמירת פרויקט:", err);
      alert("שגיאה בשמירת הפרויקט");
    }
  };

  if (!open) return null;

  return (
    <Modal onClose={onClose} maxWidth={580}>
      <div className="pfm-modal" dir="rtl">
        <h2 className="pfm-title">{mode === "new" ? "פרויקט חדש" : "עדכון פרויקט"}</h2>

        <div className="pfm-tabs">
          {["פרטים", "תקציב"].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`pfm-tab${tab === t ? " pfm-tab--active" : ""}`}>{t}</button>
          ))}
        </div>

        {tab === "פרטים" && (
          <>
            <div className="pfm-field">
              <label className="pfm-label">שם הפרויקט *</label>
              <input className={`pfm-input${errors.projectName ? " pfm-input--error" : ""}`} value={form.projectName} onChange={(e) => set("projectName", e.target.value)} />
            </div>

            <div className="pfm-row">
              <div className="pfm-field">
                <label className="pfm-label">יחידת פיתוח *</label>
                <input className={`pfm-input${errors.yechidaMevatzat ? " pfm-input--error" : ""}`} value={form.yechidaMevatzat} onChange={(e) => set("yechidaMevatzat", e.target.value)} />
              </div>
              <div className="pfm-field">
                <label className="pfm-label">אגף מבצע *</label>
                <input className={`pfm-input${errors.agaff ? " pfm-input--error" : ""}`} value={form.agaff} onChange={(e) => set("agaff", e.target.value)} />
              </div>
            </div>

            <div className="pfm-row">
              <div className="pfm-field">
                <label className="pfm-label">המשיכי</label>
                <select className="pfm-select" value={form.logHemsheci} onChange={(e) => set("logHemsheci", e.target.value === "true")}>
                  <option value="false">לא</option>
                  <option value="true">כן</option>
                </select>
              </div>
              <div className="pfm-field">
                <label className="pfm-label">מסלול *</label>
                <select className="pfm-select" value={form.maslol} onChange={(e) => set("maslol", e.target.value)}>
                  <option value="0">קיום</option>
                  <option value="1">פיתוח</option>
                </select>
              </div>
            </div>

            <div className="pfm-field">
              <label className="pfm-label">תיאור הפרויקט</label>
              <textarea rows={4} className="pfm-textarea" value={form.teur} onChange={(e) => set("teur", e.target.value)} />
            </div>

            <div className="pfm-field pfm-field--last">
              <label className="pfm-label">הערות</label>
              <textarea rows={2} className="pfm-textarea" value={form.hearot} onChange={(e) => set("hearot", e.target.value)} />
            </div>
          </>
        )}

        {tab === "תקציב" && (
          <>
            <div className="pfm-row">
              <div className="pfm-field">
                <label className="pfm-label">תקציב רכש (₪) *</label>
                <input type="number" className={`pfm-input${errors.totalTakzivRechesh ? " pfm-input--error" : ""}`} value={form.totalTakzivRechesh} onChange={(e) => set("totalTakzivRechesh", e.target.value)} />
              </div>
              <div className="pfm-field">
                <label className="pfm-label">תקציב כ"א (₪) *</label>
                <input type="number" className={`pfm-input${errors.totalTakzuvCoachAdam ? " pfm-input--error" : ""}`} value={form.totalTakzuvCoachAdam} onChange={(e) => set("totalTakzuvCoachAdam", e.target.value)} />
              </div>
            </div>

            <div className="pfm-field">
              <label className="pfm-label">סה"כ תקציב (אוטומטי)</label>
              <input className="pfm-input" readOnly value={`₪${totalBudget}`} style={{ backgroundColor: "#f9fafb", color: "#374151" }} />
            </div>

            <div className="pfm-row pfm-field--last">
              <div className="pfm-field" style={{ marginBottom: 0 }}>
                <label className="pfm-label">פערים (אוטומטי)</label>
                <input className="pfm-input" readOnly value={gaps >= 0 ? `▲ ₪${gaps}+` : `▼ ₪${Math.abs(gaps)}-`} style={{ backgroundColor: "#f9fafb", color: gaps >= 0 ? "#059669" : "#dc2626" }} />
              </div>
              <div className="pfm-field" style={{ marginBottom: 0 }}>
                <label className="pfm-label">תכנון כ"א (₪) *</label>
                <input type="number" className={`pfm-input${errors.coachAdam ? " pfm-input--error" : ""}`} value={form.coachAdam} onChange={(e) => set("coachAdam", e.target.value)} />
              </div>
            </div>
          </>
        )}

        <div className="pfm-actions">
          <button className="pfm-btn-cancel" onClick={onClose}>ביטול</button>
          <button className="pfm-btn-submit" onClick={handleSave}>{mode === "new" ? "הוסף פרויקט" : "שמור"}</button>
        </div>
      </div>
    </Modal>
  );
}

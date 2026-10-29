import { useRef, useState } from "react";

const nodes = [
  { label: "Students", className: "students" },
  { label: "Colleges", className: "colleges" },
  { label: "Industry", className: "industry" },
  { label: "Events", className: "events" },
];

export default function Hologram() {
  const dragRef = useRef(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [activeNode, setActiveNode] = useState("");

  function startDrag(event) {
    if (event.target.closest("button")) return;
    dragRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      rotationX: rotation.x,
      rotationY: rotation.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    if (!dragRef.current) return;
    const drag = dragRef.current;
    setRotation({
      x: Math.max(-35, Math.min(35, drag.rotationX + (event.clientY - drag.pointerY) * 0.45)),
      y: drag.rotationY + (event.clientX - drag.pointerX) * 0.55,
    });
  }

  function endDrag() {
    dragRef.current = null;
  }

  return (
    <div className="hologram-wrap">
      <div
        className="hero-hologram"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        style={{ "--drag-x": `${rotation.x}deg`, "--drag-y": `${rotation.y}deg` }}
      >
        <div className="hologram-orbit" aria-hidden="true">
          <svg className="hologram-wireframe" viewBox="0 0 360 360">
            <circle cx="180" cy="180" r="132" />
            <ellipse cx="180" cy="180" rx="132" ry="48" />
            <ellipse cx="180" cy="180" rx="132" ry="91" />
            <ellipse cx="180" cy="180" rx="53" ry="132" />
            <ellipse cx="180" cy="180" rx="96" ry="132" />
            <path d="m48 180 66-114 132 0 66 114-66 114H114L48 180Zm66-114 66 114 66-114m-132 228 66-114 66 114M48 180h264M114 66l198 114M114 294l198-114M246 66 48 180m198 114 66-114" />
          </svg>
          <div className="hologram-core" aria-hidden="true">
            <svg viewBox="0 0 180 180">
              <defs>
                <radialGradient id="holo-sphere" cx="34%" cy="28%" r="74%">
                  <stop offset="0" stopColor="#e9e2ff" />
                  <stop offset=".35" stopColor="#9b78ff" />
                  <stop offset=".72" stopColor="#6841e8" />
                  <stop offset="1" stopColor="#252067" />
                </radialGradient>
              </defs>
              <circle cx="90" cy="90" r="76" fill="url(#holo-sphere)" />
              <path d="m90 14 29 44-29 32-48-19 19-43Zm29 44 43-5-4 42-49-5-29-32Zm39 37-12 38-42 33-14-55 19-21Zm-54 71-52-19-24-36 49-18 27 18Zm-76-55-1-52 10-19 38 25-2 38Z" fill="#c8b7ff" fillOpacity=".15" stroke="#ded5ff" strokeOpacity=".36" strokeWidth="1.2" />
              <path d="M55 34 90 14l29 44m43-5-43 5m-29 32 49 5m-49-5 14 55m-14-55-49 18m49 18-27-18m27-18 29-32" fill="none" stroke="#f4f0ff" strokeOpacity=".36" strokeWidth="1" />
              <circle cx="90" cy="90" r="76" fill="none" stroke="#eee9ff" strokeOpacity=".54" />
            </svg>
          </div>
        </div>
        {nodes.map(({ label, className }) => (
          <button
            type="button"
            className={`hologram-node ${className}${activeNode === label ? " is-active" : ""}`}
            key={label}
            aria-pressed={activeNode === label}
            onClick={() => setActiveNode(activeNode === label ? "" : label)}
          >
            <span className="hologram-node-sphere" aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>
      <p className="hologram-caption" aria-live="polite">
        {activeNode ? `${activeNode} are part of the TechAlfa community.` : "Drag to explore · Select a node to learn more"}
      </p>
    </div>
  );
}

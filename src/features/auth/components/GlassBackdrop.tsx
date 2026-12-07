export function GlassBackdrop() {
  return (
    <div className="glass-backdrop" aria-hidden="true">
      <div className="backdrop-ambient-glow backdrop-ambient-glow--left" />
      <div className="backdrop-ambient-glow backdrop-ambient-glow--right" />
      <div className="backdrop-ambient-glow backdrop-ambient-glow--center" />

      {/* Small floating sphere in upper-left region */}
      <span className="glass-orb glass-orb--small-left" />

      {/* Medium blue-violet sphere positioned behind the upper-right of the login card */}
      <span className="glass-orb glass-orb--medium-top-right" />

      {/* Large blue 3D sphere positioned behind the lower-left of the login card */}
      <span className="glass-orb glass-orb--large-bottom-left" />

      {/* Subtle lavender/turquoise depth sphere in lower-right */}
      <span className="glass-orb glass-orb--accent-bottom-right" />
    </div>
  );
}

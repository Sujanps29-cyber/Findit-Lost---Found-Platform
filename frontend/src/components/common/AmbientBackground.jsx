export const AmbientBackground = ({ variant = 'default' }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#070B14]"
    >
      {/* Subtle architectural grid */}
      <div className="absolute inset-0 bg-subtle-grid opacity-70" />

      {/* Top ambient radial wash */}
      <div
        className="absolute -top-40 left-1/2 -translate-x-1/2 h-[540px] w-[960px] rounded-full opacity-35 blur-[130px]"
        style={{
          background:
            variant === 'auth'
              ? 'radial-gradient(circle, rgba(37, 99, 235, 0.34) 0%, rgba(15, 23, 42, 0) 70%)'
              : 'radial-gradient(circle, rgba(59, 130, 246, 0.24) 0%, rgba(15, 23, 42, 0) 72%)',
        }}
      />

      {/* Slow drifting secondary slate-blue orb */}
      <div
        className="animate-orb-slow absolute top-[18%] -left-24 h-80 w-80 rounded-full opacity-20 blur-[110px]"
        style={{
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.26) 0%, rgba(7, 11, 20, 0) 70%)',
        }}
      />

      {/* Right subtle counter-orb */}
      <div
        className="animate-orb-reverse absolute bottom-[10%] -right-24 h-96 w-96 rounded-full opacity-20 blur-[120px]"
        style={{
          background: 'radial-gradient(circle, rgba(37, 99, 235, 0.25) 0%, rgba(7, 11, 20, 0) 70%)',
        }}
      />

      {/* Subtle bottom vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#070B14]/90" />
    </div>
  );
};

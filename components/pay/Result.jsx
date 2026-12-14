export default function Result({ ok, title, text, children }) {
  return (
    <div role="alert">
      <svg
        viewBox="0 0 64 64"
        className={`h-20 w-20 ${ok ? "text-paid" : "text-failed"}`}
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="32" fill="currentColor" />
        <path
          className="result-mark"
          d={ok ? "M19 33l9 9 17-19" : "M22 22l20 20M42 22L22 42"}
          pathLength="1"
          fill="none"
          stroke="#fff"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <h1 className="mt-6 text-3xl font-bold lg:text-4xl">{title}</h1>
      <p className="mt-3 text-lg text-muted">{text}</p>
      <div className="mt-8">{children}</div>
    </div>
  );
}

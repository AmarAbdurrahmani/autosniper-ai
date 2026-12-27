/** Sferë drite blu pas xhamit. Prindi duhet të jetë `relative isolate`. */
export const Blob = ({ className }: { className: string }) => (
  <span aria-hidden className={`light-sphere pointer-events-none absolute -z-10 aspect-square rounded-full ${className}`} />
);

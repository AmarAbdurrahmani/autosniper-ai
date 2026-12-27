/** Rreth blu gjysmë jashtë kartës; pjesa poshtë saj turbullohet nga xhami. Prindi duhet të jetë `relative isolate`. */
export const Blob = ({ className }: { className: string }) => (
  <span aria-hidden className={`pointer-events-none absolute -z-10 aspect-square rounded-full ${className}`} />
);

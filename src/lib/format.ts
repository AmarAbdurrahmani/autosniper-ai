const nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
export const num = (n: number) => nf.format(n);

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

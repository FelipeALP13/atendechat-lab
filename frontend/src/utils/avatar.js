// Helpers visuais compartilhados da nova UX (avatares e chips)

const AVATAR_GRADIENTS = [
  ["#ef8fa1", "#d45775"],
  ["#68b9ff", "#3578ce"],
  ["#ffbf64", "#e68631"],
  ["#5bd4bb", "#27977f"],
  ["#b79bff", "#7a4fe0"],
  ["#7fd0e8", "#2f93b5"],
];

const hashString = (str = "") =>
  [...str].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);

/** Gradiente estável por nome, para avatares sem foto. */
export const avatarGradient = (name) => {
  const [a, b] = AVATAR_GRADIENTS[hashString(name || "") % AVATAR_GRADIENTS.length];
  return `linear-gradient(145deg, ${a}, ${b})`;
};

/** Iniciais (até 2 letras) a partir do nome. */
export const initialsOf = (name = "") => {
  const parts = (name || "")
    .replace(/[^\p{L}\p{N} ]/gu, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
};

/** Chip "suave": fundo translúcido na cor informada (quando for hex) e texto na mesma cor. */
export const softChip = (color) => {
  if (color && /^#[0-9a-f]{6}$/i.test(color)) {
    return { backgroundColor: `${color}1f`, color, borderColor: `${color}33` };
  }
  return { backgroundColor: color || "#7c7c7c", color: "#fff", borderColor: "transparent" };
};

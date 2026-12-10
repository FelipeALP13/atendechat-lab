import React from "react";

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Marca o termo buscado usando elementos React: o texto (que vem do cliente)
 * nunca é interpretado como HTML.
 */
const HighlightedText = ({ text, term }) => {
  const value = String(text || "");
  if (!term) return value;
  // Com o grupo de captura, os trechos encontrados ficam nas posições ímpares.
  const parts = value.split(new RegExp(`(${escapeRegExp(term)})`, "gi"));
  return parts.map((part, index) =>
    index % 2 ? <mark key={index}>{part}</mark> : part
  );
};

export default HighlightedText;

/** Formata minutos como "02h 05m". Passa de 24h sem voltar a zero. */
export const formatDuration = (minutes) => {
  const total = Math.max(0, Math.round(Number(minutes) || 0));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return `${String(hours).padStart(2, "0")}h ${String(rest).padStart(2, "0")}m`;
};

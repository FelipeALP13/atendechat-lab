// Aparência compartilhada dos gráficos do Dashboard (claro e escuro).
export const chartColors = (theme) => ({
  bar: theme.palette.primary.main,
  grid: theme.palette.divider,
  muted: theme.palette.text.secondary,
  ink: theme.palette.text.primary,
});

export const barDataset = (theme, data) => ({
  data,
  backgroundColor: chartColors(theme).bar,
  hoverBackgroundColor: chartColors(theme).bar,
  maxBarThickness: 24,
  borderRadius: 4,
  borderSkipped: "start",
});

export const baseBarOptions = (theme, { horizontal = false } = {}) => {
  const c = chartColors(theme);
  const font = { family: theme.typography.fontFamily, size: 11 };
  const valueAxis = {
    beginAtZero: true,
    grid: { color: c.grid, drawBorder: false, drawTicks: false },
    ticks: { color: c.muted, font, precision: 0, padding: 8 },
  };
  const categoryAxis = {
    grid: { display: false, drawBorder: false },
    ticks: { color: c.muted, font, maxRotation: 0, autoSkipPadding: 12 },
  };

  return {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: horizontal ? "y" : "x",
    interaction: { mode: "nearest", axis: horizontal ? "y" : "x", intersect: false },
    layout: { padding: horizontal ? { right: 28 } : { top: 4 } },
    scales: horizontal
      ? { x: { ...valueAxis, display: false }, y: { ...categoryAxis, ticks: { ...categoryAxis.ticks, color: c.ink } } }
      : { x: categoryAxis, y: valueAxis },
    plugins: {
      legend: { display: false },
      title: { display: false },
      datalabels: { display: false },
      tooltip: {
        backgroundColor: "#1c1d2f",
        titleColor: "#fff",
        bodyColor: "#fff",
        padding: 10,
        cornerRadius: 8,
        displayColors: false,
        titleFont: { ...font, weight: "600" },
        bodyFont: { ...font, size: 12 },
      },
    },
  };
};

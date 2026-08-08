type TrafficMixItem = {
  label: string;
  value: string;
  share: number;
  color: string;
};

type KpiMetric = {
  label: string;
  value: string;
};

type CampaignRow = {
  campaign: string;
  partner: string;
  status: "live" | "completed";
  reach: string;
  engagement: string;
};

export type AnalyticsReportData = {
  period: string;
  reachTotal: string;
  engagedTotal: string;
  engagedDelta: string;
  reachSeries: number[];
  engagementSeries: number[];
  xLabels: string[];
  yLabels: string[];
  trafficMix: TrafficMixItem[];
  kpis: KpiMetric[];
  campaigns: CampaignRow[];
};

async function loadPngAsDataUrl(src: string) {
  const response = await fetch(src);
  if (!response.ok) {
    throw new Error(`Could not load logo from ${src}`);
  }
  const blob = await response.blob();
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not decode logo from ${src}`));
    img.src = dataUrl;
  });

  return {
    dataUrl,
    width: image.naturalWidth,
    height: image.naturalHeight,
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const cleaned = hex.replace("#", "");
  const full =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((c) => c + c)
          .join("")
      : cleaned;
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function drawDashedLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  dash = 6,
  gap = 4,
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  const steps = Math.max(1, Math.floor(dist / (dash + gap)));
  const unitX = dx / dist;
  const unitY = dy / dist;

  ctx.beginPath();
  for (let i = 0; i < steps; i++) {
    const start = i * (dash + gap);
    const end = Math.min(start + dash, dist);
    ctx.moveTo(x1 + unitX * start, y1 + unitY * start);
    ctx.lineTo(x1 + unitX * end, y1 + unitY * end);
  }
  ctx.stroke();
}

function renderReachChartPng(data: AnalyticsReportData): string {
  const scale = 2;
  const width = 720;
  const height = 320;
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create chart canvas");

  ctx.scale(scale, scale);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  const left = 56;
  const right = 20;
  const top = 36;
  const bottom = 48;
  const plotW = width - left - right;
  const plotH = height - top - bottom;
  const maxY = 300;

  ctx.fillStyle = "#6b7280";
  ctx.font = "600 13px Helvetica, Arial, sans-serif";
  ctx.fillText("Reach", 16, 22);
  ctx.fillStyle = "#111827";
  ctx.font = "700 20px Helvetica, Arial, sans-serif";
  const totalWidth = ctx.measureText(data.reachTotal).width;
  ctx.fillText(data.reachTotal, width - 16 - totalWidth, 24);

  // Grid + Y labels
  data.yLabels.forEach((label, i) => {
    const y = top + (i / (data.yLabels.length - 1)) * plotH;
    ctx.strokeStyle = "rgba(17, 24, 39, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(width - right, y);
    ctx.stroke();

    ctx.fillStyle = "#9ca3af";
    ctx.font = "11px Helvetica, Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(label, left - 8, y + 4);
  });
  ctx.textAlign = "left";

  const toPoint = (values: number[], index: number) => {
    const x = left + (index / (values.length - 1)) * plotW;
    const y = top + (1 - values[index]! / maxY) * plotH;
    return { x, y };
  };

  // Engagement (dashed orange)
  ctx.strokeStyle = "#ff6b35";
  ctx.lineWidth = 2;
  for (let i = 0; i < data.engagementSeries.length - 1; i++) {
    const a = toPoint(data.engagementSeries, i);
    const b = toPoint(data.engagementSeries, i + 1);
    drawDashedLine(ctx, a.x, a.y, b.x, b.y);
  }

  // Reach (solid teal)
  ctx.strokeStyle = "#06a397";
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  data.reachSeries.forEach((_, i) => {
    const { x, y } = toPoint(data.reachSeries, i);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // X labels
  ctx.fillStyle = "#9ca3af";
  ctx.font = "11px Helvetica, Arial, sans-serif";
  ctx.textAlign = "center";
  data.xLabels.forEach((label, i) => {
    const x = left + (i / (data.xLabels.length - 1)) * plotW;
    ctx.fillText(label, x, height - 28);
  });

  // Legend
  const legendY = height - 10;
  ctx.textAlign = "left";
  ctx.fillStyle = "#06a397";
  ctx.fillRect(width / 2 - 90, legendY - 4, 16, 3);
  ctx.fillStyle = "#6b7280";
  ctx.font = "11px Helvetica, Arial, sans-serif";
  ctx.fillText("Reach", width / 2 - 70, legendY);

  ctx.strokeStyle = "#ff6b35";
  ctx.lineWidth = 2;
  drawDashedLine(ctx, width / 2 + 10, legendY - 2, width / 2 + 26, legendY - 2);
  ctx.fillStyle = "#6b7280";
  ctx.fillText("Engagement", width / 2 + 32, legendY);

  return canvas.toDataURL("image/png");
}

function renderTrafficMixPng(data: AnalyticsReportData): string {
  const scale = 2;
  const width = 720;
  const height = 320;
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create chart canvas");

  ctx.scale(scale, scale);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#6b7280";
  ctx.font = "600 13px Helvetica, Arial, sans-serif";
  ctx.fillText("Traffic mix", 16, 22);
  ctx.font = "11px Helvetica, Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("Jan 1 – Jan 28", width - 16, 22);
  ctx.textAlign = "left";

  ctx.fillStyle = "#111827";
  ctx.font = "700 28px Helvetica, Arial, sans-serif";
  ctx.fillText(data.engagedTotal, 16, 62);
  const totalW = ctx.measureText(data.engagedTotal).width;
  ctx.fillStyle = "#06a397";
  ctx.font = "600 13px Helvetica, Arial, sans-serif";
  ctx.fillText(`${data.engagedDelta} engaged`, 16 + totalW + 10, 60);

  // Stacked bar
  const barX = 16;
  const barY = 84;
  const barW = width - 32;
  const barH = 44;
  let x = barX;
  const gap = 3;

  data.trafficMix.forEach((item, index) => {
    const usable = barW - gap * (data.trafficMix.length - 1);
    const w = Math.max(4, (item.share / 100) * usable);
    const [r, g, b] = hexToRgb(item.color);
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    const radius = 6;
    roundRect(ctx, x, barY, w, barH, radius);
    ctx.fill();
    x += w + (index < data.trafficMix.length - 1 ? gap : 0);
  });

  // Legend grid
  const startY = 152;
  const colW = (width - 32) / 2;
  data.trafficMix.forEach((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const lx = 16 + col * colW;
    const ly = startY + row * 36;

    const [r, g, b] = hexToRgb(item.color);
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.beginPath();
    ctx.arc(lx + 6, ly, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#6b7280";
    ctx.font = "12px Helvetica, Arial, sans-serif";
    ctx.fillText(item.label, lx + 18, ly + 4);

    ctx.fillStyle = "#111827";
    ctx.font = "600 12px Helvetica, Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`${item.value}  ${item.share}%`, lx + colW - 16, ly + 4);
    ctx.textAlign = "left";
  });

  return canvas.toDataURL("image/png");
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export async function downloadAnalyticsPdf(data: AnalyticsReportData) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 40;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  try {
    const logo = await loadPngAsDataUrl("/white-logo.png");
    const logoHeight = 26;
    const logoWidth = (logo.width / logo.height) * logoHeight;
    doc.addImage(logo.dataUrl, "PNG", margin, y, logoWidth, logoHeight);
    y += logoHeight + 16;
  } catch {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(6, 163, 151);
    doc.text("BRAMSY", margin, y);
    y += 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(17, 24, 39);
  doc.text("Analytics report", margin, y);
  y += 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(107, 114, 128);
  doc.text(`Partnership performance · ${data.period}`, margin, y);
  y += 12;
  doc.text(`Generated ${new Date().toISOString().slice(0, 10)}`, margin, y);
  y += 22;

  // Charts
  const reachPng = renderReachChartPng(data);
  const trafficPng = renderTrafficMixPng(data);
  const chartHeight = (320 / 720) * maxWidth;

  ensureSpace(chartHeight + 12);
  doc.addImage(reachPng, "PNG", margin, y, maxWidth, chartHeight);
  y += chartHeight + 14;

  ensureSpace(chartHeight + 12);
  doc.addImage(trafficPng, "PNG", margin, y, maxWidth, chartHeight);
  y += chartHeight + 20;

  // KPIs
  ensureSpace(28);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(17, 24, 39);
  doc.text("Key metrics", margin, y);
  y += 14;

  const cols = 3;
  const gap = 10;
  const cardW = (maxWidth - gap * (cols - 1)) / cols;
  const cardH = 46;

  data.kpis.forEach((kpi, index) => {
    const col = index % cols;
    if (col === 0) ensureSpace(cardH + 8);

    const x = margin + col * (cardW + gap);
    doc.setDrawColor(229, 231, 235);
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(x, y, cardW, cardH, 6, 6, "FD");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text(kpi.label, x + 10, y + 16);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(17, 24, 39);
    doc.text(kpi.value, x + 10, y + 34);

    if (col === cols - 1) y += cardH + 8;
  });

  if (data.kpis.length % cols !== 0) {
    y += cardH + 8;
  }
  y += 10;

  // Campaigns
  ensureSpace(40);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(17, 24, 39);
  doc.text("Campaign performance", margin, y);
  y += 16;

  const headers = ["Campaign", "Partner", "Status", "Reach", "Engagement"];
  const colWidths = [130, 110, 70, 60, 80];
  let hx = margin;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(107, 114, 128);
  headers.forEach((header, i) => {
    doc.text(header, hx, y);
    hx += colWidths[i]!;
  });
  y += 8;
  doc.setDrawColor(229, 231, 235);
  doc.line(margin, y, margin + maxWidth, y);
  y += 14;

  data.campaigns.forEach((row) => {
    ensureSpace(22);
    const values = [
      row.campaign,
      row.partner,
      row.status === "live" ? "Live" : "Completed",
      row.reach,
      row.engagement,
    ];
    let cx = margin;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(17, 24, 39);
    values.forEach((value, i) => {
      if (i === 2 && row.status === "live") {
        doc.setTextColor(6, 163, 151);
      } else {
        doc.setTextColor(17, 24, 39);
      }
      doc.setFont("helvetica", i === 0 ? "bold" : "normal");
      doc.text(value, cx, y);
      cx += colWidths[i]!;
    });
    y += 18;
  });

  doc.save(`bramsy-analytics-${new Date().toISOString().slice(0, 10)}.pdf`);
}

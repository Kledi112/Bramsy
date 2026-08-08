type OpportunityPdfData = {
  searchId: string;
  category: string;
  match: number;
  audienceFit: number;
  productFit: number;
  businessScaleFit: number;
  digitalPresenceFit: number;
  marketPresence: string;
  audienceProfile: string;
  campaigns: string[];
  scales: string[];
  channels: string[];
  why: string;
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

export async function downloadOpportunityPdf(data: OpportunityPdfData) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 48;
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const addTitle = (text: string) => {
    ensureSpace(28);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(17, 24, 39);
    doc.text(text, margin, y);
    y += 26;
  };

  const addMuted = (text: string) => {
    ensureSpace(18);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(107, 114, 128);
    const lines = doc.splitTextToSize(text, maxWidth);
    doc.text(lines, margin, y);
    y += lines.length * 14 + 6;
  };

  const addSection = (label: string, value: string) => {
    ensureSpace(36);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(107, 114, 128);
    doc.text(label.toUpperCase(), margin, y);
    y += 14;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(17, 24, 39);
    const lines = doc.splitTextToSize(value, maxWidth);
    doc.text(lines, margin, y);
    y += lines.length * 15 + 14;
  };

  // Light-mode brand mark (same asset as BrandLogo in light theme)
  try {
    const logo = await loadPngAsDataUrl("/white-logo.png");
    const logoHeight = 28;
    const logoWidth = (logo.width / logo.height) * logoHeight;
    doc.addImage(logo.dataUrl, "PNG", margin, y, logoWidth, logoHeight);
    y += logoHeight + 18;
  } catch {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(6, 163, 151);
    doc.text("BRAMSY", margin, y);
    y += 18;
  }

  addTitle("Partnership opportunity");
  addMuted("A potential match for your brand");
  addMuted(
    "Bramsy identified this opportunity based on your brand profile, latest partnership request and compatibility signals.",
  );

  addSection("Search ID", `#${data.searchId}`);
  addSection("Category", data.category);
  addSection("Overall match", `${data.match}%`);
  addSection(
    "Match breakdown",
    [
      `Audience fit ${data.audienceFit}%`,
      `Product fit ${data.productFit}%`,
      `Business scale fit ${data.businessScaleFit}%`,
      `Digital presence fit ${data.digitalPresenceFit}%`,
    ].join("\n"),
  );
  addSection("Market presence", data.marketPresence);
  addSection("Audience profile", data.audienceProfile);
  addSection(
    "Campaigns they are open to",
    data.campaigns.map((campaign) => `• ${campaign}`).join("\n"),
  );
  addSection(
    "Partnership scale",
    data.scales.map((scale) => `• ${scale}`).join("\n"),
  );
  addSection(
    "Activation channels",
    data.channels.map((channel) => `• ${channel}`).join("\n"),
  );
  addSection("Why this opportunity was identified", data.why);

  const safeName = data.category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  doc.save(`bramsy-opportunity-${safeName}.pdf`);
}

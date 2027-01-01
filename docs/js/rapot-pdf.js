// Keep rendering local. Only the selected report is cloned at laptop width.
function loadLibrary(file, ready) {
  if (ready()) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = new URL("./vendor/" + file, import.meta.url).href;
    script.onload = () => ready() ? resolve() : reject(new Error(file));
    script.onerror = () => reject(new Error(file));
    document.head.append(script);
  });
}

function pageBreaks(paper, pageRatio) {
  const rect = paper.getBoundingClientRect();
  const height = rect.height;
  const capacity = rect.width * pageRatio;
  // A slightly taller report can still fit on one sheet without splitting signatures.
  if (height <= capacity * 1.12) return [0, 1];
  // Fill available space with individual assessment cards, keeping each heading with its text.
  const points = [];
  for (const block of paper.querySelectorAll(
    ":scope > *, .score-table tbody tr, .surat-list li, .cahaya-card"
  )) {
    const box = block.getBoundingClientRect();
    if (!box.height || block.matches(".section-title,.section-caption,thead,.signature-area")) continue;
    points.push(Math.ceil(box.bottom - rect.top));
  }
  const ends = [0];
  while (height - ends.at(-1) > capacity) {
    const start = ends.at(-1);
    const candidates = points.filter(y => y > start && y <= start + capacity);
    // For an unusually long note, fall back to a line boundary.
    let next = Math.max(0, ...candidates);
    if (!next) {
      const range = document.createRange();
      range.selectNodeContents(paper);
      next = Math.floor(start + capacity);
      for (const line of range.getClientRects()) {
        if (line.height < 40 && line.top - rect.top < next && line.bottom - rect.top > next)
          next = Math.floor(line.top - rect.top);
      }
    }
    ends.push(next > start ? next : Math.floor(start + capacity));
  }
  return [...ends, height].map(y => y / height);
}

export async function unduhRaport(reports, title, progress) {
  await Promise.all([
    loadLibrary("html2canvas.min.js", () => window.html2canvas),
    loadLibrary("jspdf.umd.min.js", () => window.jspdf?.jsPDF),
    document.fonts.ready
  ]);
  const pdf = new window.jspdf.jsPDF({ unit:"mm", format:"a4", orientation:"portrait", compress:true });
  pdf.setProperties({ title });
  const width = 194, height = 281;
  for (const [index, { paper }] of reports.entries()) {
    progress(`Menyiapkan PDF ${index + 1} dari ${reports.length}…`);
    let breaks;
    const canvas = await window.html2canvas(paper, {
      scale:2, windowWidth:1280, windowHeight:1000, scrollX:0, scrollY:0,
      backgroundColor:"#fff", logging:false,
      ignoreElements: node => node.matches(".report-paper") && node !== paper,
      onclone: async (doc, copy) => {
        doc.getElementById("loadingOverlay").style.display = "none";
        doc.defaultView.frameElement.style.setProperty("width","1280px","important");
        copy.style.setProperty("width", "980px", "important");
        copy.querySelectorAll(".cahaya-grid-fix,.cahaya-fluid-fix,.cahaya-wrap-fix").forEach(node =>
          node.classList.remove("cahaya-grid-fix","cahaya-fluid-fix","cahaya-wrap-fix"));
        const desktop = doc.createElement("style");
        desktop.textContent = `#reportList .identity-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:1px!important}
          #reportList .summary-grid{grid-template-columns:1.65fr 1fr 1fr!important;gap:12px!important}
          #reportList .report-head{grid-template-columns:300px 1fr!important;align-items:center!important;gap:18px!important}
          #reportList .cahaya-grid{grid-template-columns:minmax(0,1fr)!important;gap:7px!important}`;
        doc.head.append(desktop);
        await doc.fonts.ready;
        await Promise.all([...copy.querySelectorAll("img")].map(img => img.decode()));
        breaks = pageBreaks(copy, height / width);
      }
    });
    const sheet = document.createElement("canvas");
    sheet.width = canvas.width;
    for (let i = 1; i < breaks.length; i++) {
      const top = Math.round(canvas.height * breaks[i - 1]);
      sheet.height = Math.round(canvas.height * breaks[i]) - top;
      sheet.getContext("2d").drawImage(canvas, 0, -top);
      if (index || i > 1) pdf.addPage();
      const w = Math.min(width, height * sheet.width / sheet.height);
      pdf.addImage(sheet.toDataURL("image/jpeg", .96), "JPEG", (210 - w) / 2, 8, w, w * sheet.height / sheet.width);
    }
    canvas.width = sheet.width = 0;
  }
  pdf.save(title + ".pdf");
}

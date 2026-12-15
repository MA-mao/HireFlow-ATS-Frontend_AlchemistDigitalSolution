// Uploaded resumes are kept in IndexedDB, localStorage is too small for them.
const DB_NAME = "hireflow-files";
const STORE = "resumes";

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run(mode, action) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = action(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
  });
}

export const saveFile = (key, blob) => run("readwrite", (store) => store.put(blob, key));
export const readFile = (key) => run("readonly", (store) => store.get(key));

// Builds a one page PDF so that seeded candidates have a resume to preview.
export function sampleResume(application, jobTitle) {
  const clean = (text) => String(text).replace(/[^\x20-\x7E]/g, "").replace(/([\\()])/g, "\\$1");
  const lines = [
    [22, application.name],
    [11, `${application.email}   ${application.phone}`],
    [11, application.portfolio],
    [14, "Summary"],
    [11, `Applying for the ${jobTitle} position.`],
    [11, application.coverNote.slice(0, 90)],
    [14, "Experience"],
    [11, "Three years building and shipping products with cross functional teams."],
    [14, "Education"],
    [11, "Bachelor's degree, Computer Science."],
    [9, "Sample resume generated for demo data."],
  ];
  let y = 780;
  const content = lines
    .map(([size, text]) => {
      y -= size > 11 ? 38 : 20;
      return `BT /F1 ${size} Tf 56 ${y} Td (${clean(text)}) Tj ET`;
    })
    .join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((body, index) => {
    const offset = pdf.length;
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
    return offset;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: "application/pdf" });
}

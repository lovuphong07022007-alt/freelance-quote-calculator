let items = [
  { name: "Thiết kế Landing Page chuẩn mobile (HTML/CSS/JS)", qty: 1, price: 800000 },
  { name: "Làm sạch & chuẩn hóa file dữ liệu khách hàng (CSV/Excel)", qty: 1, price: 300000 },
  { name: "Triển khai miễn phí lên GitHub Pages & hướng dẫn sử dụng", qty: 1, price: 150000 },
];

const els = {
  senderName: document.getElementById("senderName"),
  senderContact: document.getElementById("senderContact"),
  clientName: document.getElementById("clientName"),
  projectTitle: document.getElementById("projectTitle"),
  currency: document.getElementById("currency"),
  validDays: document.getElementById("validDays"),
  discountPct: document.getElementById("discountPct"),
  taxPct: document.getElementById("taxPct"),
  notes: document.getElementById("notes"),
  itemsEditor: document.getElementById("itemsEditor"),
  addItemBtn: document.getElementById("addItemBtn"),
  copyTextBtn: document.getElementById("copyTextBtn"),
  printBtn: document.getElementById("printBtn"),
  previewProject: document.getElementById("previewProject"),
  previewClient: document.getElementById("previewClient"),
  previewSender: document.getElementById("previewSender"),
  previewContact: document.getElementById("previewContact"),
  previewDate: document.getElementById("previewDate"),
  previewRows: document.getElementById("previewRows"),
  subtotalVal: document.getElementById("subtotalVal"),
  discountRow: document.getElementById("discountRow"),
  discountVal: document.getElementById("discountVal"),
  taxRow: document.getElementById("taxRow"),
  taxVal: document.getElementById("taxVal"),
  totalVal: document.getElementById("totalVal"),
  previewNotes: document.getElementById("previewNotes"),
  previewValidity: document.getElementById("previewValidity"),
};

function formatMoney(amount, currency) {
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
  }
  return new Intl.NumberFormat("vi-VN").format(Math.round(amount)) + "đ";
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderEditor() {
  els.itemsEditor.innerHTML = "";
  items.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "item-row";
    row.innerHTML = `
      <input type="text" value="${escapeHtml(item.name)}" placeholder="Tên hạng mục" data-field="name" data-idx="${index}" />
      <input type="number" min="1" value="${item.qty}" placeholder="SL" data-field="qty" data-idx="${index}" />
      <input type="number" min="0" step="1000" value="${item.price}" placeholder="Đơn giá" data-field="price" data-idx="${index}" />
      <button type="button" class="remove-btn" data-remove="${index}" title="Xóa">×</button>
    `;
    els.itemsEditor.appendChild(row);
  });
}

function calculateTotals() {
  const subtotal = items.reduce((sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0), 0);
  const discountPct = Math.max(0, Math.min(100, Number(els.discountPct.value) || 0));
  const taxPct = Math.max(0, Math.min(50, Number(els.taxPct.value) || 0));
  const discount = subtotal * (discountPct / 100);
  const afterDiscount = subtotal - discount;
  const tax = afterDiscount * (taxPct / 100);
  const total = afterDiscount + tax;
  return { subtotal, discountPct, discount, taxPct, tax, total };
}

function renderPreview() {
  const currency = els.currency.value;
  const { subtotal, discountPct, discount, taxPct, tax, total } = calculateTotals();
  const today = new Date().toLocaleDateString("vi-VN");

  els.previewProject.textContent = els.projectTitle.value.trim() || "Báo giá dự án";
  els.previewClient.textContent = els.clientName.value.trim() || "Khách hàng";
  els.previewSender.textContent = els.senderName.value.trim() || "Freelancer";
  els.previewContact.textContent = els.senderContact.value.trim();
  els.previewDate.textContent = `Ngày lập: ${today}`;

  els.previewRows.innerHTML = items
    .map((item) => {
      const lineTotal = (Number(item.qty) || 0) * (Number(item.price) || 0);
      return `<tr>
        <td>${escapeHtml(item.name || "Hạng mục")}</td>
        <td class="num">${Number(item.qty) || 0}</td>
        <td class="num">${formatMoney(Number(item.price) || 0, currency)}</td>
        <td class="num"><strong>${formatMoney(lineTotal, currency)}</strong></td>
      </tr>`;
    })
    .join("");

  els.subtotalVal.textContent = formatMoney(subtotal, currency);
  els.discountRow.style.display = discountPct > 0 ? "flex" : "none";
  els.discountVal.textContent = `-${formatMoney(discount, currency)} (${discountPct}%)`;
  els.taxRow.style.display = taxPct > 0 ? "flex" : "none";
  els.taxVal.textContent = `+${formatMoney(tax, currency)} (${taxPct}%)`;
  els.totalVal.textContent = formatMoney(total, currency);

  els.previewNotes.textContent = els.notes.value.trim();
  els.previewValidity.textContent = `Báo giá có hiệu lực trong ${Math.max(1, Number(els.validDays.value) || 7)} ngày kể từ ${today}.`;
}

function buildPlainTextQuote() {
  const currency = els.currency.value;
  const { subtotal, discountPct, discount, taxPct, tax, total } = calculateTotals();
  const lines = [
    `BÁO GIÁ DỰ ÁN: ${els.projectTitle.value.trim()}`,
    `Khách hàng: ${els.clientName.value.trim()}`,
    `Người gửi: ${els.senderName.value.trim()} (${els.senderContact.value.trim()})`,
    "",
    "Chi tiết hạng mục:",
    ...items.map((it, i) => {
      const amt = (Number(it.qty) || 0) * (Number(it.price) || 0);
      return `${i + 1}. ${it.name} (x${it.qty}) — ${formatMoney(amt, currency)}`;
    }),
    "",
    `Tạm tính: ${formatMoney(subtotal, currency)}`,
  ];
  if (discountPct > 0) lines.push(`Giảm giá (${discountPct}%): -${formatMoney(discount, currency)}`);
  if (taxPct > 0) lines.push(`Thuế/Phí (${taxPct}%): +${formatMoney(tax, currency)}`);
  lines.push(`TỔNG CỘNG: ${formatMoney(total, currency)}`);
  if (els.notes.value.trim()) lines.push("", `Ghi chú: ${els.notes.value.trim()}`);
  return lines.join("\n");
}

els.itemsEditor.addEventListener("input", (e) => {
  const idx = Number(e.target.dataset.idx);
  const field = e.target.dataset.field;
  if (Number.isNaN(idx) || !field) return;
  items[idx][field] = field === "name" ? e.target.value : Number(e.target.value);
  renderPreview();
});

els.itemsEditor.addEventListener("click", (e) => {
  if (e.target.dataset.remove === undefined) return;
  const idx = Number(e.target.dataset.remove);
  if (items.length > 1) {
    items.splice(idx, 1);
    renderEditor();
    renderPreview();
  }
});

els.addItemBtn.addEventListener("click", () => {
  items.push({ name: "Hạng mục mới", qty: 1, price: 200000 });
  renderEditor();
  renderPreview();
});

[
  els.senderName,
  els.senderContact,
  els.clientName,
  els.projectTitle,
  els.currency,
  els.validDays,
  els.discountPct,
  els.taxPct,
  els.notes,
].forEach((input) => input.addEventListener("input", renderPreview));

els.copyTextBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(buildPlainTextQuote());
    els.copyTextBtn.textContent = "Đã sao chép ✓";
    setTimeout(() => (els.copyTextBtn.textContent = "Sao chép tin nhắn"), 1800);
  } catch {
    els.copyTextBtn.textContent = "Không thể truy cập clipboard";
  }
});

els.printBtn.addEventListener("click", () => window.print());

renderEditor();
renderPreview();

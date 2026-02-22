import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { User } from "./types";

export type ExportPeriod = "all" | "daily" | "weekly" | "monthly";

function filterByPeriod(users: User[], period: ExportPeriod): User[] {
  if (period === "all") return users;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  return users.filter((u) => {
    const created = u.createdAt ? new Date(u.createdAt) : null;
    if (!created) return false;

    switch (period) {
      case "daily": {
        const createdDate = new Date(created.getFullYear(), created.getMonth(), created.getDate());
        return createdDate.getTime() === today.getTime();
      }
      case "weekly": {
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        return created >= weekAgo && created <= now;
      }
      case "monthly": {
        const monthAgo = new Date(today);
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        return created >= monthAgo && created <= now;
      }
      default:
        return true;
    }
  });
}

function userToRow(u: User): Record<string, string> {
  return {
    Name: u.name,
    Email: u.email,
    "Mobile no": u.mobile ?? "",
    "Alternate mobile no": u.alternateMobile ?? "",
    Address: u.address ?? "",
    "Preferred category": u.preferredCategory ?? "",
    "Verified (artist only)": u.verifiedArtist ? "Yes" : "",
    "Created at": u.createdAt ? new Date(u.createdAt).toLocaleString() : "",
  };
}

export function exportToExcel(
  collectors: User[],
  artists: User[],
  period: ExportPeriod
): void {
  const filteredCollectors = filterByPeriod(collectors, period);
  const filteredArtists = filterByPeriod(artists, period);

  const wb = XLSX.utils.book_new();

  const cols = [
    "Name",
    "Email",
    "Mobile no",
    "Alternate mobile no",
    "Address",
    "Preferred category",
    "Verified (artist only)",
    "Created at",
  ];

  const collectorData = [
    cols,
    ...filteredCollectors.map((u) =>
      cols.map((c) => userToRow(u)[c as keyof typeof userToRow] ?? "")
    ),
  ];
  const artistData = [
    cols,
    ...filteredArtists.map((u) =>
      cols.map((c) => userToRow(u)[c as keyof typeof userToRow] ?? "")
    ),
  ];

  const wsCollectors = XLSX.utils.aoa_to_sheet(collectorData);
  const wsArtists = XLSX.utils.aoa_to_sheet(artistData);

  XLSX.utils.book_append_sheet(wb, wsCollectors, "Collectors");
  XLSX.utils.book_append_sheet(wb, wsArtists, "Artists");

  const suffix =
    period === "all"
      ? "all"
      : period === "daily"
        ? "daily"
        : period === "weekly"
          ? "weekly"
          : "monthly";
  const filename = `account-data-${suffix}-${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, filename);
}

export function exportToPdf(
  collectors: User[],
  artists: User[],
  period: ExportPeriod
): void {
  const filteredCollectors = filterByPeriod(collectors, period);
  const filteredArtists = filterByPeriod(artists, period);

  const doc = new jsPDF();
  const suffix =
    period === "all"
      ? "All"
      : period === "daily"
        ? "Daily"
        : period === "weekly"
          ? "Weekly"
          : "Monthly";

  doc.setFontSize(16);
  doc.text(`Account Data - ${suffix} Export`, 14, 20);

  const cols = [
    "Name",
    "Email",
    "Mobile",
    "Alt Mobile",
    "Address",
    "Category",
    "Created",
  ];

  let y = 32;

  // Collectors table
  doc.setFontSize(12);
  doc.text("Collectors", 14, y);
  y += 6;

  const collectorRows = filteredCollectors.map((u) => [
    u.name,
    u.email,
    u.mobile ?? "-",
    u.alternateMobile ?? "-",
    (u.address ?? "-").slice(0, 25),
    u.preferredCategory ?? "-",
    u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-",
  ]);

  if (collectorRows.length > 0) {
    autoTable(doc, {
      startY: y,
      head: [cols],
      body: collectorRows,
      theme: "grid",
      styles: { fontSize: 8 },
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;
  } else {
    doc.setFontSize(10);
    doc.text("No collectors in this period.", 14, y);
    y += 15;
  }

  // Artists table
  if (y > 250) {
    doc.addPage();
    y = 20;
  }

  doc.setFontSize(12);
  doc.text("Artists", 14, y);
  y += 6;

  const artistRows = filteredArtists.map((u) => [
    u.name,
    u.email,
    u.mobile ?? "-",
    u.alternateMobile ?? "-",
    (u.address ?? "-").slice(0, 25),
    u.preferredCategory ?? "-",
    u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-",
  ]);

  if (artistRows.length > 0) {
    autoTable(doc, {
      startY: y,
      head: [cols],
      body: artistRows,
      theme: "grid",
      styles: { fontSize: 8 },
    });
  } else {
    doc.setFontSize(10);
    doc.text("No artists in this period.", 14, y);
  }

  const filename = `account-data-${suffix.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
}

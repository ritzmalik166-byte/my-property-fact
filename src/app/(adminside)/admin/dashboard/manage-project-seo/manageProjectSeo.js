"use client";

import axios from "axios";
import { useMemo, useRef, useState } from "react";
import { Alert, Badge, Button, Form, Spinner, Table } from "react-bootstrap";
import * as XLSX from "xlsx";
import { toast } from "../../_lib/adminToast";
import DashboardHeader from "../common-model/dashboardHeader";

const API = `${process.env.NEXT_PUBLIC_API_URL}admin/project-seo`;
const REQ = { withCredentials: true, headers: { "Content-Type": "application/json" } };

const STATUS_VARIANT = {
  WILL_UPDATE: "primary",
  UPDATED: "success",
  UNCHANGED: "secondary",
  NOT_FOUND: "danger",
  INVALID: "danger",
  DUPLICATE: "warning",
};
const STATUS_LABEL = {
  WILL_UPDATE: "Will update",
  UPDATED: "Updated",
  UNCHANGED: "No change",
  NOT_FOUND: "Not found",
  INVALID: "Invalid",
  DUPLICATE: "Duplicate",
};

/** Header names accepted in the sheet (case-insensitive). Mirrors the backend. */
const SLUG_HEADERS = ["slug", "slug url", "slugurl", "page url", "url", "property url", "project url", "link"];

const norm = (h) => String(h ?? "").trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
const findCol = (header, names) => {
  for (const n of names) {
    const i = header.findIndex((h) => norm(h) === n);
    if (i >= 0) return i;
  }
  return -1;
};

const decode = (v) =>
  String(v ?? "")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
const findPrefix = (header, prefix) => header.findIndex((h) => norm(h).startsWith(prefix));

function rowsFromTable(table) {
  if (!table.length) throw new Error("The file is empty");
  // The header row may sit below a few title rows (e.g. Semrush exports).
  const headerRow = table.slice(0, 20).findIndex((r) => findCol(r, SLUG_HEADERS) >= 0);
  if (headerRow < 0) throw new Error('No header row with a "Slug" / "Page URL" column in the first 20 rows');
  const header = table[headerRow];
  const s = findCol(header, SLUG_HEADERS);
  let t = findPrefix(header, "new meta title");
  if (t < 0) t = findCol(header, ["meta title", "metatitle"]);
  let d = findPrefix(header, "new meta description");
  if (d < 0) d = findCol(header, ["meta description", "metadescription"]);
  if (t < 0 && d < 0) throw new Error('No "Meta Title" / "Meta Description" column found');
  const warnings = [];
  if (t < 0) warnings.push('No "Meta Title" column: titles will stay unchanged.');
  if (d < 0) warnings.push('No "Meta Description" column: descriptions will stay unchanged.');
  const cell = (line, i) => (i < 0 ? "" : decode(line[i]));
  const rows = table
    .slice(headerRow + 1)
    .map((line) => ({ slug: cell(line, s), metaTitle: cell(line, t), metaDescription: cell(line, d) }))
    .filter((r) => r.slug || r.metaTitle || r.metaDescription);
  return { rows, warnings };
}

const apiError = (e, fallback) =>
  e?.response?.data?.message || e?.response?.data?.error || fallback;

export default function ManageProjectSeo() {
  const [sheetUrl, setSheetUrl] = useState("");
  const [rows, setRows] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const [source, setSource] = useState("");
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState("");
  const [filter, setFilter] = useState("ALL");
  const fileRef = useRef(null);

  const loadRows = async (parsed, label) => {
    setRows(parsed.rows);
    setWarnings(parsed.warnings || []);
    setSource(label);
    setPreview(null);
    setFilter("ALL");
    if (!parsed.rows.length) {
      toast.error("No data rows found below the header row.");
      return;
    }
    await runPreview(parsed.rows);
  };

  const runPreview = async (data = rows) => {
    setBusy("preview");
    try {
      const res = await axios.post(`${API}/bulk-update`, { rows: data, dryRun: true }, REQ);
      setPreview(res.data);
    } catch (e) {
      toast.error(apiError(e, "Could not check the rows. Please try again."));
    } finally {
      setBusy("");
    }
  };

  const readSheet = async () => {
    if (!sheetUrl.trim()) return toast.error("Paste a Google Sheets link first.");
    setBusy("sheet");
    try {
      const res = await axios.post(`${API}/read-sheet`, { sheetUrl: sheetUrl.trim() }, REQ);
      setBusy("");
      await loadRows(res.data, "Google Sheet");
    } catch (e) {
      setBusy("");
      toast.error(apiError(e, "Could not read the sheet."));
    }
  };

  const readFile = async (file) => {
    if (!file) return;
    setBusy("file");
    try {
      const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const table = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "", raw: false });
      const parsed = rowsFromTable(table);
      setBusy("");
      await loadRows(parsed, file.name);
    } catch (e) {
      setBusy("");
      toast.error(e?.message || "Could not read that file.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const apply = async () => {
    if (!preview?.changed) return;
    if (!window.confirm(`Update the meta title / description of ${preview.changed} pages?`)) return;
    setBusy("apply");
    try {
      const res = await axios.post(`${API}/bulk-update`, { rows, dryRun: false }, REQ);
      setPreview(res.data);
      toast.success(`${res.data.changed} pages updated.`);
    } catch (e) {
      toast.error(apiError(e, "The update failed. Nothing was saved."));
    } finally {
      setBusy("");
    }
  };

  const downloadCurrent = async () => {
    setBusy("export");
    try {
      const res = await axios.get(`${API}/export`, { withCredentials: true });
      const data = (res.data || []).map((r) => ({
        Slug: r.slug || "",
        "Project Name": r.projectName || "",
        "Meta Title": r.metaTitle || "",
        "Meta Description": r.metaDescription || "",
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      ws["!cols"] = [{ wch: 45 }, { wch: 35 }, { wch: 70 }, { wch: 100 }];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Meta titles");
      XLSX.writeFile(wb, `property-meta-titles-${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (e) {
      toast.error(apiError(e, "Could not download the current data."));
    } finally {
      setBusy("");
    }
  };

  const shown = useMemo(() => {
    const list = preview?.results || [];
    if (filter === "ALL") return list;
    if (filter === "CHANGES") return list.filter((r) => r.status === "WILL_UPDATE" || r.status === "UPDATED");
    if (filter === "PROBLEMS") return list.filter((r) => ["NOT_FOUND", "INVALID", "DUPLICATE"].includes(r.status));
    return list.filter((r) => r.status === "UNCHANGED");
  }, [preview, filter]);

  const applied = preview && !preview.dryRun;

  return (
    <div className="container-fluid">
      <DashboardHeader
        heading="Bulk Meta Titles & Descriptions"
        buttonName={busy === "export" ? "Downloading…" : "Download current data"}
        functionName={downloadCurrent}
      />

      <div className="card p-4 mb-4">
        <h5 className="mb-2">1. Prepare the sheet</h5>
        <p className="text-muted mb-0">
          The first row must have these column names: <b>Slug</b> (or <b>URL</b>), <b>Meta Title</b>,{" "}
          <b>Meta Description</b>. Paste the full page link: property pages (<code>/eldeco-7-peaks</code>), blogs
          (<code>/blog/…</code>), builder pages (<code>/builder/…</code>) and city pages
          (<code>/city/…</code>) are all recognised from the link. A bare slug is treated as a property page. Leave a title or description cell empty to keep the current one. Use{" "}
          <b>Download current data</b> above to get every property with its current values as a starting
          sheet.
        </p>
      </div>

      <div className="card p-4 mb-4">
        <h5 className="mb-3">2. Load the sheet</h5>
        <Form.Label>Google Sheets link</Form.Label>
        <div className="d-flex gap-2 flex-wrap mb-1">
          <Form.Control
            style={{ flex: "1 1 420px" }}
            placeholder="https://docs.google.com/spreadsheets/d/…"
            value={sheetUrl}
            onChange={(e) => setSheetUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && readSheet()}
          />
          <Button onClick={readSheet} disabled={!!busy}>
            {busy === "sheet" ? <Spinner size="sm" /> : "Read sheet"}
          </Button>
        </div>
        <Form.Text muted>
          Share the sheet as “Anyone with the link can view”. The tab in the link is the one that is read.
        </Form.Text>
        <div className="my-3 text-muted">or</div>
        <div className="d-flex gap-2 align-items-center flex-wrap">
          <Form.Control
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            style={{ maxWidth: 420 }}
            onChange={(e) => readFile(e.target.files?.[0])}
            disabled={!!busy}
          />
          {busy === "file" && <Spinner size="sm" />}
        </div>
        <Form.Text muted>Excel (.xlsx, .xls) or CSV. The first tab is read.</Form.Text>
      </div>

      {(busy === "preview" || preview) && (
        <div className="card p-4 mb-4">
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-3">
            <div>
              <h5 className="mb-1">3. {applied ? "Result" : "Review and apply"}</h5>
              <div className="text-muted">
                {source} · {rows.length} rows
              </div>
            </div>
            {!applied && (
              <Button variant="success" onClick={apply} disabled={!!busy || !preview?.changed}>
                {busy === "apply" ? <Spinner size="sm" /> : `Apply ${preview?.changed || 0} changes`}
              </Button>
            )}
            {applied && (
              <Button variant="outline-secondary" onClick={() => runPreview()} disabled={!!busy}>
                Check again
              </Button>
            )}
          </div>

          {warnings.map((w) => (
            <Alert key={w} variant="warning" className="py-2">
              {w}
            </Alert>
          ))}

          {busy === "preview" && !preview ? (
            <Spinner />
          ) : (
            preview && (
              <>
                <div className="d-flex gap-2 flex-wrap mb-3">
                  {[
                    ["ALL", `All (${preview.total})`],
                    ["CHANGES", `${applied ? "Updated" : "Will update"} (${preview.changed})`],
                    ["UNCHANGED", `No change (${preview.unchanged})`],
                    ["PROBLEMS", `Problems (${preview.failed})`],
                  ].map(([key, label]) => (
                    <Button
                      key={key}
                      size="sm"
                      variant={filter === key ? "dark" : "outline-dark"}
                      onClick={() => setFilter(key)}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
                {preview.failed > 0 && !applied && (
                  <Alert variant="info" className="py-2">
                    Rows with problems are skipped. Everything else is applied.
                  </Alert>
                )}
                <div style={{ maxHeight: 560, overflow: "auto" }}>
                  <Table bordered size="sm" className="align-middle mb-0">
                    <thead className="table-light" style={{ position: "sticky", top: 0 }}>
                      <tr>
                        <th style={{ width: 60 }}>Row</th>
                        <th style={{ width: 90 }}>Page type</th>
                        <th style={{ width: 220 }}>Page</th>
                        <th style={{ width: 110 }}>Status</th>
                        <th>Meta title</th>
                        <th>Meta description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shown.map((r) => (
                        <tr key={`${r.rowNumber}-${r.pageType}-${r.slug}`}>
                          <td>{r.rowNumber}</td>
                          <td>{r.pageType || "—"}</td>
                          <td style={{ wordBreak: "break-all" }}>{r.path || r.slug || "—"}</td>
                          <td>
                            <Badge bg={STATUS_VARIANT[r.status] || "secondary"}>
                              {STATUS_LABEL[r.status] || r.status}
                            </Badge>
                            {r.message && r.status !== "UNCHANGED" && (
                              <div className="small text-muted mt-1">{r.message}</div>
                            )}
                          </td>
                          <td>
                            <Diff before={r.oldMetaTitle} after={r.newMetaTitle} />
                          </td>
                          <td>
                            <Diff before={r.oldMetaDescription} after={r.newMetaDescription} />
                          </td>
                        </tr>
                      ))}
                      {!shown.length && (
                        <tr>
                          <td colSpan={6} className="text-center text-muted py-4">
                            Nothing to show.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </div>
              </>
            )
          )}
        </div>
      )}
    </div>
  );
}

function Diff({ before, after }) {
  if (after == null && before == null) return <span className="text-muted">—</span>;
  if ((before || "") === (after || "")) return <span className="small">{after}</span>;
  return (
    <div className="small">
      {before && (
        <div className="text-danger" style={{ textDecoration: "line-through" }}>
          {before}
        </div>
      )}
      <div className="text-success">
        {after} <span className="text-muted">({(after || "").length} chars)</span>
      </div>
    </div>
  );
}

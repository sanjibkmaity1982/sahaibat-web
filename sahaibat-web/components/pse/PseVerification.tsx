// SERVER COMPONENT. A one-click way for partners and regulators to see
// SahAIbat's PSE Lingkup Privat registration. The official registry
// (pse.komdigi.go.id/pse) has no shareable link to a single result, so this
// page runs the same public search server-side and shows what it returns,
// with a link to verify on the official site. It is SahAIbat-branded and says
// plainly that it is not a government page.

import type { Metadata } from "next";
import "@/components/redesign/redesign.css";
import "@/components/legal/legal.css";
import "./pse.css";
import { SiteHeader, footer } from "@/components/legal/LegalPage";

type Lang = "en" | "id";

const BASE = "https://www.sahaibat.com";
const REGISTRY_URL = "https://pse.komdigi.go.id/pse";
const REGISTRY_API = "https://pse.komdigi.go.id/api/v1/tdpse/tdpse-list";
// SahAIbat's NIB; searching it on the registry returns our record.
const KEYWORD = "1202260248509";
// How often the registry is re-checked, in seconds.
const REVALIDATE = 600;

type RegistryRow = {
  nama_se: string;
  domain: string;
  pse_name: string;
  is_domestik: boolean;
  status: string;
  nomor_tdpse: string;
  tanggal_terdaftar: string;
};

type Lookup = { ok: true; records: RegistryRow[]; checkedAt: Date } | { ok: false; checkedAt: Date };

async function lookup(): Promise<Lookup> {
  const checkedAt = new Date();
  try {
    const r = await fetch(REGISTRY_API, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ keyword: KEYWORD, length: 10, sort_by: [], start: 0 }),
      signal: AbortSignal.timeout(15000),
      next: { revalidate: REVALIDATE },
    });
    if (!r.ok) return { ok: false, checkedAt };
    const j = await r.json();
    const rows: RegistryRow[] = Array.isArray(j?.data?.data) ? j.data.data : [];
    return { ok: true, records: rows, checkedAt };
  } catch {
    return { ok: false, checkedAt };
  }
}

const T = {
  kicker: { id: "Kepatuhan", en: "Compliance" },
  title: { id: "Verifikasi Pendaftaran PSE Lingkup Privat", en: "PSE Lingkup Privat Registration Verification" },
  lead: {
    id: "Data di bawah diambil langsung dari registri publik PSE Kementerian Komunikasi dan Digital (Komdigi). Halaman ini memeriksa ulang registri secara berkala.",
    en: "The details below are pulled directly from the public PSE registry of Indonesia's Ministry of Communication and Digital Affairs (Komdigi). This page re-checks the registry regularly.",
  },
  status: { id: "Status pendaftaran", en: "Registration status" },
  registered: { id: "Terdaftar", en: "Terdaftar (Registered)" },
  notFound: { id: "Tidak ditemukan", en: "Not found" },
  unavailable: { id: "Tidak dapat diperiksa", en: "Could not be checked" },
  errorMsg: {
    id: "Registri Komdigi tidak merespons saat pemeriksaan terakhir. Silakan verifikasi langsung di situs resmi melalui tombol di bawah.",
    en: "The Komdigi registry did not respond at the last check. Please verify directly on the official site using the button below.",
  },
  checked: { id: "Diperiksa langsung dari registri Komdigi pada", en: "Checked directly against the Komdigi registry on" },
  official: { id: "Verifikasi di situs resmi Komdigi ↗", en: "Verify on the official Komdigi site ↗" },
  howTitle: { id: "Cara memverifikasi sendiri di situs resmi", en: "To verify it yourself on the official site" },
  how: {
    id: [
      "Buka pse.komdigi.go.id/pse.",
      `Ketik ${KEYWORD} atau nomor TDPSE di kolom "Kata Kunci".`,
      "Hasilnya menampilkan SahAIbat Health (app.sahaibat.com) dengan status Terdaftar.",
    ],
    en: [
      "Open pse.komdigi.go.id/pse.",
      `Type ${KEYWORD} or the TDPSE number into the "Kata Kunci" (keyword) field.`,
      "The result shows SahAIbat Health (app.sahaibat.com) with status Terdaftar (Registered).",
    ],
  },
  disclaimer: {
    id: "Halaman ini dikelola oleh SahAIbat dan bukan situs pemerintah. Sumber data: registri publik PSE Lingkup Privat, Komdigi.",
    en: "This page is run by SahAIbat and is not a government website. Data source: Komdigi's public PSE Lingkup Privat registry.",
  },
  labels: {
    nama_se: { id: "Sistem Elektronik", en: "Electronic System" },
    domain: { id: "Domain", en: "Domain" },
    pse_name: { id: "PSE", en: "PSE" },
    jenis: { id: "Jenis", en: "Type" },
    nomor_tdpse: { id: "Nomor TDPSE", en: "TDPSE Number" },
    tanggal: { id: "Tanggal Terdaftar", en: "Registration Date" },
    keyword: { id: "Kata kunci pencarian (NIB)", en: "Search keyword (NIB)" },
  },
  meta: {
    id: {
      title: "Verifikasi Pendaftaran PSE | SahAIbat",
      description: "Status pendaftaran PSE Lingkup Privat SahAIbat Health, diambil langsung dari registri publik Komdigi.",
    },
    en: {
      title: "PSE Registration Verification | SahAIbat",
      description: "SahAIbat Health's PSE Lingkup Privat registration status, pulled directly from Komdigi's public registry.",
    },
  },
};

const LOCALE: Record<Lang, string> = { id: "id-ID", en: "en-GB" };

function fmtDate(d: string, l: Lang) {
  const [y, m, dd] = d.split("-").map(Number);
  if (!y || !m || !dd) return d;
  return new Date(Date.UTC(y, m - 1, dd)).toLocaleDateString(LOCALE[l], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

function fmtChecked(d: Date, l: Lang) {
  return d.toLocaleString(LOCALE[l], { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" }) + " WIB";
}

export function pseMetadata(l: Lang): Metadata {
  const c = T.meta[l];
  const url = `${BASE}${l === "en" ? "/en" : ""}/pse-verification`;
  return {
    metadataBase: new URL(BASE),
    title: c.title,
    description: c.description,
    // A verification page for people we send the link to, not a search landing page.
    robots: { index: false, follow: true },
    alternates: {
      canonical: url,
      languages: { en: `${BASE}/en/pse-verification`, "id-ID": `${BASE}/pse-verification`, "x-default": `${BASE}/pse-verification` },
    },
  };
}

export async function PseVerification({ lang: l }: { lang: Lang }) {
  const res = await lookup();
  const r = res.ok ? res.records[0] : undefined;
  const L = T.labels;

  let pill: { cls: string; text: string };
  if (!res.ok) pill = { cls: "err", text: T.unavailable[l] };
  else if (!r) pill = { cls: "err", text: T.notFound[l] };
  else if (r.status === "Terdaftar") pill = { cls: "ok", text: T.registered[l] };
  else pill = { cls: "err", text: r.status };

  const rows: [string, string][] = r
    ? [
        [L.nama_se[l], r.nama_se],
        [L.domain[l], r.domain],
        [L.pse_name[l], r.pse_name],
        [L.jenis[l], r.is_domestik ? "Domestik" : "Asing"],
        [L.nomor_tdpse[l], r.nomor_tdpse],
        [L.tanggal[l], fmtDate(r.tanggal_terdaftar, l)],
        [L.keyword[l], KEYWORD],
      ]
    : [];

  return (
    <div className="sb" data-l={l} lang={l}>
      <SiteHeader lang={l} other={l === "en" ? "/pse-verification" : "/en/pse-verification"} />

      <main className="pp pse">
        <div className="wrap pp-head">
          <span className="k">{T.kicker[l]}</span>
          <h1>{T.title[l]}</h1>
          <p className="lead">{T.lead[l]}</p>
        </div>

        <div className="wrap">
          <section className="pse-card" aria-live="polite">
            <div className="pse-status">
              <span>{T.status[l]}</span>
              <span className={`pse-pill ${pill.cls}`}>{pill.text}</span>
            </div>

            {rows.length > 0 ? (
              <dl className="pse-fields">
                {rows.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            ) : !res.ok ? (
              <p className="pse-error">{T.errorMsg[l]}</p>
            ) : null}

            <p className="pse-meta">
              {T.checked[l]} {fmtChecked(res.checkedAt, l)}
              <br />
              <span>{REGISTRY_API}</span>
            </p>

            <div className="btns">
              <a className="b1" href={REGISTRY_URL} target="_blank" rel="noopener">{T.official[l]}</a>
            </div>
          </section>

          <section className="pse-how">
            <h2>{T.howTitle[l]}</h2>
            <ol>
              {T.how[l].map((s) => <li key={s}>{s}</li>)}
            </ol>
            <p className="pse-disclaimer">{T.disclaimer[l]}</p>
          </section>
        </div>
      </main>

      <div dangerouslySetInnerHTML={{ __html: footer(l) }} />
    </div>
  );
}

// src/components/Routine.jsx
import React, { useEffect, useMemo, useState } from "react";
import AxiosInstance from "../components/AxiosInstance";

// ✅ Add "কম্পিউটার ল্যাব" tab
const CATEGORY_TABS = ["একাডেমিক", "পরীক্ষা", "কম্পিউটার ল্যাব"];

export default function Routine({
  endpoint = "routines/",
  classesEndpoint = "classes/",
  title = "রুটিন",
}) {
  const [rows, setRows] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [activeCat, setActiveCat] = useState(CATEGORY_TABS[0]);

  // --- হেল্পারস ---
  const classNameFromId = (idOrName) => {
    if (!idOrName) return "প্রযোজ্য নয়";
    if (typeof idOrName === "string" && isNaN(Number(idOrName))) return idOrName;
    const id = Number(idOrName);
    const found = classes.find((c) => c.id === id);
    return found?.name || String(idOrName);
  };

  const createdOrUpdated = (r) =>
    r?.created_at || r?.updated_at || r?.date || null;

  // ✅ EN -> BN for showing in UI
  const normalizeCategory = (c) => {
    const s = String(c || "").toLowerCase();
    if (s.includes("exam") || s.includes("পরীক্ষা")) return "পরীক্ষা";
    if (
      s.includes("computer") ||
      s.includes("lab") ||
      s.includes("কম্পিউটার") ||
      s.includes("ল্যাব")
    )
      return "কম্পিউটার ল্যাব";
    return "একাডেমিক";
  };

  // ✅ BN -> EN for sending to backend filter param
  const denormalizeCategory = (bn) => {
    if (bn === "পরীক্ষা") return "Exam";
    if (bn === "কম্পিউটার ল্যাব") return "Computer Lab";
    return "Academic";
  };

  const fileUrl = (r) =>
    r.file ||
    r.file_url ||
    r.pdf_file ||
    r.document ||
    r.attachment ||
    r.image ||
    r.image_url ||
    "";

  const fixRelative = (url) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    const base = AxiosInstance?.defaults?.baseURL?.replace(/\/+$/, "") || "";
    const clean = url.replace(/^\/+/, "");
    return base ? `${base}/${clean}` : url;
  };

  // --- ক্লাস লিস্ট আনা ---
  useEffect(() => {
    let ok = true;
    (async () => {
      try {
        const res = await AxiosInstance.get(classesEndpoint);
        if (!ok) return;
        setClasses(Array.isArray(res.data) ? res.data : []);
      } catch {
        // নীরবে ইগনোর
      }
    })();
    return () => {
      ok = false;
    };
  }, [classesEndpoint]);

  // --- ক্যাটেগরি অনুযায়ী রুটিন আনা ---
  useEffect(() => {
    let ok = true;
    (async () => {
      try {
        setLoading(true);
        setErr("");
        // ✅ Send English category values to API
        const res = await AxiosInstance.get(endpoint, {
          params: { category: denormalizeCategory(activeCat) },
        });
        if (!ok) return;
        const data = Array.isArray(res.data) ? res.data : res.data?.results || [];
        const normalized = data.map((r) => ({
          ...r,
          _category: normalizeCategory(r.category || r.type),
        }));
        setRows(normalized);
      } catch {
        setErr("রুটিন লোড করতে ব্যর্থ হয়েছে।");
      } finally {
        if (ok) setLoading(false);
      }
    })();
    return () => {
      ok = false;
    };
  }, [endpoint, activeCat]);

  // --- সাজানো (সর্বশেষ আগে) ---
  const filtered = useMemo(() => {
    const arr = rows.filter(
      (r) => (r?._category || normalizeCategory(r?.category)) === activeCat
    );
    return [...arr].sort((a, b) => {
      const da = new Date(createdOrUpdated(a) || 0).getTime();
      const db = new Date(createdOrUpdated(b) || 0).getTime();
      return db - da;
    });
  }, [rows, activeCat]);

  // --- টেবিল হেডার ---
  const headers = ["শ্রেণি", "শিরোনাম", "ফাইল"];

  return (
    <section
      className="w-full py-8 px-4 md:px-8"
      style={{ backgroundColor: "#D2D3D4", color: "#111" }}
    >
      <div className="max-w-6xl mx-auto">
        {/* হেডার */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-২xl md:text-3xl font-bold">{title}</h2>
        </div>

        {/* ট্যাবস */}
        <div className="mb-5">
          <div className="inline-flex rounded-xl border border-gray-500 bg-[#D2D3D4] p-1 shadow-sm">
            {CATEGORY_TABS.map((cat) => {
              const active = cat === activeCat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCat(cat)}
                  className={[
                    "px-4 py-2 text-base font-semibold rounded-lg transition",
                    active ? "bg-black text-white" : "text-black hover:bg-gray-300",
                  ].join(" ")}
                  aria-pressed={active}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* স্টেটস */}
        {loading && (
          <div className="p-4 rounded-lg bg-white shadow text-base">
            রুটিন লোড হচ্ছে…
          </div>
        )}
        {err && !loading && (
          <div className="p-4 rounded-lg bg-red-100 border border-red-300 text-red-700 text-base">
            {err}
          </div>
        )}
        {!loading && !err && filtered.length === 0 && (
          <div className="p-4 rounded-lg bg-white shadow text-base">
            কোনো রুটিন পাওয়া যায়নি <b>{activeCat}</b> এর জন্য।
          </div>
        )}

        {/* টেবিল */}
        {!loading && !err && filtered.length > 0 && (
          <div className="bg-white rounded-xl shadow border border-gray-300 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full text-base">
                <thead className="bg-gray-200">
                  <tr>
                    {headers.map((h) => (
                      <th
                        key={h}
                        className="text-left px-5 py-2.5 font-bold text-black text-base"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => {
                    const file = fixRelative(fileUrl(r));
                    const titleText = r.title || r.name || r.caption || "রুটিন";
                    return (
                      <tr
                        key={r.id ?? `${titleText}-${file}`}
                        className="border-t border-gray-300 hover:bg-gray-100"
                      >
                        <td className="px-5 py-2.5 font-medium">
                          {classNameFromId(
                            r.class_name ?? r.class ?? r.class_id
                          )}
                        </td>
                        <td className="px-5 py-2.5">{titleText}</td>
                        <td className="px-5 py-2.5">
                          {file ? (
                            <a
                              href={file}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline text-blue-700 font-semibold"
                            >
                              দেখুন / ডাউনলোড
                            </a>
                          ) : (
                            <span className="opacity-70">কোনো ফাইল নেই</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-3 text-sm border-t border-gray-300 bg-gray-200">
              মোট {filtered.length}টি রেকর্ড দেখানো হচ্ছে <b>{activeCat}</b>{" "}
              ধরণের জন্য।
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

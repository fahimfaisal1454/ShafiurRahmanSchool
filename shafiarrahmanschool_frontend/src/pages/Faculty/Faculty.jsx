import { useEffect, useMemo, useState } from "react";
import AxiosInstance from "../../components/AxiosInstance";
import defaultImage from "../../images/person.PNG";
import { FaWindowClose } from "react-icons/fa";

const TEACHERS_API = "teachers/";
const STAFF_API = "staff/";

const INTRO_LABELS = [
  "জন্ম তারিখ",
  "ইনডেক্স নং",
  "শিক্ষাগত যোগ্যতা",
  "১ম যোগদান",
  "MPO ভুক্তির তারিখ",
  "পে কোড",
  "পে-কোড",
  "বর্তমান প্রতিষ্ঠানের যোগদানের তারিখ",
];

function formatIntroToLines(raw = "") {
  if (!raw || typeof raw !== "string") return [];
  let text = raw.replace(/\s+/g, " ").trim();
  INTRO_LABELS.forEach((lbl) => {
    const re = new RegExp(`(?:\\s|^)?(${lbl})\\s*[:：]?\\s*`, "g");
    text = text.replace(re, (m, g1, offset) => {
      const atStart = offset === 0 || text[offset - 1] === "\n";
      return `${atStart ? "" : "\n"}${g1}: `;
    });
  });
  return text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

function renderIntro(lines) {
  return lines.map((line, i) => {
    const label = INTRO_LABELS.find((l) => line.startsWith(l));
    if (label) {
      const value = line.slice(label.length).replace(/^:\s*/, "");
      return (
        <p key={i} className="leading-6">
          <span className="font-semibold">{label}:</span> {value || "—"}
        </p>
      );
    }
    return (
      <p key={i} className="leading-6">
        {line}
      </p>
    );
  });
}

export default function Faculty() {
  // Top-level: মাধ্যমিক | প্রাথমিক
  const [levelTab, setLevelTab] = useState("মাধ্যমিক"); // "মাধ্যমিক" | "প্রাথমিক"

  const [teachers, setTeachers] = useState([]);
  const [staff, setStaff] = useState([]);

  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [errorTeachers, setErrorTeachers] = useState("");
  const [errorStaff, setErrorStaff] = useState("");

  const [search, setSearch] = useState("");
  const [designation, setDesignation] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [isModalOpen, setIsModalOpen] = useState(null);

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        setLoadingTeachers(true);
        const res = await AxiosInstance.get(TEACHERS_API);
        setTeachers(res.data || []);
      } catch (e) {
        console.error(e);
        setErrorTeachers("শিক্ষকদের তথ্য লোড করতে সমস্যা হয়েছে।");
      } finally {
        setLoadingTeachers(false);
      }
    };
    const fetchStaff = async () => {
      try {
        setLoadingStaff(true);
        const res = await AxiosInstance.get(STAFF_API);
        setStaff(res.data || []);
      } catch (e) {
        console.error(e);
        setErrorStaff("স্টাফদের তথ্য লোড করতে সমস্যা হয়েছে।");
      } finally {
        setLoadingStaff(false);
      }
    };
    fetchTeachers();
    fetchStaff();
  }, []);

  // Reset paginator on filters/tab change
  useEffect(() => {
    setPage(1);
  }, [levelTab, search, designation]);

  // --- NEW: combine teachers + staff into one list ---
  const combined = useMemo(() => {
    const t = (teachers || []).map((x) => ({ ...x, _type: "teacher" }));
    const s = (staff || []).map((x) => ({ ...x, _type: "staff" }));
    return [...t, ...s];
  }, [teachers, staff]);

  // Ensure category always present
  const withCategory = useMemo(
    () =>
      combined.map((p) => ({
        ...p,
        category: p.category || "মাধ্যমিক", // fallback if backend missing
      })),
    [combined]
  );

  // Filter by selected level (মাধ্যমিক / প্রাথমিক)
  const levelFiltered = useMemo(
    () => withCategory.filter((p) => p.category === levelTab),
    [withCategory, levelTab]
  );

  // Unique designations for dropdown (within selected level)
  const designations = useMemo(() => {
    return Array.from(
      new Set(levelFiltered.map((p) => p.designation).filter(Boolean))
    );
  }, [levelFiltered]);

  // Apply search + designation filters
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let rows = levelFiltered;

    if (q) {
      rows = rows.filter((p) => {
        const name = (p.full_name || p.name || "").toLowerCase();
        const desig = (p.designation || "").toLowerCase();
        // Only teachers have subject/intro
        const subj = (p._type === "teacher"
          ? (p.subject || "") + " " + (p.teacher_intro || "")
          : ""
        ).toLowerCase();
        return name.includes(q) || desig.includes(q) || subj.includes(q);
      });
    }

    if (designation) {
      rows = rows.filter((p) => (p.designation || "") === designation);
    }

    return rows;
  }, [levelFiltered, search, designation]);

  const loading = loadingTeachers || loadingStaff;
  const error = errorTeachers || errorStaff;

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="px-4 py-8 bg-[#f6f7fb] min-h-screen text-black">
      {/* Header */}
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 mb-4">
        <h1 className="text-xl sm:text-2xl font-bold text-[#0a3b68]">
          শিক্ষক ও কর্মচারী তালিকা ২০২৫
        </h1>
        <span className="text-sm text-gray-600">মোট {filtered.length} জন</span>
      </div>

      {/* Toolbar */}
      <div className="max-w-7xl mx-auto bg-white/80 backdrop-blur border border-gray-200 rounded-xl shadow-sm p-3 sm:p-4 mb-6 space-y-3">
        {/* Only Level Tabs: মাধ্যমিক / প্রাথমিক */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-gray-300 overflow-hidden">
            {["মাধ্যমিক", "প্রাথমিক"].map((lv) => (
              <button
                key={lv}
                onClick={() => setLevelTab(lv)}
                className={`px-3 sm:px-4 h-9 text-sm font-medium transition ${
                  levelTab === lv
                    ? "bg-[#0a3b68] text-white"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                {lv}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px] max-w-xl">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নাম/পদবি/বিষয়/পরিচিতি দিয়ে খুঁজুন…"
              className="w-full h-9 rounded-lg border border-gray-300 bg-white px-3 pe-9 text-sm outline-none focus:ring-2 focus:ring-[#0a3b68]"
              aria-label="Search people"
            />
            <svg
              className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M12.9 14.32a8 8 0 111.414-1.414l3.387 3.387a1 1 0 01-1.414 1.414l-3.387-3.387zM14 8a6 6 0 11-12 0 6 6 0 0112 0z"
                clipRule="evenodd"
              />
            </svg>
          </div>

          <select
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            className="h-9 rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-[#0a3b68]"
            aria-label="Filter by designation"
          >
            <option value="">সকল পদবি</option>
            {designations.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              setSearch("");
              setDesignation("");
            }}
            className="h-9 rounded-lg border border-gray-300 bg-white px-3 text-sm hover:bg-gray-50"
          >
            রিসেট
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <p className="max-w-7xl mx-auto text-center text-red-600 text-sm mb-4">
          {error}
        </p>
      )}

      {/* Loading / Empty / Grid */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <p className="text-center text-lg">লোড হচ্ছে...</p>
        ) : filtered.length === 0 ? (
          <div className="text-center text-gray-600 bg-white border border-gray-200 rounded-xl py-10">
            কোনো তথ্য পাওয়া যায়নি
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3">
              {current.map((person, i) => (
                <PersonCard
                  key={person.id || `p-${i}`}
                  person={person}
                  isModalOpen={isModalOpen}
                  setIsModalOpen={setIsModalOpen}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center mt-6 gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1 h-9 rounded border border-gray-300 bg-white disabled:opacity-50"
                >
                  পূর্ববর্তী
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    onClick={() => setPage(n)}
                    className={`px-3 py-1 h-9 rounded ${
                      page === n
                        ? "bg-[#0a3b68] text-white"
                        : "border border-gray-300 bg-white"
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1 h-9 rounded border border-gray-300 bg-white disabled:opacity-50"
                >
                  পরবর্তী
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function PersonCard({ person, isModalOpen, setIsModalOpen }) {
  const {
    id,
    full_name,
    designation,
    contact_phone,
    contact_email,
    photo,
    teacher_intro,
    subject,
    _type, // "teacher" | "staff"
  } = person;

  const name = full_name || "—";
  const isStaff = _type === "staff";
  const introLines = useMemo(() => formatIntroToLines(teacher_intro), [teacher_intro]);

  return (
    <div className="group relative bg-white border border-[#0A3B68] rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex items-start gap-4">
      <div className="flex-shrink-0">
        <img
          src={photo || defaultImage}
          alt={name}
          className="w-40 h-40 object-cover rounded-full border-[#0A3B68] border-4"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = defaultImage;
          }}
        />
      </div>

      <div className="flex flex-col gap-2 flex-1 min-w-0">
        <div className="mb-1">
          <h3 className="text-base font-semibold text-gray-900 truncate">{name}</h3>
          <p className="text-sm text-gray-600 truncate">{designation || "—"}</p>
        </div>

        {/* Teacher-only intro modal */}
        {!isStaff && (
          <div>
            <button
              onClick={() => setIsModalOpen(isModalOpen === id ? null : id)}
              className="bg-[#0a3b68] text-white px-3 py-1 rounded text-xs hover:opacity-90"
            >
              শিক্ষক পরিচিতি
            </button>

            {isModalOpen === id && (
              <div className="absolute z-50 mt-2 w-[min(95vw,28rem)] bg-white border rounded-lg p-4 shadow-xl left-1/2 -translate-x-1/2">
                <div className="flex items-start gap-3">
                  <img
                    src={photo || defaultImage}
                    alt={name}
                    className="w-24 h-28 object-cover rounded-lg border"
                  />
                  <div className="text-sm text-gray-800 break-words text-left space-y-1">
                    {introLines.length > 0 ? renderIntro(introLines) : <p>তথ্য প্রদান করা হয়নি।</p>}
                  </div>
                </div>
                <div className="mt-2 flex justify-center">
                  <button
                    className="text-red-600 text-xl"
                    onClick={() => setIsModalOpen(null)}
                    aria-label="Close"
                  >
                    <FaWindowClose />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="text-sm text-gray-800 space-y-1">
          {/* Subject only for teachers */}
          {!isStaff && (
            <p className="flex gap-1">
              <span className="font-semibold">বিষয়:</span>
              <span className="truncate">{subject || "—"}</span>
            </p>
          )}
          <p className="flex gap-1">
            <span className="font-semibold">ফোন:</span>
            <span className="truncate">{contact_phone || "—"}</span>
          </p>
          <p className="flex gap-1">
            <span className="font-semibold">ইমেইল:</span>
            <span className="truncate">{contact_email || "—"}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

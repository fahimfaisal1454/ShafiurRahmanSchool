import React, { useState, useEffect, useMemo } from "react";
import AxiosInstance from "../../../components/AxiosInstance";

const CATEGORY_OPTIONS = ["Public", "Internal"];        // ← changed
const INTERNAL_EXAM_OPTIONS = ["Half Yearly", "Year Final"];
const PUBLIC_EXAM_OPTIONS = ["JSC", "SSC", "HSC"];

// --- helpers ---
const isImageUrl = (u) => {
  if (!u || typeof u !== "string") return false;
  try {
    const url = new URL(u, window.location.href);
    const p = (url.pathname + (url.search || "")).toLowerCase();
    return /\.(png|jpe?g|webp|gif|bmp|tiff)($|\?)/i.test(p);
  } catch {
    return false;
  }
};
const isPdfUrl = (u) => {
  if (!u || typeof u !== "string") return false;
  try {
    const url = new URL(u, window.location.href);
    const p = (url.pathname + (url.search || "")).toLowerCase();
    return /\.pdf($|\?)/i.test(p);
  } catch {
    return false;
  }
};
const isImageType = (t) => typeof t === "string" && t.startsWith("image/");
const isPdfType = (t) =>
  typeof t === "string" && (t === "application/pdf" || t.includes("/pdf"));

export default function ResultManager() {
  const [results, setResults] = useState([]);
  const [classNames, setClassNames] = useState([]);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: null,
    year: "",
    category: "",
    class_name: "",
    exam_name: "",
    file: null,
  });
  const [existingFileUrl, setExistingFileUrl] = useState("");
  const [filePreviewUrl, setFilePreviewUrl] = useState("");
  const [fileError, setFileError] = useState("");

  const getClassLabel = (idOrName) => {
    if (!idOrName) return "N/A";
    if (typeof idOrName === "string" && isNaN(Number(idOrName))) return idOrName;
    const id = Number(idOrName);
    const found = classNames.find((c) => c.id === id);
    return found?.name || String(idOrName);
  };

  const getWhen = (r) => r?.created_at || r?.updated_at || null;

  const fetchResults = async () => {
    const res = await AxiosInstance.get("results/");
    const data = Array.isArray(res.data) ? res.data : [];
    const sorted = [...data].sort((a, b) => {
      const ya = Number(a?.year) || 0;
      const yb = Number(b?.year) || 0;
      if (yb !== ya) return yb - ya;
      const da = new Date(getWhen(a) || 0).getTime();
      const db = new Date(getWhen(b) || 0).getTime();
      return db - da;
    });
    setResults(sorted);
  };

  const fetchClassNames = async () => {
    const res = await AxiosInstance.get("classes/");
    setClassNames(Array.isArray(res.data) ? res.data : []);
  };

  useEffect(() => {
    fetchResults();
    fetchClassNames();
  }, []);

  const getExamOptions = (category) => {
    if (category === "Public") return PUBLIC_EXAM_OPTIONS;
    if (category === "Internal") return INTERNAL_EXAM_OPTIONS;
    return [];
  };

  useEffect(() => {
    const valid = getExamOptions(formData.category);
    if (!valid.includes(formData.exam_name)) {
      setFormData((p) => ({ ...p, exam_name: "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.category]);

  const revokePreview = () => {
    if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    setFilePreviewUrl("");
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "file") {
      setFileError("");
      revokePreview();

      const f = files?.[0] || null;
      if (f) {
        const MAX = 10 * 1024 * 1024;
        if (f.size > MAX) {
          setFileError("File too large (max 10MB).");
          e.target.value = "";
          setFormData((p) => ({ ...p, file: null }));
          return;
        }
        const typeOkay = isImageType(f.type) || isPdfType(f.type);
        if (!typeOkay) {
          setFileError("Only images or PDF files are allowed.");
          e.target.value = "";
          setFormData((p) => ({ ...p, file: null }));
          return;
        }
        if (isImageType(f.type)) {
          const blobUrl = URL.createObjectURL(f);
          setFilePreviewUrl(blobUrl);
        }
      }
      setFormData((p) => ({ ...p, file: f }));
    } else if (name === "category") {
      setFormData((p) => ({ ...p, category: value }));
    } else {
      setFormData((p) => ({ ...p, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFileError("");

    const form = new FormData();
    form.append("year", formData.year);
    form.append("category", formData.category);
    form.append("class_name", formData.class_name);
    form.append("exam_name", formData.exam_name);
    if (formData.file instanceof File) form.append("file", formData.file);

    if (editing) {
      await AxiosInstance.put(`results/${formData.id}/`, form);
    } else {
      await AxiosInstance.post("results/", form);
    }

    resetForm();
    await fetchResults();
  };

  const handleEdit = (result) => {
    revokePreview();
    setFormData({
      id: result.id,
      year: result.year ?? "",
      category: result.category ?? "",
      class_name: String(result.class_name ?? result.className ?? ""),
      exam_name: result.exam_name ?? "",
      file: null,
    });
    setExistingFileUrl(result.file || "");
    setEditing(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this result?")) return;
    await AxiosInstance.delete(`results/${id}/`);
    fetchResults();
  };

  const resetForm = () => {
    revokePreview();
    setFormData({
      id: null,
      year: "",
      category: "",
      class_name: "",
      exam_name: "",
      file: null,
    });
    setExistingFileUrl("");
    setEditing(false);
    setFileError("");
    const f = document.getElementById("result_file_input");
    if (f) f.value = "";
  };

  const formattedResults = useMemo(() => results, [results]);
  const currentExamOptions = getExamOptions(formData.category);
  const examPlaceholder =
    formData.category === "Public"
      ? "Exam (JSC/SSC/HSC)"
      : formData.category === "Internal"
      ? "Exam (Half Yearly/Year Final)"
      : "Select Category first";

  const renderExistingPreview = () => {
    if (!existingFileUrl) return null;
    const img = isImageUrl(existingFileUrl);
    return (
      <div className="md:col-span-2 border border-gray-300 rounded-xl p-3 flex items-center justify-between bg-gray-50">
        <div className="flex items-center gap-3">
          {img ? (
            <a href={existingFileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3">
              <img src={existingFileUrl} alt="Current image" className="h-16 w-16 object-cover rounded-md border border-gray-300" loading="lazy" />
              <span className="underline text-blue-800 font-semibold">View current image</span>
            </a>
          ) : (
            <a href={existingFileUrl} target="_blank" rel="noopener noreferrer" className="underline text-blue-800 font-semibold">
              View current file (PDF)
            </a>
          )}
        </div>
        <span className="text-sm opacity-80">(Uploading a new file will replace it)</span>
      </div>
    );
  };

  const renderListFileCell = (r) => {
    const url = r.file;
    if (!url) return <span className="opacity-70">No File</span>;
    if (isImageUrl(url)) {
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2">
          <img src={url} alt="Preview" className="h-10 w-10 object-cover rounded border border-gray-300" loading="lazy" />
          <span className="underline text-blue-800 font-semibold">Open image</span>
        </a>
      );
    }
    if (isPdfUrl(url)) {
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" className="underline text-blue-800 font-semibold">
          Download
        </a>
      );
    }
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="underline text-blue-800 font-semibold">
        Open file
      </a>
    );
  };

  return (
    <div className="min-h-screen p-6 md:p-8" style={{ backgroundColor: "#D2D3D4", color: "#111" }}>
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-3xl md:text-4xl font-extrabold">{editing ? "Edit Result" : "Add Result"}</h2>
          {editing && (
            <button onClick={resetForm} className="btn btn-md font-semibold">
              Cancel Edit
            </button>
          )}
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-8 border border-gray-400 bg-white rounded-2xl p-5 shadow"
          style={{ color: "#111" }}
        >
          <input
            type="number"
            name="year"
            placeholder="Year"
            value={formData.year}
            onChange={handleChange}
            className="input input-bordered input-md bg-white text-black placeholder-gray-500"
            min="2000"
            max="2099"
            required
          />

          {/* Category */}
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="select select-bordered select-md bg-white text-black"
            required
          >
            <option value="">Category (Public/Internal)</option>
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>

          {/* Class */}
          <select
            name="class_name"
            value={formData.class_name}
            onChange={handleChange}
            className="select select-bordered select-md bg-white text-black"
            required
          >
            <option value="">Select Class</option>
            {classNames.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name}
              </option>
            ))}
          </select>

          {/* Exam (depends on category) */}
          <select
            name="exam_name"
            value={formData.exam_name}
            onChange={handleChange}
            className="select select-bordered select-md bg-white text-black"
            required
            disabled={!formData.category}
          >
            <option value="">{examPlaceholder}</option>
            {getExamOptions(formData.category).map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>

          {editing && existingFileUrl && !formData.file && renderExistingPreview()}

          {/* New file input + live preview */}
          <div className="md:col-span-2 space-y-2">
            <input
              id="result_file_input"
              type="file"
              name="file"
              onChange={handleChange}
              className="file-input file-input-bordered file-input-md bg-white text-black w-full"
              accept="application/pdf,image/*"
            />
            {fileError && <div className="text-sm text-red-600">{fileError}</div>}
            {filePreviewUrl && (
              <div className="flex items-center gap-3 border rounded-lg p-2 bg-gray-50">
                <img src={filePreviewUrl} alt="Selected preview" className="h-16 w-16 object-cover rounded border border-gray-300" />
                <span className="text-sm text-gray-700">Selected image (will be uploaded)</span>
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-md font-bold md:col-span-2">
            {editing ? "Update Result" : "Add Result"}
          </button>
        </form>

        {/* List */}
        <div className="mb-3">
          <h3 className="text-2xl font-bold">Result List</h3>
        </div>

        <div className="border border-gray-400 rounded-2xl overflow-x-auto shadow bg-white">
          <table className="table text-base">
            <thead className="bg-gray-200">
              <tr>
                <th className="text-lg font-extrabold text-black px-4 py-3">Year</th>
                <th className="text-lg font-extrabold text-black px-4 py-3">Category</th>
                <th className="text-lg font-extrabold text-black px-4 py-3">Class</th>
                <th className="text-lg font-extrabold text-black px-4 py-3">Exam</th>
                <th className="text-lg font-extrabold text-black px-4 py-3">File</th>
                <th className="text-lg font-extrabold text-black px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {formattedResults.map((res) => (
                <tr key={res.id} className="hover:bg-gray-100 transition-colors border-t border-gray-300">
                  <td className="px-4 py-3 font-medium">{res.year}</td>
                  <td className="px-4 py-3">{res.category}</td>
                  <td className="px-4 py-3">{getClassLabel(res.class_name ?? res.className)}</td>
                  <td className="px-4 py-3">{res.exam_name}</td>
                  <td className="px-4 py-3">{renderListFileCell(res)}</td>
                  <td>
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => handleEdit(res)} className="btn btn-sm btn-outline btn-warning font-semibold">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(res.id)} className="btn btn-sm btn-outline btn-error font-semibold">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {formattedResults.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 opacity-80">No results found.</td>
                </tr>
              )}
            </tbody>
            {formattedResults.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={6} className="text-right text-sm p-3 opacity-80 bg-gray-100 border-top border-gray-300">
                    Total: {formattedResults.length}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import AxiosInstance from "../../../components/AxiosInstance";

export default function AddNotice() {
  const [notices, setNotices] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  const fetchNotices = async () => {
    try {
      const res = await AxiosInstance.get("notices/");
      setNotices((Array.isArray(res.data) ? res.data : []).reverse());
    } catch {
      toast.error("নোটিশ লোড করতে ব্যর্থ ❌");
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Send ONLY title & description (no files)
    const body = new FormData();
    body.append("title", formData.title);
    body.append("description", formData.description);

    try {
      if (editMode) {
        await AxiosInstance.put(`notices/${editId}/`, body);
        toast.success("নোটিশ আপডেট হয়েছে ✅");
      } else {
        await AxiosInstance.post("notices/", body);
        toast.success("নোটিশ যুক্ত হয়েছে ✅");
      }
      setFormData({ title: "", description: "" });
      document.getElementById("notice_modal").close();
      setEditMode(false);
      setEditId(null);
      fetchNotices();
    } catch {
      toast.error("নোটিশ যুক্ত করতে ব্যর্থ ❌");
    }
  };

  const truncate = (text, max = 40) =>
    text?.length > max ? `${text.slice(0, max)}...` : text;

  const editNotice = (notice) => {
    setFormData({
      title: notice.title || "",
      description: notice.description || "",
    });
    setEditMode(true);
    setEditId(notice.id);
    document.getElementById("notice_modal").showModal();
  };

  const deleteNotice = async (id) => {
    try {
      await AxiosInstance.delete(`notices/${id}/`);
      toast.success("নোটিশ মুছে ফেলা হয়েছে ✅");
      fetchNotices();
    } catch {
      toast.error("নোটিশ মুছে ফেলতে ব্যর্থ ❌");
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-700">📌 সকল নোটিশ</h2>
        <button
          onClick={() => {
            setFormData({ title: "", description: "" });
            setEditMode(false);
            setEditId(null);
            document.getElementById("notice_modal").showModal();
          }}
          className="btn btn-sm bg-sky-600 text-white hover:bg-sky-700"
        >
          <span className="text-white">+</span> Add Notice
        </button>
      </div>

      {/* Notice Table */}
      <div className="overflow-x-auto border rounded-lg shadow">
        <table className="table table-sm">
          <thead className="bg-blue-500 text-white text-sm">
            <tr>
              <th>#</th>
              <th>Title</th>
              <th>Date</th>
              <th>Description</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {notices.map((notice, i) => (
              <tr key={notice.id ?? i}>
                <td>{i + 1}</td>
                <td>{notice.title}</td>
                <td>{notice.date || "N/A"}</td>
                <td>{truncate(notice.description || "N/A")}</td>
                <td className="flex gap-2 justify-center">
                  <button
                    onClick={() => editNotice(notice)}
                    className="btn btn-xs bg-yellow-400 text-white hover:bg-yellow-500"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteNotice(notice.id)}
                    className="btn btn-xs bg-red-500 text-white hover:bg-red-600"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {notices.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-6 opacity-70">
                  No notices found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      <dialog id="notice_modal" className="modal">
        <div className="modal-box">
          <h3 className="font-semibold text-lg text-sky-600 mb-4">
            {editMode ? "Edit Notice" : "Add Notice"}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-sm">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                className="input input-sm input-bordered w-full"
              />
            </div>

            <div>
              <label className="text-sm">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="textarea textarea-bordered textarea-sm w-full"
              />
            </div>

            <div className="modal-action">
              <button
                type="submit"
                className="btn btn-sm bg-sky-600 text-white hover:bg-sky-700"
              >
                {editMode ? "Update" : "Save"}
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => document.getElementById("notice_modal").close()}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
}

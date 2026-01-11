// client/src/components/PresidentSpeech.jsx
import React, { useEffect, useState } from "react";
import AxiosInstance from "./AxiosInstance";
import defaultImage from "../images/person.PNG";

export default function PresidentSpeech() {
  const [president, setPresident] = useState(null);

  const fetchPresident = async () => {
    try {
      const res = await AxiosInstance.get("principal-vice-principal/");
      const list = Array.isArray(res.data) ? res.data : [];
      const found = list.find((x) => x.designation === "president") || null;
      setPresident(found);
    } catch (e) {
      console.error("Error fetching president data:", e);
    }
  };

  useEffect(() => {
    fetchPresident();
  }, []);

  return (
    <section className="w-full py-4 px-2 md:px-10">
      {/* Title bar */}
      <div className="text-center mb-6">
        <h2 className="text-2xl md:text-3xl font-bold text-white bg-black py-3">
          সভাপতির বার্তা
        </h2>
      </div>

      {/* Card (writing left, image right) */}
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-6 items-center bg-white rounded-xl shadow-md p-4 md:p-8">
        {/* Message (left side) */}
        <div className="text-gray-800 space-y-3 text-justify order-1">
          <blockquote className="text-base italic text-gray-700 border-l-4 pl-3 border-blue-400">
            “
            {president?.message ||
              "সভাপতির বার্তা পাওয়া যাচ্ছে না / লোড হচ্ছে..."}
            ”
          </blockquote>

          <p className="font-medium text-[#0A3B68] text-right mt-4">
            - {president?.full_name || "সভাপতির নাম লোড হচ্ছে..."}
          </p>

          {(president?.contact_phone || president?.contact_email) && (
            <div className="text-sm text-gray-600 text-right">
              {president?.contact_phone && (
                <div>ফোন: {president.contact_phone}</div>
              )}
              {president?.contact_email && (
                <div>ইমেইল: {president.contact_email}</div>
              )}
            </div>
          )}
        </div>

        {/* Image (right side) */}
        <div className="flex justify-center order-2">
          <div className="overflow-hidden rounded-lg shadow-md hover:shadow-lg transition duration-300">
            <img
              src={president?.photo || defaultImage}
              alt={president?.full_name || "President"}
              className="w-56 h-56 md:w-64 md:h-64 object-cover rounded-lg border-4 border-gray-200"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

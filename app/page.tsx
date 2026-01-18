"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [posts, setPosts] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchPosts = async () => {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      console.error("FETCH ERROR:", error);
    }

    if (data) setPosts(data);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setErrorMsg(null);

    if (!file) {
      setErrorMsg("❌ Silakan pilih gambar terlebih dahulu");
      return;
    }

    try {
      const fileName = `${Date.now()}_${file.name}`;

      // 1️⃣ Upload ke storage
      const { error: uploadError } = await supabase.storage
        .from("images")
        .upload(fileName, file);

      if (uploadError) {
        console.error(uploadError);
        setErrorMsg("❌ Gagal upload gambar");
        return;
      }

      // 2️⃣ Ambil public URL
      const { data: urlData } = supabase.storage
        .from("images")
        .getPublicUrl(fileName);

      // 3️⃣ Insert ke database
      const { error: insertError } = await supabase.from("posts").insert([
        {
          title,
          description,
          image_url: urlData.publicUrl,
        },
      ]);

      if (insertError) {
        console.error(insertError);
        setErrorMsg("❌ Gagal menyimpan data ke database");
        return;
      }

      // ✅ SUKSES
      setMessage("✅ Post berhasil ditambahkan!");
      setTitle("");
      setDescription("");
      setFile(null);
      fetchPosts();
    } catch (err) {
      console.error(err);
      setErrorMsg("❌ Terjadi kesalahan tak terduga");
    }
  };

  return (
    <main className="p-10 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-center">
        GAMBAR RANDOM UNTUK TEST DATABASE
      </h1>

      {/* 🔔 NOTIFIKASI */}
      {message && (
        <div className="mb-4 p-3 rounded bg-green-100 text-green-800">
          {message}
        </div>
      )}

      {errorMsg && (
        <div className="mb-4 p-3 rounded bg-red-100 text-red-800">
          {errorMsg}
        </div>
      )}

      {/* 🔥 TOMBOL LIHAT LIST */}
      <div className="flex justify-center mb-6">
        <Link
          href="/posts"
          className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition"
        >
          📂 Lihat List Gambar
        </Link>
      </div>

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="space-y-3 bg-white p-5 rounded shadow"
      >
        <input
          className="w-full p-2 border text-black"
          placeholder="Judul"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <textarea
          className="w-full p-2 border text-black"
          placeholder="Deskripsi"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <input
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          required
          className="text-blue-500 cursor-pointer"
        />

        <button className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer">
          Tambah Post
        </button>
      </form>
    </main>
  );
}

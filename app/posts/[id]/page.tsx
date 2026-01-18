'use client'

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { supabase } from "@/lib/supabase"

export default function PostDetail() {
  const { id } = useParams()
  const [post, setPost] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPost = async () => {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .eq("id", id)
        .single()

      if (!error) setPost(data)
      setLoading(false)
    }

    fetchPost()
  }, [id])

  if (loading) return <p className="p-10">Loading...</p>
  if (!post) return <p className="p-10">Post tidak ditemukan</p>

  return (
    <main className="max-w-4xl mx-auto p-10">
      <img
        src={post.image_url}
        alt={post.title}
        className="w-full rounded-lg mb-6"
      />

      <h1 className="text-3xl font-bold mb-4">{post.title}</h1>
      <p className="text-gray-700 leading-relaxed">
        {post.description}
      </p>
    </main>
  )
}

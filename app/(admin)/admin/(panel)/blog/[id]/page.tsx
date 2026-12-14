import { notFound } from "next/navigation";
import PageTitle, { Flash } from "@/components/admin/PageTitle";
import PostForm from "@/components/admin/PostForm";
import { requireAdmin } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import type { BlogPost } from "@/lib/data";
import { siteUrl } from "@/lib/i18n";
import { editorLists } from "@/lib/editor-lists";

export default async function EditPost({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const s = await requireAdmin();
  const post = await queryOne<BlogPost>("SELECT * FROM blog_posts WHERE id = $1", [Number((await params).id) || 0]);
  if (!post) notFound();
  return (
    <>
      <PageTitle title="Edit article" sub={post.locale === "ar" ? "Arabic article" : "English article"} />
      <Flash show={!!(await searchParams).saved}>Article saved.</Flash>
      <PostForm key={String(post.updated_at)} post={post} locale={post.locale} defaultAuthor={s.name} siteUrl={siteUrl()} {...await editorLists(post.locale)} />
    </>
  );
}

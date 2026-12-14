import { notFound, redirect } from "next/navigation";
import ArticleView from "@/components/site/ArticleView";
import { getSession } from "@/lib/auth";
import { getPostById } from "@/lib/data";

export const metadata = { robots: { index: false, follow: false } };

/** Admin-only preview of any article (including drafts and future-dated posts). */
export default async function PreviewPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  if (!(await getSession())) redirect("/admin/login");
  const { id } = await params;
  const post = await getPostById(Number(id) || 0);
  if (!post) notFound();
  return <ArticleView post={post} locale={post.locale} preview />;
}

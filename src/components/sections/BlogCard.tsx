import Link from "next/link";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import type { BlogPost } from "@/types/cms";

export default function BlogCard({
  post,
  animationsEnabled = true,
  headingAs = "h2",
  className = "",
}: {
  post: BlogPost;
  animationsEnabled?: boolean;
  headingAs?: "h2" | "h3";
  className?: string;
}) {
  const Heading = headingAs;
  const hasCover = Boolean(
    post.cover_image_url?.trim() || post.mobile_cover_image_url?.trim()
  );
  const hasTitle = Boolean(post.title?.trim());
  const hasExcerpt = Boolean(post.excerpt?.trim());

  if (!hasCover && !hasTitle && !hasExcerpt) return null;

  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`group flex flex-col gap-5 ${className}`}
    >
      {hasCover && (
        <div className="aspect-[1/1.05] w-full overflow-hidden bg-[#1a1a1a]">
          <ResponsiveImage
            desktopUrl={post.cover_image_url}
            mobileUrl={post.mobile_cover_image_url}
            desktopWidth={1200}
            mobileWidth={800}
            desktopSizes="50vw"
            mobileSizes="100vw"
            alt={post.title || "Article cover"}
            loading="lazy"
            pictureClassName="block w-full h-full"
            className={`w-full h-full object-cover ${
              animationsEnabled
                ? "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                : ""
            }`}
          />
        </div>
      )}

      {(hasTitle || hasExcerpt) && (
        <div className="space-y-2.5">
          {hasTitle && (
            <Heading className="font-display text-[24px] lg:text-[28px] font-semibold uppercase leading-[1.1em] tracking-[-0.04em] text-[#dbdbd7] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-[var(--accent-lime,#d9ff1c)]">
              {post.title}
            </Heading>
          )}
          {hasExcerpt && (
            <p className="font-body text-[17px] lg:text-[20px] leading-[1.4em] text-[#b3b3b3]">
              {post.excerpt}
            </p>
          )}
        </div>
      )}
    </Link>
  );
}

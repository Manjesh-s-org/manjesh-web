import Link from "next/link";
import { getOptimizedImageUrl } from "@/lib/media";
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

  const coverSrc = getOptimizedImageUrl(post.cover_image_url, {
    width: 1200,
    fallbackKey: `blog:${post.slug}`,
  });

  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`group flex flex-col gap-5 ${className}`}
    >
      {coverSrc && (
        <div className="aspect-[1/1.05] w-full overflow-hidden bg-[#1a1a1a]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverSrc}
            alt={post.title}
            loading="lazy"
            className={`w-full h-full object-cover ${
              animationsEnabled
                ? "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                : ""
            }`}
          />
        </div>
      )}

      <div className="space-y-2.5">
        <Heading className="font-display text-[24px] lg:text-[28px] font-semibold uppercase leading-[1.1em] tracking-[-0.04em] text-[#dbdbd7] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-[var(--accent-lime,#d9ff1c)]">
          {post.title}
        </Heading>
        <p className="font-body text-[17px] lg:text-[20px] leading-[1.4em] text-[#b3b3b3]">
          {post.excerpt}
        </p>
      </div>
    </Link>
  );
}

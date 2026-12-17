/**
 * Local media fallbacks stored in `public/media/` so the site works cleanly
 * without seeding image URLs into the database or requiring Cloudinary upfront.
 */
export const LOCAL_MEDIA_FALLBACKS: Record<string, string> = {
  // Page sections
  "section:hero": "/media/rho2iJxmjId3hQNU4AJs2vYxeI.jpg",
  "section:intro": "/media/mjnO04DiymMWxKj9xBE79n0qM0A.jpg",
  "section:about_hero": "/media/mjnO04DiymMWxKj9xBE79n0qM0A.jpg",

  // Client logos
  "client:Goipsum": "/media/PKgjZhXrUMJ9mIQd3VBbuz3cp9w.svg",
  "client:Amara": "/media/X7SRcS2kCuB6raVPZOIcIOUwzCA.svg",
  "client:Liva": "/media/ZgbEvoQ78n6uLlKdONkdgsQvI.svg",
  "client:Kyan": "/media/LnreWnHO7wuQohWoyxakIBrvSw0.svg",
  "client:LGPSM": "/media/nXtiMPAq35jvmMg1vdq5TCS5Crg.svg",
  "client:Logoipsum": "/media/PknVJkUX7FzaohRL4qJ8mHFliw.svg",

  // Projects
  "project:fringe-sports": "/media/cSox48DJKnYGp94pDZLZr4eK8.jpg",
  "project:drink-co": "/media/qPkudtqW3QUB5V7Pac8xJo22A.jpg",
  "project:sprey-zest": "/media/9ZQUATqYK8Kanq7tqQjV3szSLM.jpg",
  "project:fauxxx": "/media/4jCHxxaEgl9hD3dfOiYKjiLPh4.jpg",
  "project:formula-vintage": "/media/cSox48DJKnYGp94pDZLZr4eK8.jpg",

  // Services
  "service:01": "/media/h2odWMGfala5pRxKzdXKoR8x8.png",
  "service:02": "/media/2o4B1xwRh8TCG6qcjoef2R999VA.png",
  "service:03": "/media/vyXkAemG1ZqF3HvVswQrEAT3m4.png",
  "service:04": "/media/CxYZVT0QzVbUKsFoPXCFlDVeINo.png",

  // Testimonials
  "testimonial:0": "/media/6qZGSKq9vol5yMLVhkaptucBWW4.png",

  // Blog posts
  "blog:the-anatomy-of-a-strong-brand-launch": "/media/cSox48DJKnYGp94pDZLZr4eK8.jpg",
  "blog:the-power-of-product-design-that-gets-out-of-the-way": "/media/qPkudtqW3QUB5V7Pac8xJo22A.jpg",
  "blog:don-t-just-post-campaign": "/media/9ZQUATqYK8Kanq7tqQjV3szSLM.jpg",
  "blog:why-your-brand-isn-t-just-a-logo": "/media/4jCHxxaEgl9hD3dfOiYKjiLPh4.jpg",
};

/**
 * Resolves an image URL (falling back to local `/media/...` if empty) and
 * applies Cloudinary automatic format & quality optimization (`f_auto,q_auto`)
 * whenever the URL is hosted on Cloudinary.
 */
export function getOptimizedImageUrl(
  url: string | null | undefined,
  options?: { width?: number; fallbackKey?: string }
): string {
  const raw = (url || "").trim();
  const resolved =
    raw || (options?.fallbackKey ? LOCAL_MEDIA_FALLBACKS[options.fallbackKey] || "" : "");

  if (!resolved) return "";

  if (resolved.includes("res.cloudinary.com") && resolved.includes("/upload/")) {
    // Avoid duplicating transformations if already present
    const [prefix, rest] = resolved.split("/upload/");
    if (rest && !rest.startsWith("f_auto")) {
      const transforms = ["f_auto", "q_auto"];
      if (options?.width) transforms.push(`w_${options.width}`, "c_limit");
      return `${prefix}/upload/${transforms.join(",")}/${rest}`;
    }
  }

  return resolved;
}

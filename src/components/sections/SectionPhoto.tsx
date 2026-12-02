import Image from "next/image";

/**
 * A photograph inside a content section. Every picture is 16:9 and kept at 4096 pixels wide (the photos were cleaned of the generator's corner mark and enlarged), and it is served at quality 90.
 * It fills the width of its column and keeps its shape on every screen, so it never overflows or crops oddly on a phone.
 * "compact" is a small thumbnail, for a section whose heading stands alone with no text under it. The full-size picture is near
 * the top of its page, so it is fetched at once; the thumbnail waits until it is needed.
 */
export default function SectionPhoto({ src, alt, compact = false }: { src: string; alt: string; compact?: boolean }) {
  return (
    <figure className={compact ? "sec-photo sec-photo-compact" : "sec-photo"}>
      <Image src={src} alt={alt} loading={compact ? "lazy" : "eager"} width={2048} height={1144} quality={90} sizes={compact ? "160px" : "(min-width: 1024px) 320px, (min-width: 640px) 90vw, 100vw"} />
    </figure>
  );
}

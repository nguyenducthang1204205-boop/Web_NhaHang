import { Rating } from "@/components/ui/rating";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Testimonial } from "@nha-hang-668/shared";

export function Testimonials({ items }: { items: Testimonial[] }) {
  return (
    <section
      aria-labelledby="reviews-title"
      className="relative overflow-hidden bg-surface py-16 md:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/50 to-transparent"
      />
      <div className="container-page">
        <SectionHeading
          align="center"
          eyebrow="Thực khách nói gì"
          id="reviews-title"
          title={<>Hương vị được kể lại</>}
        />

        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {items.map((t, i) => (
            <Reveal as="li" key={t.id} delay={i * 120}>
              <figure className="flex h-full flex-col rounded-card border border-border bg-background p-6 transition-colors duration-500 hover:border-primary/40 md:p-7">
                <Rating value={t.rating} />
                <blockquote className="mt-5 flex-1 font-display text-xl leading-snug text-foreground italic">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4 border-t border-border pt-6">
                  <span
                    aria-hidden
                    className="grid size-12 place-items-center rounded-full bg-gradient-to-br from-gold-400 to-roe-500 font-display text-xl font-semibold text-ink-950"
                  >
                    {t.author.split(" ").at(-1)?.charAt(0)}
                  </span>
                  <span>
                    <span className="block font-semibold">{t.author}</span>
                    <span className="block text-sm text-subtle">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import type { FaqItem } from "@/Data/seo";
import ScrollReveal from "@/Components/ScrollReveal";
import SectionHeading from "@/Components/SectionHeading";

interface FaqAccordionProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  faqs: readonly FaqItem[];
  background?: "light" | "muted";
  sectionId?: string;
}

export default function FaqAccordion({
  eyebrow = "Frequently Asked Questions",
  title,
  subtitle,
  faqs,
  background = "light",
  sectionId,
}: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const bgClass = background === "muted" ? "bg-background-100" : "bg-background-50";
  const cardBg = background === "muted" ? "bg-background-50" : "bg-background-100";

  return (
    <section id={sectionId} className={`border-t border-background-200 ${bgClass} py-16 md:py-24`}>
      <div className="mx-auto max-w-4xl px-4 md:px-6">
        <ScrollReveal>
          <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
        </ScrollReveal>

        <div className="mt-10 space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            const panelId = `${sectionId ?? "faq"}-panel-${index}`;
            const buttonId = `${sectionId ?? "faq"}-button-${index}`;

            return (
              <div
                key={faq.question}
                className={`overflow-hidden rounded-lg border border-background-200 ${cardBg} transition-colors ${
                  isOpen ? "border-primary-200" : ""
                }`}
              >
                <h3 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-4 text-left font-heading text-sm font-bold text-foreground-950 transition hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500 sm:gap-4 sm:px-5 md:px-6 md:py-5 md:text-base"
                  >
                    <span className="min-w-0 break-words leading-snug">{faq.question}</span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-100 text-accent-700 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    >
                      <i className="ri-arrow-down-s-line text-lg" />
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="border-t border-background-200/80 px-4 pb-5 pt-4 sm:px-5 md:px-6"
                >
                  <p className="text-sm leading-relaxed text-foreground-600 md:text-base">
                    {faq.answer}
                  </p>
                  {faq.link && (
                    <Link
                      to={faq.link.to}
                      className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-primary-600 transition hover:gap-2 hover:text-primary-700"
                    >
                      <span>{faq.link.label}</span>
                      <i className="ri-arrow-right-line shrink-0" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

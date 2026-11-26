'use client';

import Image from 'next/image';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  FAQS,
  TESTIMONIALS_ROW_1,
  TESTIMONIALS_ROW_2,
} from '@/lib/storefront-content';

export function TestimonialsFaqSection() {
  const duplicatedRow1 = [...TESTIMONIALS_ROW_1, ...TESTIMONIALS_ROW_1];
  const duplicatedRow2 = [...TESTIMONIALS_ROW_2, ...TESTIMONIALS_ROW_2];

  return (
    <>
      <section id="testimonials" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-normal leading-tight font-serif">
              What travelers say about us
            </h2>
          </div>

          <div className="space-y-6">
            <div className="relative overflow-hidden">
              <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
              <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

              <div className="marquee-track-left gap-6">
                {duplicatedRow1.map((t, index) => (
                  <div
                    key={index}
                    className="flex-shrink-0 w-[340px] sm:w-[400px] bg-card rounded-2xl p-6 card-shadow"
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <Image
                        src={t.avatar}
                        alt={t.name}
                        width={48}
                        height={48}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <p className="text-foreground leading-relaxed flex-1 text-base">
                        &ldquo;{t.content}&rdquo;
                      </p>
                    </div>
                    <div>
                      <p className="text-foreground text-sm font-bold">{t.name}</p>
                      <p className="text-muted-foreground text-xs">{t.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative overflow-hidden">
              <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
              <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

              <div className="marquee-track-right gap-6">
                {duplicatedRow2.map((t, index) => (
                  <div
                    key={index}
                    className="flex-shrink-0 w-[340px] sm:w-[400px] bg-card rounded-2xl p-6 card-shadow"
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <Image
                        src={t.avatar}
                        alt={t.name}
                        width={48}
                        height={48}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <p className="text-base text-foreground leading-relaxed flex-1">
                        &ldquo;{t.content}&rdquo;
                      </p>
                    </div>
                    <div>
                      <p className="text-foreground text-sm font-bold">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="py-28 px-6 pb-80">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-normal mb-6 text-balance font-serif">
              Frequently asked questions
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Everything you need to know before your trip. Still have a question? Reach our 24/7
              WhatsApp support team.
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-3">
            {FAQS.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-card border border-border rounded-xl px-6 data-[state=open]:border-foreground/30"
              >
                <AccordionTrigger className="text-left text-base font-medium text-foreground hover:no-underline py-5">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5 leading-relaxed text-sm">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </>
  );
}

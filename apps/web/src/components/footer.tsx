import Link from 'next/link';
import Image from 'next/image';
import { Wifi } from 'lucide-react';

export function Footer() {
  return (
    <div className="relative">
      <div className="absolute -top-[20vw] left-0 right-0 w-full h-[50vw] z-0 overflow-hidden pointer-events-none">
        <Image
          src="/images/footer-bg.webp"
          alt="Global travel landscape"
          fill
          className="object-cover"
          priority
        />
      </div>

      <div className="absolute -top-[15vw] left-0 right-0 flex items-end justify-center overflow-visible pointer-events-none z-10">
        <h2 className="font-bold text-center text-[25vw] sm:text-[23vw] md:text-[20vw] lg:text-[18vw] leading-[0.85] tracking-tighter text-white whitespace-nowrap select-none">
          ROAMFI
        </h2>
      </div>

      <footer id="contact" className="relative z-20 border-t border-border py-16 px-6 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
            <div className="col-span-2 md:col-span-2">
              <Link href="/" className="flex items-center gap-2.5 mb-4">
                <img
                  src="/logo-nobg.webp"
                  alt="RoamFi Logo"
                  className="h-6 w-6 object-contain"
                />
                <span className="text-base font-medium text-foreground">RoamFi</span>
              </Link>
              <p className="text-sm text-muted-foreground max-w-sm mb-6">
                Instant 5G travel eSIMs and multi-device Pocket WiFi rentals with live currency
                rates, signed payment webhooks, and automated n8n fulfillment.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-medium text-foreground mb-4 uppercase tracking-wider">
                Storefront
              </h4>
              <ul className="space-y-3">
                <li>
                  <a
                    href="/#how-it-works"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Mission
                  </a>
                </li>
                <li>
                  <a
                    href="/#features"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Live FX & Telemetry
                  </a>
                </li>
                <li>
                  <a
                    href="/#pricing"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Travel Plans
                  </a>
                </li>
                <li>
                  <a
                    href="/#guides"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    CMS Guides
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-medium text-foreground mb-4 uppercase tracking-wider">
                CMS & Admin
              </h4>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/admin"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Dashboard Overview
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/plans"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Plans Catalog
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/content"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Articles & Banners
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/automations"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    n8n Webhook Logs
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-medium text-foreground mb-4 uppercase tracking-wider">
                Architecture
              </h4>
              <ul className="space-y-3">
                <li>
                  <a
                    href="http://localhost:4000/api/docs"
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Swagger OpenAPI
                  </a>
                </li>
                <li>
                  <a
                    href="/#faq"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    FAQ
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-muted-foreground">
              © 2026 RoamFi Travel Connectivity. All rights reserved.
            </p>
            <p className="text-xs text-muted-foreground">
              Next.js + NestJS + PostgreSQL + Mock Payment Sandbox + n8n Automation
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { Metadata } from 'next';
import Link from 'next/link';
import { LogoTextComponent } from '@gitroom/frontend/components/ui/logo-text.component';

export const metadata: Metadata = {
  title: 'POSTR Terms of Service',
  description: 'Internal Terms of Service for Blazesndo POSTR Platform',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#071222] text-white px-[20px] py-[48px]">
      <div className="max-w-[820px] mx-auto bg-[#0D1D35] border border-[#1B3152] rounded-[16px] p-[32px] flex flex-col gap-[20px]">
        <div className="flex items-center justify-between flex-wrap gap-[12px]">
          <LogoTextComponent />
          <Link
            href="/auth"
            className="text-[14px] text-[#FF6B00] hover:underline font-medium"
          >
            &larr; Back to POSTR
          </Link>
        </div>

        <h1 className="text-[28px] font-[700]">POSTR Terms of Service</h1>
        <p className="text-[14px] text-[#94A3B8]">
          Blazesndo Internal Social Media Management Platform
        </p>

        <div className="space-y-[16px] text-[14px] leading-[1.7] text-[#E2E8F0]">
          <section>
            <h2 className="text-[16px] font-[600] text-[#FF6B00] mb-[6px]">
              1. Authorized Internal Use
            </h2>
            <p>
              POSTR is an internal platform operated by Blazesndo for managing
              approved brand workspaces, team collaboration, media assets, and
              scheduled social media publishing. Access is restricted to
              authorized Blazesndo employees and administrators.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-[600] text-[#FF6B00] mb-[6px]">
              2. Brand Workspaces &amp; Publishing Approval
            </h2>
            <p>
              Team members must publish content only within their assigned
              brand workspaces and follow Blazesndo brand guidelines and social
              platform policies (Instagram, Facebook, LinkedIn, X, YouTube, and
              Threads).
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-[600] text-[#FF6B00] mb-[6px]">
              3. Account Security &amp; Credentials
            </h2>
            <p>
              Users are responsible for keeping their login credentials
              confidential and must not share workspace invite links or API
              tokens outside authorized Blazesndo personnel.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-[600] text-[#FF6B00] mb-[6px]">
              4. Open-Source Licence Notice
            </h2>
            <p>
              POSTR is built on open-source software licensed under the GNU
              Affero General Public License v3.0 (AGPL-3.0). All applicable
              licence terms and notices remain intact.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

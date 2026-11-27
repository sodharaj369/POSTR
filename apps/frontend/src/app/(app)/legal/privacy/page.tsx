import { Metadata } from 'next';
import Link from 'next/link';
import { LogoTextComponent } from '@gitroom/frontend/components/ui/logo-text.component';

export const metadata: Metadata = {
  title: 'POSTR Privacy Policy',
  description: 'Internal Privacy Policy for Blazesndo POSTR Platform',
};

export default function PrivacyPage() {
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

        <h1 className="text-[28px] font-[700]">POSTR Privacy Policy</h1>
        <p className="text-[14px] text-[#94A3B8]">
          Blazesndo Internal Social Media Management Platform
        </p>

        <div className="space-y-[16px] text-[14px] leading-[1.7] text-[#E2E8F0]">
          <section>
            <h2 className="text-[16px] font-[600] text-[#FF6B00] mb-[6px]">
              1. Self-Hosted Data Storage
            </h2>
            <p>
              POSTR is self-hosted by Blazesndo. User accounts, workspace
              configurations, scheduled posts, and uploaded media are stored on
              Blazesndo&apos;s controlled infrastructure (PostgreSQL, Redis,
              Temporal, and configured storage volumes).
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-[600] text-[#FF6B00] mb-[6px]">
              2. Connected Social Channel Tokens
            </h2>
            <p>
              When an authorized administrator connects a social media channel
              via OAuth, POSTR stores only the access/refresh tokens and channel
              metadata required to schedule posts, fetch publishing status, and
              display channel analytics.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-[600] text-[#FF6B00] mb-[6px]">
              3. Access Control &amp; Workspace Separation
            </h2>
            <p>
              Each brand workspace isolates its own channels, media files,
              tags, and scheduled posts. Access is scoped strictly by
              workspace membership and assigned user role.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';

export interface SkeletonShellProps {
  children: React.ReactNode;
  className?: string;
  /** Sweep cycle duration in seconds (default 1.55s, uniform linear left-to-right on GPU) */
  durationSec?: number;
}

/**
 * Full-skeleton wrapper that overlays a single semi-transparent light sheen
 * across all placeholder blocks, sweeping linearly left-to-right on the GPU
 * compositor (`transform: translate3d`) with zero layout/paint per frame.
 */
export const SkeletonShell: React.FC<SkeletonShellProps> = ({
  children,
  className = '',
  durationSec,
}) => {
  const style = durationSec
    ? ({ '--skeleton-duration': `${durationSec}s` } as React.CSSProperties)
    : undefined;

  return (
    <div
      className={`skeleton-shell ${className}`}
      style={style}
      aria-busy="true"
      aria-hidden="true"
      inert
    >
      {children}
    </div>
  );
};

export const SkeletonBlock: React.FC<{
  className?: string;
  strong?: boolean;
}> = ({ className = '', strong = false }) => (
  <div
    className={`${strong ? 'skeleton-block-strong' : 'skeleton-block'} ${className}`}
  />
);

/**
 * Persistent visually-hidden live status region mounted outside skeleton containers.
 * Handles repeat announcements cleanly for VoiceOver by appending a non-breaking space.
 */
export const SkeletonLiveStatus: React.FC<{ message: string }> = ({
  message,
}) => {
  const lastMessageRef = useRef('');
  const [announced, setAnnounced] = useState('');

  useEffect(() => {
    if (!message) {
      setAnnounced('');
      return;
    }
    const timer = window.setTimeout(() => {
      const next =
        message === lastMessageRef.current ? `${message}\u00A0` : message;
      lastMessageRef.current = next;
      setAnnounced(next);
    }, 60);
    return () => window.clearTimeout(timer);
  }, [message]);

  return (
    <p className="sr-only" role="status" aria-live="polite">
      {announced}
    </p>
  );
};

/**
 * 1:1 Layout-matched skeleton for DiscoveryScreen (发现页).
 */
export const DiscoverySkeleton: React.FC = () => {
  return (
    <SkeletonShell className="w-full min-h-[100dvh] surface-bg flex flex-col">
      <div className="flex-1 px-5 pt-7 pb-36">
        {/* Editorial Header */}
        <div className="flex items-center justify-between mb-5">
          <SkeletonBlock className="h-[26px] w-14 rounded-lg" />
          <SkeletonBlock className="w-9 h-9 rounded-full" />
        </div>

        {/* Hero Interactive Real Window Showcase */}
        <section>
          <div className="h-[276px] w-full rounded-[22px] overflow-hidden relative hairline skeleton-block">
            <SkeletonBlock
              strong
              className="absolute top-3.5 left-3.5 h-6 w-28 rounded-full"
            />
            <SkeletonBlock
              strong
              className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full"
            />
            <SkeletonBlock
              strong
              className="absolute bottom-3.5 left-3.5 right-3.5 h-[38px] rounded-2xl"
            />
          </div>

          <div className="pt-4 pb-1 px-0.5 flex items-center justify-between">
            <div className="space-y-2">
              <SkeletonBlock className="h-[18px] w-44 rounded-md" />
              <SkeletonBlock className="h-[13px] w-52 rounded-md" />
            </div>
            <SkeletonBlock className="w-8 h-8 rounded-full shrink-0" />
          </div>
        </section>

        {/* Horizontal 8-Window Museum Collection */}
        <section className="mt-8 pt-7 hairline-t">
          <div className="flex items-baseline justify-between px-0.5 mb-4">
            <SkeletonBlock className="h-[16px] w-24 rounded-md" />
            <SkeletonBlock className="h-[13px] w-12 rounded-md" />
          </div>

          <div className="-mx-5 px-5 flex gap-3.5 overflow-hidden pb-1">
            {[84, 72, 88, 76].map((titleW, idx) => (
              <div key={idx} className="w-[114px] shrink-0">
                <SkeletonBlock className="h-[92px] w-full rounded-[14px]" />
                <div className="mt-2.5 px-0.5 space-y-1.5">
                  <div
                    className="skeleton-block h-[13px] rounded-md"
                    style={{ width: `${titleW}%` }}
                  />
                  <SkeletonBlock className="h-[11px] w-14 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2x2 Rental Inspiration Grid */}
        <section className="mt-8 pt-7 hairline-t">
          <div className="flex items-baseline justify-between px-0.5 mb-4">
            <SkeletonBlock className="h-[16px] w-24 rounded-md" />
            <SkeletonBlock className="h-[13px] w-14 rounded-md" />
          </div>

          <div className="grid grid-cols-2 gap-x-3.5 gap-y-6">
            {[78, 86, 72, 82].map((w, idx) => (
              <div key={idx}>
                <SkeletonBlock className="h-[124px] w-full rounded-[16px]" />
                <div className="px-0.5 pt-2.5">
                  <div
                    className="skeleton-block h-[14px] rounded-md"
                    style={{ width: `${w}%` }}
                  />
                  <div className="flex items-center justify-between mt-2">
                    <SkeletonBlock className="h-[11px] w-12 rounded-md" />
                    <SkeletonBlock className="h-[12px] w-9 rounded-md" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </SkeletonShell>
  );
};

/**
 * 1:1 Layout-matched skeleton for HeroResultScreen (光影方案结果页).
 */
export const HeroResultSkeleton: React.FC = () => {
  return (
    <SkeletonShell className="w-full min-h-[100dvh] surface-bg flex flex-col">
      {/* Optical Before / After Stage Placeholder */}
      <div className="relative w-full h-[46dvh] min-h-[340px] max-h-[440px] skeleton-block shrink-0">
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <SkeletonBlock strong className="w-9 h-9 rounded-full" />
          <div className="flex items-center gap-2">
            <SkeletonBlock strong className="w-8 h-8 rounded-full" />
            <SkeletonBlock strong className="h-8 w-16 rounded-full" />
          </div>
        </div>

        <SkeletonBlock
          strong
          className="absolute bottom-3.5 left-4 right-4 h-[38px] rounded-2xl"
        />
      </div>

      {/* Breathable Pattern & Material Sheet Placeholder */}
      <div className="flex-1 surface-bg relative z-20 -mt-3 rounded-t-[26px] hairline-t px-5 pt-6 pb-32 space-y-6">
        {/* 8-Window Pill Strip */}
        <div className="flex items-center gap-2 overflow-hidden pb-0.5">
          {[68, 78, 72, 82, 68].map((w, idx) => (
            <div
              key={idx}
              className="skeleton-block h-[30px] rounded-full shrink-0"
              style={{ width: `${w}px` }}
            />
          ))}
        </div>

        {/* Budget Header */}
        <div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <SkeletonBlock className="h-[12px] w-24 rounded-md" />
              <div className="flex items-baseline gap-2.5 mt-2">
                <SkeletonBlock className="h-[28px] w-20 rounded-lg" />
                <SkeletonBlock className="h-[14px] w-12 rounded-md" />
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <SkeletonBlock className="h-[34px] w-[46px] rounded-xl" />
              <SkeletonBlock className="h-[34px] w-[46px] rounded-xl" />
              <SkeletonBlock className="h-[34px] w-[50px] rounded-xl" />
            </div>
          </div>

          <SkeletonBlock className="mt-4 h-1.5 w-full rounded-full" />
        </div>

        {/* Checklist Card */}
        <div className="rounded-[22px] card-bg hairline overflow-hidden">
          {[
            { nameW: '68%', specW: '52%' },
            { nameW: '60%', specW: '46%' },
            { nameW: '64%', specW: '50%' },
            { nameW: '56%', specW: '44%' },
          ].map((row, idx) => (
            <div
              key={idx}
              className={`flex items-center justify-between px-4 py-3.5 ${
                idx > 0 ? 'hairline-t' : ''
              }`}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0 pr-3">
                <SkeletonBlock className="w-4 h-4 rounded shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div
                    className="skeleton-block h-[14px] rounded-md"
                    style={{ width: row.nameW }}
                  />
                  <div
                    className="skeleton-block h-[11px] rounded-md"
                    style={{ width: row.specW }}
                  />
                </div>
              </div>
              <SkeletonBlock className="h-[14px] w-9 rounded-md shrink-0" />
            </div>
          ))}
        </div>

        {/* 3-Column Utility Row */}
        <div className="pt-2 hairline-t grid grid-cols-3">
          <div className="py-2.5 flex justify-center">
            <SkeletonBlock className="h-[13px] w-12 rounded-md" />
          </div>
          <div className="py-2.5 flex justify-center hairline-x">
            <SkeletonBlock className="h-[13px] w-12 rounded-md" />
          </div>
          <div className="py-2.5 flex justify-center">
            <SkeletonBlock className="h-[13px] w-12 rounded-md" />
          </div>
        </div>
      </div>
    </SkeletonShell>
  );
};

/**
 * Compact stage skeleton displayed while an optical room photograph is decoding.
 */
export const StageMediaSkeleton: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <SkeletonShell
    durationSec={1.35}
    className={`absolute inset-0 z-10 skeleton-block ${className}`}
  >
    <div className="w-full h-full flex items-center justify-center p-6">
      <div className="w-[44%] h-[58%] rounded-xl skeleton-block-strong opacity-60" />
    </div>
  </SkeletonShell>
);

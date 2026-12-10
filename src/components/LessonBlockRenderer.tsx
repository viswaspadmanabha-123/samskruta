import {useState} from 'react';
import {ExternalLink, Eye, EyeOff, Volume2} from 'lucide-react';
import type {LessonContentBlock, TextRun} from '../types/learning';

interface LessonBlockRendererProps {
  blocks: LessonContentBlock[];
  hideTranslations?: boolean;
  onSpeakSanskrit?: (text: string) => void;
}

function renderRuns(runs: TextRun[]) {
  return runs.map((run, idx) => {
    let content: React.ReactNode = run.text;
    if (run.href) {
      return (
        <a
          key={idx}
          href={run.href}
          target={run.href.startsWith('http') ? '_blank' : undefined}
          rel={run.href.startsWith('http') ? 'noopener noreferrer' : undefined}
          className="text-[#1E3A8A] dark:text-[#7BA4FF] hover:underline font-medium"
        >
          {run.text}
        </a>
      );
    }
    if (run.bold) {
      content = <strong className="font-semibold text-[#1C1917] dark:text-[#F2EFE9]">{content}</strong>;
    }
    if (run.italic) {
      content = <em className="italic">{content}</em>;
    }
    if (run.dev) {
      return (
        <span key={idx} className="font-devanagari text-[1.05em] text-[#1C1917] dark:text-[#F2EFE9]">
          {content}
        </span>
      );
    }
    return <span key={idx}>{content}</span>;
  });
}

function RevealBlock({
  buttonLabel,
  heading,
  dev,
  text,
}: {
  buttonLabel: string;
  heading?: string;
  dev?: string;
  text: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E6E1D6] dark:border-white/12 bg-[#FAF9F6] dark:bg-[#111317] text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] transition-colors"
      >
        {open ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        <span>{open ? 'Hide' : buttonLabel}</span>
      </button>
      {open && (
        <div className="p-3.5 rounded-xl bg-[#F6F4EF] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] space-y-1 text-sm text-[#44403C] dark:text-[#D5D1C8]">
          {heading && <p className="font-semibold text-[#1C1917] dark:text-[#F2EFE9] font-devanagari">{heading}</p>}
          {dev && dev !== heading && (
            <p className="font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9]">{dev}</p>
          )}
          <p className="font-reading leading-relaxed">{text}</p>
        </div>
      )}
    </div>
  );
}

export default function LessonBlockRenderer({
  blocks,
  hideTranslations = false,
  onSpeakSanskrit,
}: LessonBlockRendererProps) {
  return (
    <div className="space-y-4 min-w-0">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'heading':
            return (
              <h3
                key={idx}
                className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9] pt-2"
              >
                {block.text}
              </h3>
            );

          case 'paragraph':
            return (
              <p
                key={idx}
                className="font-reading text-[15px] text-[#44403C] dark:text-[#D5D1C8] leading-relaxed"
              >
                {renderRuns(block.runs)}
              </p>
            );

          case 'blockquote':
            return (
              <blockquote
                key={idx}
                className="p-4 rounded-xl bg-[#F6F4EF] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] font-reading text-sm italic text-[#44403C] dark:text-[#D5D1C8]"
              >
                {block.text}
              </blockquote>
            );

          case 'callout':
            return (
              <div
                key={idx}
                className={`p-4 rounded-xl border text-sm leading-relaxed font-reading ${
                  block.tone === 'task'
                    ? 'bg-[#EEF2FA]/60 dark:bg-[#1A243B]/40 border-[#1E3A8A]/20 dark:border-[#6B96FF]/25 text-[#1C1917] dark:text-[#EAE6DD]'
                    : 'bg-[#F6F4EF] dark:bg-[#111317] border-[#E6E1D6] dark:border-white/[0.08] text-[#44403C] dark:text-[#D5D1C8]'
                }`}
              >
                {renderRuns(block.runs)}
              </div>
            );

          case 'example':
            return (
              <div
                key={idx}
                className="p-4 rounded-xl border border-[#E6E1D6] dark:border-white/[0.09] bg-[#FAF9F6] dark:bg-[#111317] space-y-2 min-w-0"
              >
                {block.dev && (
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-devanagari text-lg sm:text-xl text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed break-words min-w-0">
                      {block.dev}
                    </p>
                    {onSpeakSanskrit && (
                      <button
                        type="button"
                        onClick={() => onSpeakSanskrit(block.dev!)}
                        title="Listen to pronunciation"
                        className="p-1.5 rounded-lg text-[#57534E] dark:text-[#A4A097] hover:bg-[#E6E1D6]/50 dark:hover:bg-white/[0.08] shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
                {block.iast && !hideTranslations && (
                  <p className="font-reading text-xs italic text-[#78716C] dark:text-[#A4A097] break-words">
                    {block.iast}
                  </p>
                )}
                {block.meaning && !hideTranslations && (
                  <p className="font-reading text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                    {block.meaning}
                  </p>
                )}
                {block.pairs && block.pairs.length > 0 && !hideTranslations && (
                  <div className="pt-2 border-t border-[#E6E1D6]/70 dark:border-white/[0.06] space-y-1.5">
                    {block.pairs.map((pair, pIdx) => (
                      <div key={pIdx} className="flex flex-wrap items-baseline gap-2 text-xs">
                        <span className="font-devanagari text-sm font-medium text-[#1E3A8A] dark:text-[#7BA4FF]">
                          {pair.dev}
                        </span>
                        <span className="font-reading text-[#44403C] dark:text-[#D5D1C8]">
                          {pair.gloss}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {block.extra && block.extra.length > 0 && (
                  <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA] leading-relaxed">
                    {renderRuns(block.extra)}
                  </p>
                )}
              </div>
            );

          case 'formula':
            return (
              <div
                key={idx}
                className="flex flex-wrap items-center justify-center gap-2 p-3.5 rounded-xl bg-[#F6F4EF] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] text-xs font-semibold text-[#1E3A8A] dark:text-[#7BA4FF]"
              >
                {block.items.map((item, i) => (
                  <span key={i}>{item}</span>
                ))}
              </div>
            );

          case 'grid':
            return (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 min-w-0"
              >
                {block.items.map((item, gIdx) => (
                  <div
                    key={gIdx}
                    className="p-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] space-y-1"
                  >
                    {item.heading && (
                      <p className="text-xs font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                        {item.heading}
                      </p>
                    )}
                    {item.dev && item.dev !== item.heading && (
                      <p className="font-devanagari text-base text-[#1E3A8A] dark:text-[#7BA4FF]">
                        {item.dev}
                      </p>
                    )}
                    {item.sub && (
                      <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA] leading-relaxed">
                        {item.sub}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            );

          case 'compare':
            return (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {block.columns.map((col, cIdx) => (
                  <div
                    key={cIdx}
                    className="p-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] space-y-1"
                  >
                    <p className="text-xs font-semibold text-[#78716C] dark:text-[#A4A097]">
                      {col.title}
                    </p>
                    {col.dev && (
                      <p className="font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9]">
                        {col.dev}
                      </p>
                    )}
                    {col.text && (
                      <p className="font-reading text-xs text-[#44403C] dark:text-[#D5D1C8]">
                        {col.text}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            );

          case 'list': {
            const ListTag = block.ordered ? 'ol' : 'ul';
            return (
              <ListTag
                key={idx}
                className={`pl-5 space-y-1.5 font-reading text-sm text-[#44403C] dark:text-[#D5D1C8] ${
                  block.ordered ? 'list-decimal' : 'list-disc'
                }`}
              >
                {block.items.map((itemRuns, liIdx) => (
                  <li key={liIdx} className="leading-relaxed">
                    {renderRuns(itemRuns)}
                  </li>
                ))}
              </ListTag>
            );
          }

          case 'table':
            return (
              <div
                key={idx}
                className={`rounded-xl border border-[#E6E1D6] dark:border-white/[0.08] ${
                  block.headers.length >= 4 ? 'overflow-x-auto' : 'overflow-hidden'
                }`}
              >
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  {block.headers.length > 0 && (
                    <thead>
                      <tr className="bg-[#F6F4EF] dark:bg-[#111317] border-b border-[#E6E1D6] dark:border-white/[0.08]">
                        {block.headers.map((h, hIdx) => (
                          <th
                            key={hIdx}
                            className="px-3 py-2.5 font-semibold text-[#1C1917] dark:text-[#F2EFE9]"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody className="divide-y divide-[#E6E1D6]/70 dark:divide-white/[0.06]">
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[#FAF9F6] dark:hover:bg-[#1B1E24]">
                        {row.map((cell, cIdx) => {
                          const hasDevanagari = /[\u0900-\u097F]/.test(cell);
                          return (
                            <td
                              key={cIdx}
                              className={`px-3 py-2.5 text-[#44403C] dark:text-[#D5D1C8] align-top break-words ${
                                hasDevanagari
                                  ? 'font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9]'
                                  : 'font-reading'
                              }`}
                            >
                              {cell}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case 'reveal':
            return (
              <RevealBlock
                key={idx}
                buttonLabel={block.buttonLabel}
                heading={block.heading}
                dev={block.dev}
                text={block.text}
              />
            );

          case 'link':
            if (block.href.startsWith('#')) return null;
            return (
              <p key={idx}>
                <a
                  href={block.href}
                  target={block.external ? '_blank' : undefined}
                  rel={block.external ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] dark:text-[#7BA4FF] hover:underline"
                >
                  <span>{block.label}</span>
                  {block.external && <ExternalLink className="w-3 h-3" />}
                </a>
              </p>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}

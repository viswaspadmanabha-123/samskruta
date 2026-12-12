import {useMemo, useState} from 'react';
import HighlightedSelect from './HighlightedSelect';
import {
  analyzeChandasStanza,
  ASHTA_GANA_TABLE,
  CHANDAS_SAMPLES,
  COMMON_METERS,
} from '../utils/chandas';

export default function ChandasStudio() {
  const [selectedSampleId, setSelectedSampleId] = useState<string>(CHANDAS_SAMPLES[0].id);
  const [verseText, setVerseText] = useState<string>(CHANDAS_SAMPLES[0].text);

  const activeSample = useMemo(
    () => CHANDAS_SAMPLES.find((s) => s.id === selectedSampleId) ?? null,
    [selectedSampleId],
  );

  const stanza = useMemo(() => analyzeChandasStanza(verseText), [verseText]);

  const handleSelectSample = (id: string) => {
    setSelectedSampleId(id);
    const sample = CHANDAS_SAMPLES.find((s) => s.id === id);
    if (sample) setVerseText(sample.text);
  };

  const handleLoadMeterSample = (sampleId: string) => {
    handleSelectSample(sampleId);
    if (typeof window !== 'undefined') {
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Interactive Laghu-Guru & Meter Scanner */}
      <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-7 space-y-1">
            <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097]">
              Vedāṅga Chandas · छन्दःशास्त्रम्
            </p>
            <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
              Syllable Weight (Laghu–Guru) &amp; Meter Scanner
            </h2>
            <p className="font-reading text-xs sm:text-sm text-[#57534E] dark:text-[#B8B3AA]">
              Paste or edit any Sanskrit verse in Devanagari to inspect its syllable weight, trika gaṇas, and meter.
            </p>
          </div>

          <HighlightedSelect
            id="chandas-sample-select"
            label="Load Classic Example"
            value={selectedSampleId}
            onChange={handleSelectSample}
            className="lg:col-span-5"
          >
            {CHANDAS_SAMPLES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </HighlightedSelect>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <label
              htmlFor="chandas-verse-input"
              className="font-medium text-[#57534E] dark:text-[#A4A097]"
            >
              Devanagari Verse Input (one pāda per line, or separated by । / ॥)
            </label>
            {verseText.trim() !== '' && (
              <button
                type="button"
                onClick={() => setVerseText('')}
                className="text-xs text-[#78716C] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] underline underline-offset-2"
              >
                Clear
              </button>
            )}
          </div>
          <textarea
            id="chandas-verse-input"
            rows={3}
            value={verseText}
            onChange={(e) => setVerseText(e.target.value)}
            placeholder="धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः।"
            className="w-full rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#FAF9F6] dark:bg-[#111317] px-4 py-3 font-devanagari text-lg sm:text-xl text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#78716C]/70 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#6B96FF] leading-relaxed"
          />
          {activeSample && verseText.trim() === activeSample.text.trim() && (
            <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA]">
              {activeSample.source}: {activeSample.note}
            </p>
          )}
        </div>

        {/* Stanza-level Detection Banner */}
        {stanza.padas.length > 0 && (
          <div className="rounded-xl bg-[#EEF2FA]/75 dark:bg-[#1A243B] border border-[#1E3A8A]/20 dark:border-[#6B96FF]/30 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-[#1E3A8A] dark:text-[#93B4FF]">
                {stanza.stanzaMeter
                  ? `Detected Meter: ${stanza.stanzaMeter}`
                  : `Scanned ${stanza.padas.length} ${stanza.padas.length === 1 ? 'pāda' : 'pādas'}`}
              </p>
              {stanza.stanzaDetail && (
                <p className="text-xs text-[#44403C] dark:text-[#D5D1C8]">{stanza.stanzaDetail}</p>
              )}
            </div>
            <span className="text-xs font-medium text-[#1E3A8A] dark:text-[#93B4FF] tabular-nums">
              {stanza.totalSyllables} total syllables
            </span>
          </div>
        )}

        {/* Per-Pāda Syllable Scansion */}
        {stanza.padas.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E6E1D6] dark:border-white/12 p-6 text-center text-xs text-[#78716C] dark:text-[#A4A097]">
            Enter a Sanskrit verse in Devanagari or choose a classic example above to inspect syllable weights.
          </div>
        ) : (
          <div className="space-y-4">
            {stanza.padas.map((pada, pIdx) => (
              <div
                key={pIdx}
                className="rounded-xl border border-[#E6E1D6] dark:border-white/[0.08] bg-[#FAF9F6] dark:bg-[#111317] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#E6E1D6]/70 dark:border-white/[0.06]">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F2EFE9] tabular-nums">
                      Pāda {pIdx + 1}
                    </span>
                    <span className="text-xs text-[#78716C] dark:text-[#A4A097] tabular-nums">
                      · {pada.syllableCount} akṣaras · {pada.matraCount} mātrās
                    </span>
                  </div>
                  {pada.matches.length > 0 && (
                    <span className="text-xs font-medium text-[#1E3A8A] dark:text-[#8FB0FF]">
                      {pada.matches.map((m) => `${m.name} (${m.sanskritName})`).join(' · ')}
                    </span>
                  )}
                </div>

                {/* Syllables + Weight Markers */}
                <div className="flex flex-wrap gap-1.5">
                  {pada.syllables.map((syl, sIdx) => {
                    const isGuru = syl.weight === 'G';
                    return (
                      <div
                        key={sIdx}
                        title={
                          syl.pādāntaGuru
                            ? `${syl.reason} (optional Guru at pāda end)`
                            : syl.reason
                        }
                        className={`min-w-[2.5rem] px-2 py-1.5 rounded-lg border text-center transition-colors ${
                          isGuru
                            ? 'bg-[#EEF2FA] dark:bg-[#1A243B] border-[#1E3A8A]/25 dark:border-[#6B96FF]/35'
                            : 'bg-white dark:bg-[#16181D] border-[#E6E1D6] dark:border-white/10'
                        }`}
                      >
                        <span className="block font-devanagari text-base sm:text-lg text-[#1C1917] dark:text-[#F2EFE9] leading-snug">
                          {syl.text}
                        </span>
                        <span
                          className={`block text-[11px] font-mono tabular-nums ${
                            isGuru
                              ? 'font-semibold text-[#1E3A8A] dark:text-[#93B4FF]'
                              : 'text-[#78716C] dark:text-[#A4A097]'
                          }`}
                        >
                          {isGuru ? '— G' : syl.pādāntaGuru ? '◡ L*' : '◡ L'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Gaṇa Breakdown */}
                {(pada.ganas.length > 0 || pada.remainder) && (
                  <div className="pt-2 border-t border-[#E6E1D6]/70 dark:border-white/[0.06] flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="font-medium text-[#78716C] dark:text-[#A4A097]">Gaṇas:</span>
                    {pada.ganas.map((g, gIdx) => (
                      <span key={gIdx} className="text-[#1C1917] dark:text-[#F2EFE9]">
                        <span className="font-devanagari font-semibold text-[#1E3A8A] dark:text-[#93B4FF]">
                          {g.name}
                        </span>{' '}
                        <span className="font-mono text-[11px] text-[#78716C] dark:text-[#A4A097]">
                          ({g.pattern})
                        </span>
                      </span>
                    ))}
                    {pada.remainder && (
                      <span className="font-devanagari text-[#57534E] dark:text-[#B8B3AA]">
                        + {pada.remainder}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Rules of Laghu-Guru + Aṣṭa-Gaṇa Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097]">
              लघु-गुरु-नियमाः
            </p>
            <h3 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
              When is a Syllable Guru (Heavy)?
            </h3>
          </div>

          <div className="space-y-2.5 text-xs leading-relaxed">
            <div className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08]">
              <p className="font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                1. Long Vowel (दीर्घः) — 2 mātrās
              </p>
              <p className="text-[#57534E] dark:text-[#B8B3AA] mt-0.5">
                Any syllable with <span className="font-devanagari">आ, ई, ऊ, ॠ, ए, ऐ, ओ, औ</span> is Guru (—). Short{' '}
                <span className="font-devanagari">अ, इ, उ, ऋ, ऌ</span> alone are Laghu (◡, 1 mātrā).
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08]">
              <p className="font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                2. Anusvāra &amp; Visarga (सानुस्वारः विसर्गान्तः)
              </p>
              <p className="text-[#57534E] dark:text-[#B8B3AA] mt-0.5">
                A short vowel carrying <span className="font-devanagari">ं</span> or{' '}
                <span className="font-devanagari">ः</span> becomes Guru (e.g.,{' '}
                <span className="font-devanagari">तं, नः</span>).
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08]">
              <p className="font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                3. Before a Conjunct Consonant (संयोगे गुरुः)
              </p>
              <p className="text-[#57534E] dark:text-[#B8B3AA] mt-0.5">
                A short syllable immediately preceding a cluster like{' '}
                <span className="font-devanagari">र्म, क्ष, त्स, प्र</span> turns Guru: in{' '}
                <span className="font-devanagari">धर्म</span>, <span className="font-devanagari">ध</span> is Guru and{' '}
                <span className="font-devanagari">र्म</span> is Laghu.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08]">
              <p className="font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                4. Pāda End Option (वा पदान्ते)
              </p>
              <p className="text-[#57534E] dark:text-[#B8B3AA] mt-0.5">
                A short final syllable at the end of a quarter-verse (<span className="font-devanagari">L*</span>) may count as Guru to satisfy the meter.
              </p>
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097]">
              अष्टगणाः · Mnemonic:{' '}
              <span className="font-devanagari text-[#1E3A8A] dark:text-[#93B4FF]">
                यमाताराजभानसलगम्
              </span>
            </p>
            <h3 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
              The Eight Trika-Gaṇas (3-Syllable Feet)
            </h3>
            <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA]">
              Take any letter from <span className="font-devanagari">य-मा-ता-रा-ज-भा-न-स-ल-गम्</span> plus the next two syllables to read its 3-syllable weight pattern instantly.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E6E1D6] dark:border-white/[0.08]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F6F4EF] dark:bg-[#111317] border-b border-[#E6E1D6] dark:border-white/[0.08]">
                  <th className="px-3 py-2 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">Gaṇa</th>
                  <th className="px-3 py-2 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">Mnemonic</th>
                  <th className="px-3 py-2 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">Pattern</th>
                  <th className="px-3 py-2 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E1D6]/70 dark:divide-white/[0.06]">
                {ASHTA_GANA_TABLE.map((g) => (
                  <tr key={g.symbol} className="hover:bg-[#FAF9F6] dark:hover:bg-[#1B1E24]">
                    <td className="px-3 py-2 font-devanagari text-sm font-semibold text-[#1E3A8A] dark:text-[#93B4FF]">
                      {g.name}
                    </td>
                    <td className="px-3 py-2 font-devanagari text-sm text-[#1C1917] dark:text-[#F2EFE9]">
                      {g.mnemonic}
                    </td>
                    <td className="px-3 py-2 font-mono text-xs text-[#1C1917] dark:text-[#F2EFE9] tabular-nums whitespace-nowrap">
                      {g.code} ({g.pattern})
                    </td>
                    <td className="px-3 py-2 text-[#57534E] dark:text-[#B8B3AA]">{g.character}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Common Vedic & Classical Meters */}
      <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097]">
            प्रमुखानि छन्दांसि
          </p>
          <h3 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
            Essential Classical &amp; Vedic Meters
          </h3>
          <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA]">
            Recognizing these Vedic and classical meters unlocks the rhythm and word boundaries of the Vedas, Bhagavad Gītā, Upaniṣads, and Kāvya drama.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#E6E1D6] dark:border-white/[0.08]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F6F4EF] dark:bg-[#111317] border-b border-[#E6E1D6] dark:border-white/[0.08]">
                <th className="px-3 py-2.5 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">Meter</th>
                <th className="px-3 py-2.5 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">Syllables</th>
                <th className="px-3 py-2.5 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">Gaṇa Formula</th>
                <th className="px-3 py-2.5 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">Yati (Pause)</th>
                <th className="px-3 py-2.5 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">Notes</th>
                <th className="px-3 py-2.5 font-semibold text-right text-[#1C1917] dark:text-[#F2EFE9]">
                  Example
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E1D6]/70 dark:divide-white/[0.06]">
              {COMMON_METERS.map((m) => (
                <tr key={m.id} className="hover:bg-[#FAF9F6] dark:hover:bg-[#1B1E24] align-top">
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <span className="font-semibold text-[#1C1917] dark:text-[#F2EFE9] block">
                      {m.name}
                    </span>
                    <span className="font-devanagari text-xs text-[#78716C] dark:text-[#A4A097]">
                      {m.sanskritName}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-mono tabular-nums whitespace-nowrap text-[#1C1917] dark:text-[#F2EFE9]">
                    {m.syllables}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="font-devanagari text-sm text-[#1E3A8A] dark:text-[#93B4FF] block">
                      {m.ganaFormula}
                    </span>
                    <span className="font-mono text-[11px] text-[#78716C] dark:text-[#A4A097]">
                      {m.pattern}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 tabular-nums whitespace-nowrap text-[#57534E] dark:text-[#B8B3AA]">
                    {m.yati}
                  </td>
                  <td className="px-3 py-2.5 text-[#57534E] dark:text-[#B8B3AA] max-w-xs leading-relaxed">
                    {m.description}
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleLoadMeterSample(m.sampleId)}
                      className="text-xs font-medium text-[#1E3A8A] dark:text-[#93B4FF] hover:underline"
                    >
                      Scan example
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

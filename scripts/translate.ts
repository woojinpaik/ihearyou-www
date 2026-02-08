/**
 * Translate en.json into 71 other languages using Gemini 2.5 Flash.
 * Usage: GEMINI_API_KEY=... npx tsx scripts/translate.ts
 */
import { GoogleGenerativeAI } from '@google/generative-ai';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

const LOCALES_DIR = join(import.meta.dirname, '..', 'src', 'i18n', 'locales');

const localeLanguageNames: Record<string, string> = {
  af: 'Afrikaans', am: 'Amharic', ar: 'Arabic', hy: 'Armenian', az: 'Azerbaijani',
  bn: 'Bengali', bg: 'Bulgarian', my: 'Burmese', yue: 'Cantonese', ca: 'Catalan',
  'zh-cn': 'Simplified Chinese', 'zh-tw': 'Traditional Chinese',
  hr: 'Croatian', cs: 'Czech', da: 'Danish', nl: 'Dutch', et: 'Estonian',
  fil: 'Filipino', fi: 'Finnish', fr: 'French', gl: 'Galician', ka: 'Georgian',
  de: 'German', el: 'Greek', gu: 'Gujarati', he: 'Hebrew', hi: 'Hindi',
  hu: 'Hungarian', is: 'Icelandic', id: 'Indonesian', it: 'Italian',
  ja: 'Japanese', jv: 'Javanese', kn: 'Kannada', kk: 'Kazakh', km: 'Khmer',
  ko: 'Korean', lo: 'Lao', lv: 'Latvian', lt: 'Lithuanian', mk: 'Macedonian',
  ms: 'Malay', ml: 'Malayalam', mr: 'Marathi', mn: 'Mongolian', ne: 'Nepali',
  no: 'Norwegian', or: 'Odia', fa: 'Persian', pl: 'Polish',
  'pt-br': 'Brazilian Portuguese', pt: 'Portuguese',
  pa: 'Punjabi', ro: 'Romanian', ru: 'Russian', sr: 'Serbian',
  sk: 'Slovak', sl: 'Slovenian', es: 'Spanish', sw: 'Swahili', sv: 'Swedish',
  ta: 'Tamil', te: 'Telugu', th: 'Thai', tr: 'Turkish', uk: 'Ukrainian',
  ur: 'Urdu', uz: 'Uzbek', vi: 'Vietnamese', xh: 'Xhosa', zu: 'Zulu',
};

async function main() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Set GEMINI_API_KEY environment variable');
    process.exit(1);
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-preview-05-20' });

  const enJson = JSON.parse(readFileSync(join(LOCALES_DIR, 'en.json'), 'utf-8'));
  const keys = Object.keys(enJson);

  const targetLocales = Object.entries(localeLanguageNames);
  console.log(`Translating ${keys.length} keys into ${targetLocales.length} languages...`);

  let done = 0;
  const batchSize = 5;

  for (let i = 0; i < targetLocales.length; i += batchSize) {
    const batch = targetLocales.slice(i, i + batchSize);
    await Promise.all(batch.map(async ([locale, langName]) => {
      const outPath = join(LOCALES_DIR, `${locale}.json`);
      if (existsSync(outPath)) {
        done++;
        console.log(`[${done}/${targetLocales.length}] ${locale} — skipped (already exists)`);
        return;
      }

      const prompt = `Translate the following JSON from English to ${langName}.
Rules:
- Return ONLY valid JSON, no markdown fences or explanation.
- Keep all JSON keys exactly as-is (in English). Only translate the values.
- Keep placeholders like {year} unchanged.
- Keep brand names like "iHearYou", "Google Chirp 3" unchanged.
- Keep currency amounts ($20, $40, $400, $10, $1) unchanged.
- Keep numbers (72, 300K+, 66%, 2x, 2,000, 5,000, 60,000, etc.) unchanged.
- Adapt the tone and style naturally for ${langName} speakers.
- For the site_title, keep "iHearYou" as-is and translate the rest.

JSON to translate:
${JSON.stringify(enJson, null, 2)}`;

      try {
        const result = await model.generateContent(prompt);
        let text = result.response.text().trim();
        // Strip markdown fences if present
        text = text.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/i, '');
        const parsed = JSON.parse(text);
        writeFileSync(outPath, JSON.stringify(parsed, null, 2) + '\n', 'utf-8');
        done++;
        console.log(`[${done}/${targetLocales.length}] ${locale} (${langName}) — done`);
      } catch (err) {
        done++;
        console.error(`[${done}/${targetLocales.length}] ${locale} (${langName}) — ERROR:`, err instanceof Error ? err.message : err);
      }
    }));
  }

  console.log(`\nDone. ${done} locales processed.`);
}

main();

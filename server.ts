import 'dotenv/config';
import express from 'express';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI, Type} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.use(express.json({limit: '1mb'}));

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '0.0.0.0' ||
    lower === '::1' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  // Block private IPv4 literals
  const ipv4Match = lower.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, aStr, bStr] = ipv4Match;
    const a = Number(aStr);
    const b = Number(bStr);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

function normalizeGitHubUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname === 'github.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      // /owner/repo/blob/branch/path...
      if (parts.length >= 5 && parts[2] === 'blob') {
        const [owner, repo, , branch, ...rest] = parts;
        return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${rest.join('/')}`;
      }
    }
    return rawUrl;
  } catch {
    return rawUrl;
  }
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

function extractReadableTextFromHtml(html: string): {title: string; extractedText: string} {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1].replace(/\s+/g, ' ').trim()) : '';

  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, '\n')
    .replace(/<style[\s\S]*?<\/style>/gi, '\n')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '\n')
    .replace(/<(br|hr)\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|section|article|tr|li|h[1-6]|blockquote|pre)>/gi, '\n')
    .replace(/<(td|th)[^>]*>/gi, ' | ')
    .replace(/<[^>]+>/g, ' ');

  const decoded = decodeHtmlEntities(cleaned);
  const lines = decoded
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line) => line.length > 0);

  return {
    title,
    extractedText: lines.join('\n').slice(0, 28000),
  };
}

function formatApiError(err: unknown): {status: number; message: string} {
  if (err instanceof Error) {
    const msg = err.message || 'Unexpected error';
    if (msg.includes('GEMINI_API_KEY')) {
      return {status: 500, message: msg};
    }
    if (msg.includes('403') || msg.includes('PERMISSION_DENIED')) {
      return {
        status: 403,
        message: 'Gemini API permission denied. Please verify your API key in Settings > Secrets.',
      };
    }
    if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
      return {
        status: 429,
        message: 'Rate limit or quota reached on the Gemini API. Please retry shortly.',
      };
    }
    if (msg.includes('400') || msg.includes('API_KEY_INVALID')) {
      return {
        status: 400,
        message: 'Invalid Gemini API request or key. Please check Settings > Secrets.',
      };
    }
    return {status: 500, message: msg};
  }
  return {status: 500, message: 'Unknown server error'};
}

app.get('/api/health', (_req, res) => {
  res.json({ok: true});
});

app.post('/api/fetch-url', async (req, res) => {
  try {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!rawUrl) {
      res.status(400).json({error: 'Please enter a valid URL.'});
      return;
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      res.status(400).json({error: 'Invalid URL format. Include https://'});
      return;
    }

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      res.status(400).json({error: 'Only http and https URLs are supported.'});
      return;
    }

    if (isBlockedHostname(parsed.hostname)) {
      res.status(400).json({error: 'Private or local network URLs cannot be fetched.'});
      return;
    }

    // Handle GitHub repository root or /tree/branch URLs so users can pick any content file directly
    if (parsed.hostname === 'github.com') {
      const parts = parsed.pathname.replace(/\.git$/, '').split('/').filter(Boolean);
      const isRepoRoot = parts.length === 2;
      const isTreeView = parts.length >= 4 && parts[2] === 'tree';

      if (isRepoRoot || isTreeView) {
        const owner = parts[0];
        const repo = parts[1];
        let branch = isTreeView ? parts[3] : '';
        const prefixPath = isTreeView && parts.length > 4 ? `${parts.slice(4).join('/')}/` : '';

        if (!branch) {
          const repoMetaRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
            headers: {'User-Agent': 'Prajna-Sanskrit-Reader/1.0', Accept: 'application/vnd.github+json'},
          });
          if (!repoMetaRes.ok) {
            res.status(repoMetaRes.status).json({
              error: `GitHub repository ${owner}/${repo} returned HTTP ${repoMetaRes.status} (either private or not found). If it is private, use "Upload Local File" in the Validator to load files directly from your computer.`,
            });
            return;
          }
          const repoMeta = (await repoMetaRes.json()) as {default_branch?: string};
          branch = repoMeta.default_branch || 'main';
        }

        const treeRes = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
          {
            headers: {'User-Agent': 'Prajna-Sanskrit-Reader/1.0', Accept: 'application/vnd.github+json'},
          },
        );
        if (!treeRes.ok) {
          res.status(treeRes.status).json({
            error: `Could not list files in ${owner}/${repo} (${branch}).`,
          });
          return;
        }
        const treeData = (await treeRes.json()) as {
          tree?: Array<{path: string; type: string; size?: number}>;
        };
        const allowedExt = /\.(html?|json|md|txt|ya?ml|xml|js|jsx|ts|tsx|dart)$/i;
        const files = (treeData.tree ?? [])
          .filter(
            (item) =>
              item.type === 'blob' &&
              item.path.startsWith(prefixPath) &&
              allowedExt.test(item.path) &&
              !item.path.includes('node_modules/') &&
              !item.path.includes('package-lock.json'),
          )
          .slice(0, 120)
          .map((item) => ({
            path: item.path,
            size: item.size ?? 0,
            rawUrl: `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${item.path}`,
          }));

        res.json({
          mode: 'github-repo',
          title: `${owner}/${repo} (${branch})`,
          sourceUrl: rawUrl,
          files,
        });
        return;
      }
    }

    const targetUrl = normalizeGitHubUrl(rawUrl);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    const response = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Prajna-Sanskrit-Reader/1.0',
        Accept: 'text/html,text/plain,application/json,text/markdown;q=0.9,*/*;q=0.8',
      },
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      res.status(response.status).json({
        error: `Failed to fetch URL (HTTP ${response.status} ${response.statusText}).`,
      });
      return;
    }

    const contentType = response.headers.get('content-type') || '';
    const bodyText = await response.text();
    const isHtml = contentType.includes('text/html') || /<html|<body|<div/i.test(bodyText.slice(0, 800));

    if (isHtml) {
      const {title, extractedText} = extractReadableTextFromHtml(bodyText);

      if (
        /service suspended/i.test(title) ||
        /this service has been suspended by its owner/i.test(bodyText)
      ) {
        res.status(422).json({
          error:
            'This Render URL currently returns "Service Suspended by its owner". Resume the service in Render, or paste your public GitHub repository URL (e.g., https://github.com/username/repo) above to browse and validate your source files directly.',
        });
        return;
      }

      // If the site is a client-rendered SPA (#/ hash router) with very little static HTML text,
      // inspect same-origin script bundles for embedded Devanagari / Sanskrit blocks.
      if (extractedText.length < 160) {
        const scriptSrcMatches = Array.from(bodyText.matchAll(/<script[^>]+src=["']([^"']+)["']/gi))
          .map((m) => m[1])
          .slice(0, 4);
        const extractedDevanagariChunks: string[] = [];

        for (const src of scriptSrcMatches) {
          try {
            const scriptUrl = new URL(src, targetUrl).toString();
            const scriptRes = await fetch(scriptUrl, {
              headers: {'User-Agent': 'Prajna-Sanskrit-Reader/1.0'},
            });
            if (scriptRes.ok) {
              const jsText = await scriptRes.text();
              const matches = jsText.match(/["'`]([^"'`\n]{8,}[\u0900-\u097F][^"'`\n]*)["'`]/g);
              if (matches) {
                for (const m of matches.slice(0, 80)) {
                  extractedDevanagariChunks.push(m.slice(1, -1));
                }
              }
            }
          } catch {
            // Skip unreachable bundle
          }
        }

        if (extractedDevanagariChunks.length > 0) {
          res.json({
            mode: 'text',
            title: `${title || parsed.hostname} (extracted from SPA bundle)`,
            sourceUrl: targetUrl,
            rawLength: bodyText.length,
            extractedText: extractedDevanagariChunks.join('\n').slice(0, 28000),
          });
          return;
        }
      }

      res.json({
        mode: 'text',
        title: title || parsed.hostname,
        sourceUrl: targetUrl,
        rawLength: bodyText.length,
        extractedText,
      });
    } else {
      res.json({
        mode: 'text',
        title: parsed.pathname.split('/').pop() || parsed.hostname,
        sourceUrl: targetUrl,
        rawLength: bodyText.length,
        extractedText: bodyText.slice(0, 28000),
      });
    }
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'AbortError'
        ? 'Timed out while fetching the remote page (Render cold starts can take a few seconds—please try again).'
        : err instanceof Error
          ? err.message
          : 'Failed to fetch URL.';
    res.status(502).json({error: message});
  }
});

app.post('/api/validate-sanskrit', async (req, res) => {
  try {
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    const corpusHint = typeof req.body?.corpusHint === 'string' ? req.body.corpusHint.trim() : 'General Classical Sanskrit';
    const checkMode = typeof req.body?.checkMode === 'string' ? req.body.checkMode : 'full';

    if (!content) {
      res.status(400).json({error: 'Please provide Sanskrit verses, HTML, or text to validate.'});
      return;
    }

    const truncated = content.slice(0, 26000);
    const ai = getAiClient();

    const modeGuidance =
      checkMode === 'vedic'
        ? 'Focus closely on Vedic Sanskrit conventions including udātta/anudātta/svarita accent marks (\\u0951, \\u0952), Vedic sandhi, and Śrī Rudram / Chamakam / Upaniṣad recension accuracy.'
        : checkMode === 'sandhi-only'
          ? 'Focus especially on Sandhi joins, Padaccheda word boundaries, pada-end anusvāra vs makāra (म् vs ं), and visarga sandhi rules.'
          : 'Perform a comprehensive Sanskrit linguistic audit: Devanāgarī Unicode spelling/halant/vowel-sign typos, Sandhi & Padaccheda accuracy, Vibhakti/Lakāra/Samāsa grammatical correctness, Vedic svara placement if present, chandas/meter fit, and consistency between Sanskrit words and their English word-by-word meanings/translations.';

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Corpus / Text Context: ${corpusHint}\nAudit Mode: ${checkMode}\n\nAnalyze and validate the following Sanskrit study content:\n\n${truncated}`,
      config: {
        systemInstruction: `You are an expert Sanskrit philologist, Pāṇinian grammarian, and Vedic text editor. ${modeGuidance}
Be strict and accurate: do not invent errors if a verse is already grammatically and orthographically sound according to standard printed recensions (e.g. Gita Press / Nirnaya Sagar / Krishna Yajurveda Taittiriya recension).
If there ARE typos (like missing virāma/halant, wrong mātrā, broken conjuncts, anusvāra at end of half-verse instead of म्, wrong sandhi, mismatched padārtha meanings, or inconsistent IAST diacritics), report each clearly with the exact original snippet, the corrected snippet, the grammatical/orthographical explanation, and the relevant rule (e.g. "Pāṇini 8.3.23 मोऽनुस्वारः" or "Visarga Sandhi").
Also produce a clean, normalized structured representation (normalizedVerses) of the verses present in the input so the user can immediately preview or export the cleaned text for their website and Android flashcards.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.OBJECT,
              properties: {
                totalVersesChecked: {type: Type.INTEGER},
                issueCount: {type: Type.INTEGER},
                verdict: {type: Type.STRING, description: 'Short plain-English verdict such as Clean Text, Minor Typos Found, or Needs Grammar & Orthography Review'},
                overviewNotes: {type: Type.STRING},
              },
              required: ['totalVersesChecked', 'issueCount', 'verdict', 'overviewNotes'],
            },
            issues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: {type: Type.STRING},
                  verseRef: {type: Type.STRING},
                  severity: {type: Type.STRING, description: 'error | warning | suggestion'},
                  category: {
                    type: Type.STRING,
                    description: 'Orthography / Unicode | Sandhi | Grammar / Vibhakti | Vedic Svara | Translation Mismatch | Meter / Chandas',
                  },
                  originalSnippet: {type: Type.STRING},
                  suggestedFix: {type: Type.STRING},
                  explanation: {type: Type.STRING},
                  ruleReference: {type: Type.STRING},
                },
                required: [
                  'id',
                  'verseRef',
                  'severity',
                  'category',
                  'originalSnippet',
                  'suggestedFix',
                  'explanation',
                  'ruleReference',
                ],
              },
            },
            normalizedVerses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  ref: {type: Type.STRING},
                  devanagari: {type: Type.STRING},
                  iast: {type: Type.STRING},
                  padaccheda: {type: Type.STRING},
                  translation: {type: Type.STRING},
                  words: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        word: {type: Type.STRING},
                        iast: {type: Type.STRING},
                        rootOrStem: {type: Type.STRING},
                        grammarTag: {type: Type.STRING},
                        meaning: {type: Type.STRING},
                      },
                      required: ['word', 'iast', 'rootOrStem', 'grammarTag', 'meaning'],
                    },
                  },
                },
                required: ['ref', 'devanagari', 'iast', 'padaccheda', 'translation', 'words'],
              },
            },
          },
          required: ['summary', 'issues', 'normalizedVerses'],
        },
      },
    });

    const jsonText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(jsonText);
    res.json(parsed);
  } catch (err) {
    const {status, message} = formatApiError(err);
    res.status(status).json({error: message});
  }
});

app.post('/api/analyze-verse', async (req, res) => {
  try {
    const sanskrit = typeof req.body?.sanskrit === 'string' ? req.body.sanskrit.trim() : '';
    const translation = typeof req.body?.translation === 'string' ? req.body.translation.trim() : '';
    if (!sanskrit) {
      res.status(400).json({error: 'Sanskrit text is required.'});
      return;
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Sanskrit verse/line:\n${sanskrit}\n${translation ? `\nExisting translation:\n${translation}` : ''}`,
      config: {
        systemInstruction:
          'You are a Sanskrit scholar. Produce an accurate IAST transliteration, clean Padaccheda (word split), Anvaya (natural prose order), meter (chandas if identifiable), word-by-word grammatical breakdown (word, IAST, prātipadika/dhātu, grammatical tag, English meaning), and a clear English translation.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            devanagari: {type: Type.STRING},
            iast: {type: Type.STRING},
            padaccheda: {type: Type.STRING},
            anvaya: {type: Type.STRING},
            meter: {type: Type.STRING},
            translation: {type: Type.STRING},
            words: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: {type: Type.STRING},
                  iast: {type: Type.STRING},
                  rootOrStem: {type: Type.STRING},
                  grammarTag: {type: Type.STRING},
                  meaning: {type: Type.STRING},
                },
                required: ['word', 'iast', 'rootOrStem', 'grammarTag', 'meaning'],
              },
            },
          },
          required: ['devanagari', 'iast', 'padaccheda', 'anvaya', 'meter', 'translation', 'words'],
        },
      },
    });

    res.json(JSON.parse((response.text ?? '{}').trim()));
  } catch (err) {
    const {status, message} = formatApiError(err);
    res.status(status).json({error: message});
  }
});

app.post('/api/generate-exercise', async (req, res) => {
  try {
    const topic = typeof req.body?.topic === 'string' ? req.body.topic : 'mixed';
    const corpus = typeof req.body?.corpus === 'string' ? req.body.corpus : 'Bhagavad Gītā & Mukhyopaniṣads';
    const difficulty = typeof req.body?.difficulty === 'string' ? req.body.difficulty : 'intermediate';

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Generate 5 interactive Sanskrit grammar exercises.\nTopic focus: ${topic}\nCorpus focus: ${corpus}\nDifficulty: ${difficulty}`,
      config: {
        systemInstruction:
          'You are a Sanskrit Vyākaraṇa teacher designing daily grammar exercises grounded in authentic verses from Mukhyopaniṣads, Bhagavad Gītā, Aṣṭāvakra Gītā, Viṣṇu Sahasranāma, and Śrī Rudram/Chamakam. Ensure every Devanāgarī and IAST form is exact and orthographically verified.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: {type: Type.STRING},
              topic: {type: Type.STRING, description: 'Sandhi | Vibhakti | Lakāra | Samāsa'},
              sourceRef: {type: Type.STRING},
              prompt: {type: Type.STRING},
              sanskritFocus: {type: Type.STRING},
              iastFocus: {type: Type.STRING},
              options: {
                type: Type.ARRAY,
                items: {type: Type.STRING},
              },
              correctIndex: {type: Type.INTEGER},
              ruleName: {type: Type.STRING},
              explanation: {type: Type.STRING},
            },
            required: [
              'id',
              'topic',
              'sourceRef',
              'prompt',
              'sanskritFocus',
              'iastFocus',
              'options',
              'correctIndex',
              'ruleName',
              'explanation',
            ],
          },
        },
      },
    });

    res.json({questions: JSON.parse((response.text ?? '[]').trim())});
  } catch (err) {
    const {status, message} = formatApiError(err);
    res.status(status).json({error: message});
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

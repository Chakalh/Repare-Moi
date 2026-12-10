export interface WebSourceResult {
  title: string;
  url: string;
  source: string;
  snippet: string;
}

const FR_TO_EN_TERMS: Array<[RegExp, string]> = [
  [/ordinateur portable|pc portable|laptop/gi, 'laptop'],
  [/ordinateur|pc fixe|tour/gi, 'desktop pc'],
  [/ne démarre pas|demarre pas|allume pas|s'allume pas/gi, 'not booting'],
  [/bippe|bips|bip/gi, 'beeps'],
  [/mémoire vive|memoire vive|\bram\b/gi, 'ram'],
  [/surchauffe|chauffe|ventilateur|souffle/gi, 'overheating fan'],
  [/écran noir|ecran noir/gi, 'black screen'],
  [/batterie|accu/gi, 'battery'],
  [/chargeur|alimentation/gi, 'charger power'],
  [/machine à laver|lave-linge|lave linge/gi, 'washing machine'],
  [/lave-vaisselle|lave vaisselle/gi, 'dishwasher'],
  [/vidange|évacue|evacue/gi, 'drain'],
  [/fuite|fuit|goutte/gi, 'leak'],
  [/robinet|mitigeur|évier|evier/gi, 'faucet'],
  [/voiture|auto\b/gi, 'car'],
  [/moto|scooter/gi, 'motorcycle'],
  [/chaîne|chaine/gi, 'chain'],
  [/frein|freins|plaquette/gi, 'brake'],
  [/démarreur|demarreur|claque|clic/gi, 'starter clicking'],
  [/vélo|velo/gi, 'bicycle'],
  [/trottinette/gi, 'electric scooter'],
  [/crevaison|pneu/gi, 'tire puncture'],
  [/chaussure|semelle/gi, 'shoe sole'],
  [/fermeture éclair|fermeture eclair|zip/gi, 'zipper'],
  [/perceuse|visseuse/gi, 'drill'],
];

const STOP_WORDS = new Set([
  'mon', 'ma', 'mes', 'le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'et', 'ou',
  'est', 'sont', 'il', 'elle', 'qui', 'que', 'quoi', 'ne', 'pas', 'plus', 'avec',
  'pour', 'dans', 'sur', 'au', 'aux', 'fait', 'faire', 'fois', 'quand', 'tres', 'très',
  'probleme', 'problème', 'panne', 'souci',
]);

function stripHtmlAndDecode(input: string): string {
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const EN_STOP_WORDS = new Set(['not', 'no', 'the', 'and', 'for', 'with', 'from', 'that', 'this']);

function buildKeywords(description: string): { frQuery: string; enQuery: string; symptomQuery: string } {
  const cleaned = description
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .trim();

  const frTokens = cleaned
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  const frQuery = frTokens.slice(0, 5).join(' ') || cleaned.slice(0, 60);

  let translated = cleaned;
  for (const [pattern, replacement] of FR_TO_EN_TERMS) {
    translated = translated.replace(pattern, ` ${replacement} `);
  }
  const enTokens = Array.from(
    new Set(
      translated
        .split(/\s+/)
        .filter((w) => w.length >= 1 && !STOP_WORDS.has(w) && !EN_STOP_WORDS.has(w))
    )
  );
  const enQuery = enTokens.slice(0, 4).join(' ') || frQuery;
  // Prioritize specific symptom/component tokens over generic device names
  const nonGeneric = enTokens.filter((t) => !['laptop', 'desktop', 'pc', 'car', 'motorcycle'].includes(t));
  const symptomQuery = (nonGeneric.length > 0 ? nonGeneric : enTokens).slice(0, 3).join(' ') || frQuery;

  return { frQuery, enQuery, symptomQuery };
}

function pickStackExchangeSite(category: string): string {
  const c = category.toLowerCase();
  if (c.includes('ordinateur') || c.includes('pc') || c.includes('info')) return 'superuser';
  if (c.includes('auto') || c.includes('moto')) return 'mechanics';
  if (c.includes('mobilit') || c.includes('vélo') || c.includes('velo')) return 'bicycles';
  return 'diy';
}

async function fetchIfixitSources(query: string, baseUrl: string, label: string): Promise<WebSourceResult[]> {
  if (!query) return [];
  try {
    const resp = await fetch(
      `${baseUrl}/api/2.0/suggest/${encodeURIComponent(query)}?doctypes=guide,answers`,
      {
        headers: { 'User-Agent': 'RepareEtMoi/1.0' },
        signal: AbortSignal.timeout(2200),
      }
    );
    if (!resp.ok) return [];
    const data = (await resp.json()) as {
      results?: Array<{
        title?: string;
        display_title?: string;
        url?: string;
        summary?: string;
        subject?: string;
        dataType?: string;
      }>;
    };
    return (data.results || [])
      .filter((item) => item.url && (item.title || item.display_title))
      .slice(0, 2)
      .map((item) => ({
        title: stripHtmlAndDecode(item.display_title || item.title || 'Guide de réparation'),
        url: item.url!.startsWith('http') ? item.url! : `${baseUrl}${item.url}`,
        source: label,
        snippet: stripHtmlAndDecode(
          item.summary || item.subject || 'Tutoriel de réparation étape par étape sur iFixit.'
        ).slice(0, 220),
      }));
  } catch {
    return [];
  }
}

async function fetchStackExchangeSources(query: string, site: string): Promise<WebSourceResult[]> {
  if (!query) return [];
  try {
    const searchUrl = `https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&answers=1&pagesize=3&site=${site}&q=${encodeURIComponent(query)}`;
    const resp = await fetch(searchUrl, {
      headers: { 'User-Agent': 'RepareEtMoi/1.0' },
      signal: AbortSignal.timeout(2200),
    });
    if (!resp.ok) return [];
    const data = (await resp.json()) as {
      items?: Array<{
        question_id: number;
        title: string;
        link: string;
        score: number;
        answer_count: number;
        is_answered?: boolean;
      }>;
    };
    const items = (data.items || []).slice(0, 3);
    if (items.length === 0) return [];

    // Récupère rapidement les meilleures réponses pour enrichir le recoupement
    const ids = items.map((i) => i.question_id).join(';');
    const answerByQuestion = new Map<number, string>();
    try {
      const ansResp = await fetch(
        `https://api.stackexchange.com/2.3/questions/${ids}/answers?order=desc&sort=votes&pagesize=5&site=${site}&filter=withbody`,
        {
          headers: { 'User-Agent': 'RepareEtMoi/1.0' },
          signal: AbortSignal.timeout(1800),
        }
      );
      if (ansResp.ok) {
        const ansData = (await ansResp.json()) as {
          items?: Array<{ question_id: number; body?: string; is_accepted?: boolean }>;
        };
        for (const ans of ansData.items || []) {
          if (!answerByQuestion.has(ans.question_id) || ans.is_accepted) {
            if (ans.body) {
              answerByQuestion.set(ans.question_id, stripHtmlAndDecode(ans.body).slice(0, 220));
            }
          }
        }
      }
    } catch {
      // Ignore answer snippet failure; question links remain valid
    }

    const siteLabelMap: Record<string, string> = {
      superuser: 'StackExchange SuperUser',
      mechanics: 'StackExchange Mechanics',
      bicycles: 'StackExchange Bicycles',
      diy: 'StackExchange DIY',
    };

    return items.map((item) => ({
      title: stripHtmlAndDecode(item.title),
      url: item.link,
      source: siteLabelMap[site] || `StackExchange (${site})`,
      snippet:
        answerByQuestion.get(item.question_id) ||
        `Discussion résolue (${item.answer_count} réponses, score ${item.score}).`,
    }));
  } catch {
    return [];
  }
}

async function fetchWikipediaSources(query: string): Promise<WebSourceResult[]> {
  if (!query) return [];
  try {
    const resp = await fetch(
      `https://fr.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&srlimit=2`,
      {
        headers: { 'User-Agent': 'RepareEtMoi/1.0' },
        signal: AbortSignal.timeout(2000),
      }
    );
    if (!resp.ok) return [];
    const data = (await resp.json()) as {
      query?: {
        search?: Array<{ pageid: number; title: string; snippet: string }>;
      };
    };
    return (data.query?.search || []).slice(0, 2).map((item) => ({
      title: stripHtmlAndDecode(item.title),
      url: `https://fr.wikipedia.org/?curid=${item.pageid}`,
      source: 'Wikipédia FR',
      snippet: `${stripHtmlAndDecode(item.snippet).slice(0, 200)}…`,
    }));
  } catch {
    return [];
  }
}

export async function crossReferenceWebSources(
  description: string,
  category: string
): Promise<WebSourceResult[]> {
  const { frQuery, enQuery, symptomQuery } = buildKeywords(description || category);
  const seSite = pickStackExchangeSite(category);

  const settled = await Promise.allSettled([
    fetchStackExchangeSources(enQuery, seSite),
    fetchWikipediaSources(frQuery),
    fetchIfixitSources(symptomQuery, 'https://www.ifixit.com', 'iFixit'),
    fetchIfixitSources(frQuery.split(' ').slice(0, 2).join(' '), 'https://fr.ifixit.com', 'iFixit FR'),
  ]);

  const combined: WebSourceResult[] = [];
  const seenUrls = new Set<string>();

  for (const result of settled) {
    if (result.status === 'fulfilled') {
      for (const item of result.value) {
        if (!seenUrls.has(item.url)) {
          seenUrls.add(item.url);
          combined.push(item);
        }
      }
    }
  }

  return combined.slice(0, 6);
}

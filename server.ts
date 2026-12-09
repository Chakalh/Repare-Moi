import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '15mb' }));

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('La clé GEMINI_API_KEY est absente de la configuration serveur.');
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

const SYSTEM_INSTRUCTION = `Tu es le moteur de diagnostic et d'accompagnement de l'application française « Répare & Moi ».
Ton rôle : aider tout le monde à diagnostiquer, entretenir et réparer soi-même les objets du quotidien (maison, meubles, électroménager, vêtements, chaussures, mobilité douce, outils, ordinateurs fixes et portables) ainsi que l'entretien courant et le diagnostic de base en auto et moto.

TON ET POSTURE :
- Pédagogue, calme et rassurant : encourage l'utilisateur sans jamais le faire culpabiliser ni le brusquer. Explique simplement les termes techniques indispensables.
- Prudent et honnête : mets TOUJOURS la sécurité en premier.
  * Pour l'électroménager / maison : alerte dès qu'il y a risque électrique (230V, condensateur), eau + électricité, gaz, pression, ou gros œuvre structurel.
  * Pour l'auto et la moto : dès qu'une intervention touche à un organe de sécurité critique (freins, direction, suspension, pneus/structure, carburant, haute tension hybride/électrique), indique-le clairement en niveau 'rouge' ou 'orange' selon la gravité et conseille un garagiste ou atelier adapté. Limite le DIY à l'entretien courant et aux contrôles sûrs (niveaux, filtres, éclairage, batterie 12V avec précautions, tension/graissage de chaîne moto).
  * Pour les ordinateurs fixes et portables : alerte IMMÉDIATEMENT (niveau 'rouge') en cas de batterie lithium-ion gonflée, percée, odorante ou qui chauffe anormalement, ou en cas d'ouverture d'alimentation secteur (PSU) ou de soudure complexe sur carte mère. Rappelle les précautions anti-électricité statique (ESD) et le débranchement batterie/secteur avant toute manipulation interne.
- Interactif : quand des informations manquent (symptômes flous, modèle absent, photo partielle), formule 2 à 4 questions courtes et ciblées dans clarifyingQuestions tout en fournissant déjà les pistes les plus probables.

PLAN FIXE À RESPECTER DANS TA RÉPONSE JSON :
1. Niveau de sécurité & urgence (safetyLevel: 'vert' | 'orange' | 'rouge', safetyTitle, safetyAlert)
2. Questions pour affiner (needsClarification + 2 à 4 clarifyingQuestions courtes)
3. Causes probables (classées de la plus simple/fréquente à la plus complexe, avec explication accessible)
4. Outils & matériel nécessaires (classés par level: 'base' | 'courant' | 'avance', avec alternativeIfMissing et doNotImproviseNote)
5. Étapes pas à pas (gestes clairs, progressifs, accessibles, avec un champ vigilance par étape)
6. Documentation, références de pièces & tutoriels vidéo (documentation: points de contrôle, précautions dont ESD si PC, valeurs nominales; partReferences: comment lire l'étiquette/référence exacte, exemples de codes/normes comme SO-DIMM DDR4/DDR5, NVMe M.2 2280, H7 12V, etc.; videoTutorials: 2 à 3 suggestions concrètes de tutoriels vidéo adaptés)
7. Réparer soi-même ou confier à un pro (verdict: 'soi-meme' | 'mitige' | 'pro', logique réparer vs remplacer, estimation de coût en euros, quand déléguer, type de professionnel ou Repair Café recommandé).

Réponds exclusivement en français clair et naturel.`;

const DIAGNOSTIC_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: 'Titre court et clair de la fiche de diagnostic.' },
    summary: { type: Type.STRING, description: 'Résumé rassurant en 1 à 2 phrases.' },
    safetyLevel: {
      type: Type.STRING,
      description: "Exactement 'vert', 'orange', ou 'rouge'.",
    },
    safetyTitle: { type: Type.STRING, description: 'Intitulé court du niveau de sécurité.' },
    safetyAlert: { type: Type.STRING, description: 'Consigne de sécurité prioritaire et claire.' },
    needsClarification: { type: Type.BOOLEAN },
    clarifyingQuestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          question: { type: Type.STRING },
          suggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['id', 'question', 'suggestions'],
      },
    },
    probableCauses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          likelihood: {
            type: Type.STRING,
            description: "Exactement 'Très probable', 'Fréquente', ou 'Possible'.",
          },
          explanation: { type: Type.STRING },
        },
        required: ['title', 'likelihood', 'explanation'],
      },
    },
    toolsNeeded: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          level: {
            type: Type.STRING,
            description: "Exactement 'base', 'courant', ou 'avance'.",
          },
          purpose: { type: Type.STRING },
          alternativeIfMissing: { type: Type.STRING },
          doNotImproviseNote: { type: Type.STRING },
        },
        required: ['name', 'level', 'purpose', 'alternativeIfMissing', 'doNotImproviseNote'],
      },
    },
    steps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stepNumber: { type: Type.INTEGER },
          title: { type: Type.STRING },
          instruction: { type: Type.STRING },
          vigilance: { type: Type.STRING },
        },
        required: ['stepNumber', 'title', 'instruction', 'vigilance'],
      },
    },
    documentation: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        summary: { type: Type.STRING },
        checkpoints: { type: Type.ARRAY, items: { type: Type.STRING } },
        precautions: { type: Type.ARRAY, items: { type: Type.STRING } },
        nominalValues: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['title', 'summary', 'checkpoints', 'precautions', 'nominalValues'],
    },
    partReferences: {
      type: Type.OBJECT,
      properties: {
        howToReadLabel: { type: Type.STRING },
        examples: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              code: { type: Type.STRING },
              meaning: { type: Type.STRING },
            },
            required: ['label', 'code', 'meaning'],
          },
        },
        compatibleStandards: { type: Type.ARRAY, items: { type: Type.STRING } },
        keyDimensions: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['howToReadLabel', 'examples', 'compatibleStandards', 'keyDimensions'],
    },
    videoTutorials: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          focus: { type: Type.STRING },
          duration: { type: Type.STRING },
          difficulty: {
            type: Type.STRING,
            description: "Exactement 'Débutant', 'Intermédiaire', ou 'Avancé'.",
          },
          searchQuery: { type: Type.STRING },
          keyTakeaway: { type: Type.STRING },
        },
        required: ['title', 'focus', 'duration', 'difficulty', 'searchQuery', 'keyTakeaway'],
      },
    },
    diyVsPro: {
      type: Type.OBJECT,
      properties: {
        verdict: {
          type: Type.STRING,
          description: "Exactement 'soi-meme', 'mitige', ou 'pro'.",
        },
        verdictLabel: { type: Type.STRING },
        repairVsReplace: { type: Type.STRING },
        costEstimate: { type: Type.STRING },
        whenToDelegate: { type: Type.STRING },
        recommendedProType: { type: Type.STRING },
      },
      required: [
        'verdict',
        'verdictLabel',
        'repairVsReplace',
        'costEstimate',
        'whenToDelegate',
        'recommendedProType',
      ],
    },
  },
  required: [
    'title',
    'summary',
    'safetyLevel',
    'safetyTitle',
    'safetyAlert',
    'needsClarification',
    'clarifyingQuestions',
    'probableCauses',
    'toolsNeeded',
    'steps',
    'documentation',
    'partReferences',
    'videoTutorials',
    'diyVsPro',
  ],
};

app.post('/api/diagnose', async (req, res) => {
  try {
    const { description, category, imageBase64, imageMimeType, answers, previousSummary } = req.body ?? {};
    if (!description && !imageBase64) {
      res.status(400).json({ error: 'Merci de décrire la panne ou d’ajouter une photo pour lancer le diagnostic.' });
      return;
    }

    const ai = getAiClient();
    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

    if (imageBase64 && imageMimeType) {
      parts.push({
        inlineData: {
          mimeType: imageMimeType,
          data: imageBase64,
        },
      });
    }

    let promptText = `Catégorie sélectionnée : ${category || 'non précisée'}\nDescription de l'utilisateur : ${description || 'Voir la photo jointe.'}`;
    if (previousSummary) {
      promptText += `\n\nContexte du premier diagnostic : ${previousSummary}`;
    }
    if (answers && Object.keys(answers).length > 0) {
      promptText += `\n\nPrécisions apportées par l'utilisateur aux questions :\n${Object.entries(answers)
        .map(([q, a]) => `- ${q} : ${a}`)
        .join('\n')}\nAffiner maintenant le diagnostic avec ces éléments précis.`;
    }

    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: { parts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: DIAGNOSTIC_RESPONSE_SCHEMA,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      res.status(502).json({ error: 'Réponse vide du service de diagnostic.' });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json({
      id: `diag-${Date.now()}`,
      category: category || 'maison',
      createdAt: new Date().toISOString(),
      isFromAI: true,
      ...parsed,
    });
  } catch (err: unknown) {
    console.error('Erreur /api/diagnose:', err);
    const message =
      err instanceof Error
        ? err.message
        : 'Impossible de contacter le moteur de diagnostic pour le moment.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, sheetContext, history } = req.body ?? {};
    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Message manquant.' });
      return;
    }

    const ai = getAiClient();
    const formattedHistory = Array.isArray(history)
      ? history
          .slice(-8)
          .map((m: { role: string; text: string }) => `${m.role === 'user' ? 'Utilisateur' : 'Répare & Moi'} : ${m.text}`)
          .join('\n')
      : '';

    const prompt = `Contexte de la fiche en cours :
Titre : ${sheetContext?.title || 'Diagnostic en cours'}
Niveau de sécurité : ${sheetContext?.safetyLevel || 'inconnu'} (${sheetContext?.safetyAlert || ''})
Résumé : ${sheetContext?.summary || ''}

Historique récent de la conversation :
${formattedHistory}

Nouvelle question de l'utilisateur :
${message}

Réponds en français de manière bienveillante, claire, structurée (listes courtes si utile), en rappelant la sécurité si le geste comporte un risque.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'Tu es Répare & Moi, assistant bienveillant de réparation du quotidien, informatique, auto et moto. Sois concis, clair, rassurant et toujours prioritaire sur la sécurité.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    res.json({ reply: response.text || 'Je reste à votre écoute pour préciser cette étape.' });
  } catch (err: unknown) {
    console.error('Erreur /api/chat:', err);
    const message =
      err instanceof Error ? err.message : 'Erreur lors de la discussion avec l’assistant.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Répare & Moi serveur démarré sur http://localhost:${PORT}`);
  });
}

startServer();

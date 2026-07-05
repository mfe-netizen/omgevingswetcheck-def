import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();

app.use(express.json());

// Initialize GoogleGenAI client
// Use process.env.GEMINI_API_KEY. Defaulting to a safe key lookup pattern
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const DSO_API_KEY = "3b248f69-e72c-4e05-8d61-0a390fa43954";

// 1. Suggestions endpoint from PDOK Locatieserver (Free & highly accurate Dutch geocoder)
app.get("/api/address/suggest", async (req, res) => {
  try {
    const q = req.query.q as string;
    if (!q || q.length < 2) {
      return res.json({ suggestions: [] });
    }

    // Call the Dutch Locatieserver suggest endpoint
    const url = `https://api.pdok.nl/bzk/locatieserver/v3/suggest?q=${encodeURIComponent(
      q
    )}&fq=type:adres&rows=5`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`PDOK Suggesters returned status ${response.status}`);
    }
    const data = await response.json();
    
    const suggestions = (data.response?.docs || []).map((doc: any) => ({
      id: doc.id,
      weergavenaam: doc.weergavenaam,
      score: doc.score,
    }));

    res.json({ suggestions });
  } catch (error: any) {
    console.error("Error fetching address suggestions:", error);
    res.status(500).json({ error: "Fout bij ophalen van adressen." });
  }
});

// 2. Lookup endpoint to get full details of selected address from PDOK
app.get("/api/address/lookup", async (req, res) => {
  try {
    const id = req.query.id as string;
    if (!id) {
      return res.status(400).json({ error: "Adres-ID is verplicht." });
    }

    const url = `https://api.pdok.nl/bzk/locatieserver/v3/lookup?id=${encodeURIComponent(
      id
    )}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`PDOK Lookup returned status ${response.status}`);
    }
    const data = await response.json();
    const doc = data.response?.docs?.[0];

    if (!doc) {
      return res.status(404).json({ error: "Adres niet gevonden." });
    }

    // Parse coordinates and metadata
    const wkt = doc.centroide_rd || ""; // e.g. "POINT(141234 456789)"
    const coordsMatch = wkt.match(/POINT\(([\d.]+)\s+([\d.]+)\)/);
    const rdCoords = coordsMatch ? { x: parseFloat(coordsMatch[1]), y: parseFloat(coordsMatch[2]) } : null;

    res.json({
      id: doc.id,
      straatnaam: doc.straatnaam,
      huisnummer: doc.huisnummer,
      huisletter: doc.huisletter || "",
      huisnummertoevoeging: doc.huisnummertoevoeging || "",
      postcode: doc.postcode,
      woonplaatsnaam: doc.woonplaatsnaam,
      gemeentenaam: doc.gemeentenaam,
      gemeentecode: doc.gemeentecode,
      centroide_ll: doc.centroide_ll || "", // "POINT(lon lat)"
      rdCoords,
    });
  } catch (error: any) {
    console.error("Error looking up address:", error);
    res.status(500).json({ error: "Fout bij ophalen van adresgegevens." });
  }
});

// 3. Vergunningcheck endpoint combining DSO and Gemini AI rules engine
app.post("/api/dso-check", async (req, res) => {
  try {
    const { address, activity, answers } = req.body;

    if (!activity) {
      return res.status(400).json({ error: "Activiteit is verplicht." });
    }

    // Attempt to connect or check against DSO Production API using key provided
    let dsoConnectionStatus = "untested";
    let dsoMetadata: any = null;

    try {
      // In DSO, we can query the 'omgevingsplannen' or general services using the key
      // Let's attempt a quick query to test key/connection in Production.
      // This is the DSO API registry endpoint for public production services
      const dsoUrl = "https://api.omgevingswet.overheid.nl/locaties/v1/omgevingsplannen?rows=1";
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000); // short timeout to keep app fast

      const dsoRes = await fetch(dsoUrl, {
        headers: {
          "X-Api-Key": DSO_API_KEY,
          "Accept": "application/json"
        },
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      dsoConnectionStatus = dsoRes.status === 200 ? "connected" : `status_${dsoRes.status}`;
      if (dsoRes.status === 200) {
        dsoMetadata = await dsoRes.json();
      }
    } catch (e: any) {
      dsoConnectionStatus = `error: ${e.message}`;
    }

    console.log(`DSO Production API [Key: 3b248f...0fa43954] - Status: ${dsoConnectionStatus}`);

    // Create a precise query for Gemini to act as a Dutch Omgevingswet advisor
    const answersText = Object.entries(answers || {})
      .map(([key, val]) => `- Vraag: ${key}, Antwoord: ${val}`)
      .join("\n");

    const addressText = address
      ? `Adres: ${address.straatnaam} ${address.huisnummer}${address.huisletter}, ${address.postcode} ${address.woonplaatsnaam} (Gemeente: ${address.gemeentenaam})`
      : "Geen specifiek adres opgegeven (landelijke basisregels van toepassing)";

    const prompt = `
Je bent de meest deskundige digitale adviseur voor de Nederlandse Omgevingswet (Bbl - Besluit bouwwerken leefomgeving en omgevingsplannen).
Geef een uiterst betrouwbare, op feiten gebaseerde vergunningsbeoordeling voor een particuliere burger.

Gegevens van het project:
- Activiteit: ${activity}
- ${addressText}
- Gekozen antwoorden door de gebruiker:
${answersText}

DSO API status op de achtergrond: ${dsoConnectionStatus}

Evalueer deze plannen tegen de Omgevingswet regels (zoals achtererfgebied bepalingen, maximale hoogtes, monumentenstatus, afstand tot erfgrens, en lokale gemeentelijke leges).
Bepaal de status:
- "vrij" (volledig vergunningvrij voor zowel technisch als ruimtelijk deel)
- "plichtig" (omgevingsvergunning of voorafgaande melding is vereist)
- "twijfel" (nadere controle nodig door de gemeente of lokale omgevingsplan afwijkingen)

Geef antwoord in het Nederlands in een strak gestructureerd JSON formaat. Wees professioneel, bemoedigend en helder. Leg de nadruk op hoe de gebruiker ondersteuning kan krijgen bij het aanvragen van de vergunning via onze professionele diensten op de website.
`;

    // Run Gemini using @google/genai recommended API
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Je bent een deskundige op het gebied van de Nederlandse Omgevingswet en omgevingsvergunningen voor particulieren.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: {
              type: Type.STRING,
              description: "Must be exactly 'vrij', 'plichtig', or 'twijfel'.",
            },
            title: {
              type: Type.STRING,
              description: "Short headline of the outcome (e.g. 'Vergunningvrij onder voorwaarden' or 'Vergunning verplicht').",
            },
            reason: {
              type: Type.STRING,
              description: "Detailed legal and understandable Dutch explanation referring to the Omgevingswet, Bbl, and local parameters.",
            },
            aandachtspunten: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 to 5 critical checkmarks or technical points (e.g. constructieve veiligheid, burenrecht, erfgrens).",
            },
            vervolgstappen: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Actionable steps on how to apply or proceed.",
            },
            kostenIndicatie: {
              type: Type.STRING,
              description: "An estimate of the municipal leges costs (fees) and how we can support them.",
            },
          },
          required: [
            "status",
            "title",
            "reason",
            "aandachtspunten",
            "vervolgstappen",
            "kostenIndicatie",
          ],
        },
      },
    });

    const resultText = response.text || "{}";
    const resultJson = JSON.parse(resultText);

    res.json({
      ...resultJson,
      dsoConnectionStatus,
    });
  } catch (error: any) {
    console.error("Error in dso-check:", error);
    res.status(500).json({ error: "Er is een fout opgetreden bij de vergunningcheck." });
  }
});

// 4. Lead submission endpoint for getting professional support
app.post("/api/support-request", async (req, res) => {
  try {
    const { name, email, phone, address, activity, message, resultSummary } = req.body;
    console.log("Nieuwe vergunning-ondersteuningsaanvraag ontvangen:", {
      name,
      email,
      phone,
      address,
      activity,
      message,
      resultSummary,
    });

    // In a real application, we would save this to Firestore or send an email.
    // For now we return a wonderful success response.
    res.json({
      success: true,
      message: "Bedankt! We hebben je aanvraag ontvangen en nemen binnen 24 uur contact met je op.",
    });
  } catch (error: any) {
    console.error("Error submitting support request:", error);
    res.status(500).json({ error: "Fout bij verzenden van aanvraag." });
  }
});

// Setup Vite or static file serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

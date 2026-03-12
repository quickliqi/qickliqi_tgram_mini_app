import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini for the "Swarm" logic
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- PART 3: THE EDGE FUNCTION API CONTRACT ---

  /**
   * POST /api/swarm/deploy
   * Triggers the Scraper agent to hunt for properties.
   */
  app.post("/api/swarm/deploy", async (req, res) => {
    const { target_area, criteria } = req.body;
    
    // Simulate Swarm Logic
    console.log(`[Swarm] Deploying scraper to ${target_area}...`);
    
    // In a real scenario, this would trigger a background job or another agent
    const mockTriggers = [
      { address: "123 Maple St", score: 8.5, reason: "Tax Delinquent" },
      { address: "456 Oak Ave", score: 7.2, reason: "Price Drop" },
      { address: "789 Pine Rd", score: 9.1, reason: "Inherited / Vacant" }
    ];

    res.json({
      status: "DEPLOYED",
      agent: "scraper-agent",
      job_id: Math.random().toString(36).substring(7),
      found_triggers: mockTriggers
    });
  });

  /**
   * POST /api/deal/analyze
   * Ingests an address, estimates ARV and Repairs, and outputs the MAO.
   * Formula: MAO = (ARV * 0.70) - Repairs - Assignment_Fee
   */
  app.post("/api/deal/analyze", async (req, res) => {
    const { address, sqft, year_built } = req.body;

    // Use Gemini to "estimate" ARV and Repairs based on mock data/logic
    // In production, this would hit Zillow/PropStream APIs
    const arv = 350000; // Mocked
    const repairs = 45000; // Mocked
    const assignment_fee = 10000;
    
    const mao = (arv * 0.70) - repairs - assignment_fee;

    res.json({
      address,
      analysis: {
        arv,
        repairs,
        assignment_fee,
        mao,
        rule_70_limit: arv * 0.70
      }
    });
  });

  /**
   * GET /api/deal/:id/buyers
   * Cross-references a deal with the buyers table.
   */
  app.get("/api/deal/:id/buyers", async (req, res) => {
    const { id } = req.params;
    
    // Mocked ranked buyers based on the "Intelligence Graph"
    const buyers = [
      { id: "b1", name: "Apex Equity LLC", score: 98, reason: "Active in 30301, Prefers Fixer-Uppers" },
      { id: "b2", name: "Blue Sky Holdings", score: 85, reason: "High liquidity, Recent close nearby" },
      { id: "b3", name: "Summit Capital", score: 72, reason: "Matches sqft criteria, but 2 recent rejections" }
    ];

    res.json({ deal_id: id, ranked_buyers: buyers });
  });

  /**
   * POST /api/deal/disposition/log
   * Logs win/loss to train the swarm.
   */
  app.post("/api/deal/disposition/log", async (req, res) => {
    const { deal_id, buyer_id, outcome, reason } = req.body;
    
    console.log(`[Intelligence Graph] Logging ${outcome} for deal ${deal_id} with buyer ${buyer_id}`);
    
    res.json({ status: "LOGGED", feedback_loop: "UPDATED" });
  });

  // --- VITE MIDDLEWARE ---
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
    console.log(`QuickLiqi Server running on http://localhost:${PORT}`);
  });
}

startServer();

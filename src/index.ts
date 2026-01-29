import express from "express";
import { classifyTicket, classifyBatch } from "./services/classifier";

const app = express();
app.use(express.json());

app.post("/classify", async (req, res) => {
  const { subject, body } = req.body;
  const result = await classifyTicket(subject, body);
  res.json(result);
});

app.post("/classify/batch", async (req, res) => {
  const { tickets } = req.body;
  const results = await classifyBatch(tickets);
  res.json({ results });
});

app.listen(3000, () => console.log("Classifier on :3000"));

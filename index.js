const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

app.use(cors());
app.use(express.json());

// Banco simples em memória (suficiente pra começar)
const payments = {};

// 🔹 TESTE
app.get("/", (req, res) => {
  res.send("Backend OndaPay rodando corretamente 🚀");
});

// 🔹 CRIAR PIX
app.post("/create-pix", async (req, res) => {
  try {
    const { amount } = req.body;

    const response = await axios.post(
      "https://api.ondapay.com.br/v1/pix",
      {
        amount,
        description: "Pagamento via PIX",
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.ONDAPAY_API_KEY}`,
        },
      }
    );

    const payment = response.data;

    payments[payment.id] = {
      status: "PENDING",
      amount,
    };

    res.json({
      id: payment.id,
      qr_code: payment.qr_code,
      pix_copy_paste: payment.pix_copy_paste,
    });
  } catch (err) {
    res.status(500).json({ error: "Erro ao criar PIX" });
  }
});

// 🔹 WEBHOOK ONDAPAY
app.post("/webhook/ondapay", (req, res) => {
  const { id, status } = req.body;

  if (payments[id]) {
    payments[id].status = status;
  }

  res.sendStatus(200);
});

// 🔹 CONSULTAR STATUS
app.get("/payment-status", (req, res) => {
  const { id } = req.query;

  if (!payments[id]) {
    return res.status(404).json({ status: "NOT_FOUND" });
  }

  res.json({ status: payments[id].status });
});

// 🔹 PORTA RAILWAY
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Servidor rodando na porta " + PORT);
});

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { createClient } = require("@supabase/supabase-js");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

app.get("/api/turnos", async (req, res) => {
  const { data, error } = await supabase
    .from("appointment_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }

  res.json(data);
});

app.post("/api/turnos", async (req, res) => {
  const { nombre, telefono, especialidad, horario } = req.body;

  const { data, error } = await supabase
    .from("appointment_requests")
    .insert([
      {
        nombre,
        telefono,
        especialidad,
        horario,
        estado: "Pendiente",
        origen: "Formulario Web",
      },
    ])
    .select()
    .single();

  if (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }

  res.json({
    ok: true,
    mensaje: "Solicitud registrada correctamente",
    solicitud: data,
  });
});

app.post("/api/chatbot", async (req, res) => {
  const { nombre, telefono, especialidad, horario } = req.body;

  const { data, error } = await supabase
    .from("appointment_requests")
    .insert([
      {
        nombre,
        telefono,
        especialidad,
        horario,
        estado: "Pendiente",
        origen: "Chatbot",
      },
    ])
    .select()
    .single();

  if (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }

  res.json({
    ok: true,
    mensaje: "Solicitud registrada desde chatbot",
    solicitud: data,
  });
});

app.patch("/api/turnos/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { estado } = req.body;

  const { data, error } = await supabase
    .from("appointment_requests")
    .update({ estado })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }

  res.json({
    ok: true,
    mensaje: "Estado actualizado",
    solicitud: data,
  });
});

app.listen(PORT, () => {
  console.log(`Backend API con Supabase corriendo en http://localhost:${PORT}`);
});
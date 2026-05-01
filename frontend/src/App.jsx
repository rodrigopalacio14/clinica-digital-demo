import { useEffect, useState } from "react";
import "./App.css";

const specialties = [
  "Traumatología",
  "Dermatología",
  "Odontología",
  "Kinesiología",
  "Clínica Médica",
  "Ginecología",
];

const professionals = [
  { name: "Dra. Laura Gómez", area: "Dermatología", days: "Lun · Mié · Vie" },
  { name: "Dr. Martín Pérez", area: "Traumatología", days: "Mar · Jue" },
  { name: "Dra. Sofía Torres", area: "Clínica Médica", days: "Lun a Vie" },
];

const plans = [
  {
    title: "Nivel 1",
    name: "Web + Gestión Manual",
    items: ["Web profesional", "Formulario de turnos", "Panel recepción", "Confirmación manual"],
  },
  {
    title: "Nivel 2",
    name: "Web + Chatbot",
    items: ["Todo Nivel 1", "Chat guiado", "Captura automática", "Menos consultas repetidas"],
  },
  {
    title: "Nivel 3",
    name: "Web + Asistente IA",
    items: ["Todo Nivel 2", "Lenguaje natural", "Interpretación inteligente", "Derivación humana"],
  },
];

function App() {
  const [formData, setFormData] = useState({
    nombre: "",
    telefono: "",
    especialidad: "Traumatología",
    horario: "Mañana",
  });

  const [turnos, setTurnos] = useState([]);
  const [mensaje, setMensaje] = useState("");

  const [chatOpen, setChatOpen] = useState(false);
  const [chatStep, setChatStep] = useState(0);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([
    { from: "bot", text: "Hola, soy el asistente de turnos. ¿Cuál es tu nombre completo?" },
  ]);

  const [chatData, setChatData] = useState({
    nombre: "",
    telefono: "",
    especialidad: "",
    horario: "",
  });

  const preguntas = [
    "¿Cuál es tu teléfono?",
    "¿Qué especialidad necesitás? (Traumatología, Dermatología, Odontología, Clínica Médica)",
    "¿Preferís mañana, tarde o sin preferencia?",
  ];

  const cargarTurnos = async () => {
    const res = await fetch("http://localhost:4000/api/turnos");
    const data = await res.json();
    setTurnos(data);
  };

  useEffect(() => {
    cargarTurnos();
  }, []);

  const enviarSolicitud = async () => {
    if (!formData.nombre || !formData.telefono) {
      setMensaje("Completá nombre y teléfono.");
      return;
    }

    const res = await fetch("http://localhost:4000/api/turnos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    const data = await res.json();

    if (data.ok) {
      setMensaje("Solicitud registrada correctamente.");
      setFormData({
        nombre: "",
        telefono: "",
        especialidad: "Traumatología",
        horario: "Mañana",
      });
      cargarTurnos();
    }
  };

  const cambiarEstado = async (id, estado) => {
    await fetch(`http://localhost:4000/api/turnos/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ estado }),
    });

    cargarTurnos();
  };

  const enviarMensajeChat = async () => {
    if (!chatInput.trim()) return;

    const respuestaUsuario = chatInput.trim();

    const nuevoHistorial = [
      ...chatMessages,
      { from: "user", text: respuestaUsuario },
    ];

    const nuevoData = { ...chatData };

    if (chatStep === 0) nuevoData.nombre = respuestaUsuario;
    if (chatStep === 1) nuevoData.telefono = respuestaUsuario;
    if (chatStep === 2) nuevoData.especialidad = respuestaUsuario;
    if (chatStep === 3) nuevoData.horario = respuestaUsuario;

    setChatMessages(nuevoHistorial);
    setChatData(nuevoData);
    setChatInput("");

    if (chatStep < 3) {
      const proximaPregunta = preguntas[chatStep];

      setTimeout(() => {
        setChatMessages((prev) => [
          ...prev,
          { from: "bot", text: proximaPregunta },
        ]);
      }, 400);

      setChatStep((prev) => prev + 1);
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/api/chatbot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nuevoData),
      });

      const data = await res.json();

      if (data.ok) {
        setTimeout(() => {
          setChatMessages((prev) => [
            ...prev,
            {
              from: "bot",
              text: "Perfecto. Tu solicitud fue registrada y quedó pendiente de confirmación por recepción.",
            },
          ]);
        }, 400);

        cargarTurnos();
      }
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          from: "bot",
          text: "No pude conectar con el backend. Verificá que esté corriendo en el puerto 4000.",
        },
      ]);
    }
  };

  return (
    <main className="page">
      <header className="navbar">
        <div className="logo">
          <span className="logo-icon">C</span>
          <span>Clínica Nova</span>
        </div>

        <nav>
          <a href="#especialidades">Especialidades</a>
          <a href="#profesionales">Profesionales</a>
          <a href="#turnos">Turnos</a>
          <a href="#planes">Producto</a>
        </nav>

        <a className="nav-button" href="#turnos">
          Solicitar turno
        </a>
      </header>

      <section className="hero">
        <div className="hero-content">
          <span className="badge">Recepción digital 24/7</span>
          <h1>Una experiencia moderna para gestionar turnos médicos.</h1>
          <p>
            Demo de sistema web para clínicas con sitio profesional, solicitud
            de turnos, panel de recepción, chatbot y asistente IA preparado para
            futuras integraciones.
          </p>

          <div className="hero-actions">
            <a className="primary-button" href="#turnos">
              Pedir turno
            </a>
            <a className="secondary-button" href="#planes">
              Ver niveles
            </a>
          </div>
        </div>

        <div className="hero-card">
          <div className="card-header">
            <span></span>
            <span></span>
            <span></span>
          </div>

          <div className="status-card">
            <p>Solicitudes cargadas</p>
            <strong>{turnos.length}</strong>
          </div>

          <div className="mini-grid">
            <div>
              <p>Pendientes</p>
              <strong>{turnos.filter((t) => t.estado === "Pendiente").length}</strong>
            </div>
            <div>
              <p>Confirmadas</p>
              <strong>{turnos.filter((t) => t.estado === "Confirmado").length}</strong>
            </div>
          </div>

          <div className="appointment-preview">
            <p>Próximo turno</p>
            <strong>10:30 · Traumatología</strong>
            <span>Paciente pendiente de confirmación</span>
          </div>
        </div>
      </section>

      <section id="especialidades" className="section">
        <div className="section-title">
          <span>Especialidades</span>
          <h2>Atención clara, ordenada y fácil de solicitar.</h2>
        </div>

        <div className="grid">
          {specialties.map((item) => (
            <article className="specialty-card" key={item}>
              <div className="icon-circle">+</div>
              <h3>{item}</h3>
              <p>Solicitud online con validación posterior por recepción.</p>
            </article>
          ))}
        </div>
      </section>

      <section id="profesionales" className="section light">
        <div className="section-title dark">
          <span>Equipo médico</span>
          <h2>Profesionales visibles para generar confianza.</h2>
        </div>

        <div className="professionals">
          {professionals.map((pro) => (
            <article className="professional-card" key={pro.name}>
              <div className="avatar">{pro.name.charAt(4)}</div>
              <h3>{pro.name}</h3>
              <p>{pro.area}</p>
              <span>{pro.days}</span>
            </article>
          ))}
        </div>
      </section>

      <section id="turnos" className="section split">
        <div>
          <span className="badge">Gestión de turnos</span>
          <h2>El paciente solicita. Recepción confirma.</h2>
          <p>
            Este flujo evita confirmar turnos automáticamente sin control humano.
            La solicitud queda pendiente y el personal administrativo decide si
            confirma, reprograma o rechaza.
          </p>
        </div>

        <form className="form-card">
          <label>Nombre completo</label>
          <input
            placeholder="Ej: Rodrigo Palacio"
            value={formData.nombre}
            onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
          />

          <label>Teléfono</label>
          <input
            placeholder="Ej: 3534 123456"
            value={formData.telefono}
            onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
          />

          <label>Especialidad</label>
          <select
            value={formData.especialidad}
            onChange={(e) => setFormData({ ...formData, especialidad: e.target.value })}
          >
            <option>Traumatología</option>
            <option>Dermatología</option>
            <option>Odontología</option>
            <option>Clínica Médica</option>
          </select>

          <label>Preferencia horaria</label>
          <select
            value={formData.horario}
            onChange={(e) => setFormData({ ...formData, horario: e.target.value })}
          >
            <option>Mañana</option>
            <option>Tarde</option>
            <option>Sin preferencia</option>
          </select>

          <button type="button" onClick={enviarSolicitud}>
            Enviar solicitud
          </button>

          {mensaje && <p className="form-message">{mensaje}</p>}
        </form>
      </section>

      <section className="section">
        <div className="section-title">
          <span>Panel recepción</span>
          <h2>Solicitudes recibidas desde la web y chatbot.</h2>
        </div>

        <div className="admin-panel">
          {turnos.map((turno) => (
            <article className="turno-card" key={turno.id}>
              <div>
                <span className={`status ${turno.estado.toLowerCase()}`}>
                  {turno.estado}
                </span>
                <h3>{turno.nombre}</h3>
                <p>{turno.telefono}</p>
                <p>
                  {turno.especialidad} · {turno.horario}
                </p>
                <small>Origen: {turno.origen}</small>
              </div>

              <div className="estado-actions">
                <button onClick={() => cambiarEstado(turno.id, "Confirmado")}>
                  Confirmar
                </button>
                <button onClick={() => cambiarEstado(turno.id, "Rechazado")}>
                  Rechazar
                </button>
                <button onClick={() => cambiarEstado(turno.id, "Reprogramar")}>
                  Reprogramar
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="planes" className="section light">
        <div className="section-title dark">
          <span>Producto escalable</span>
          <h2>Tres niveles para vender según el cliente.</h2>
        </div>

        <div className="plans">
          {plans.map((plan, index) => (
            <article className={`plan-card ${index === 1 ? "featured" : ""}`} key={plan.name}>
              <span>{plan.title}</span>
              <h3>{plan.name}</h3>
              <ul>
                {plan.items.map((item) => (
                  <li key={item}>✓ {item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="section cta">
        <h2>Demo preparada para evolucionar a chatbot y asistente IA.</h2>
        <p>
          Primero mostramos valor con una web profesional. Después agregamos
          automatización y finalmente IA semántica.
        </p>
        <a className="primary-button" href="#turnos">
          Probar solicitud
        </a>
      </section>

      <button className="chat-float-button" onClick={() => setChatOpen(!chatOpen)}>
        💬
      </button>

      {chatOpen && (
        <div className="chat-widget">
          <div className="chat-header">Asistente de Turnos</div>

          <div className="chat-body">
            {chatMessages.map((msg, index) => (
              <div key={index} className={`chat-msg ${msg.from}`}>
                {msg.text}
              </div>
            ))}
          </div>

          <div className="chat-input-area">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Escribí aquí..."
              onKeyDown={(e) => {
                if (e.key === "Enter") enviarMensajeChat();
              }}
            />
            <button onClick={enviarMensajeChat}>Enviar</button>
          </div>
        </div>
      )}
    </main>
  );
}

export default App;
# Jewel AI

AI-Powered Jewelry Design Studio — Create stunning jewelry designs using natural language, voice input, and an intuitive parameter panel.

![Jewel AI Screenshot](screenshot.png)

## ✨ Features

- **🎙️ Voice Input** — Describe your dream jewelry using voice commands (Web Speech API)
- **🎨 Design Parameters** — Fine-tune every aspect: type, material, size, colors, gemstones
- **🧊 3D Visualization** — Real-time 3D rendering with React Three Fiber
- **🤖 AI Generation** — Ollama-powered design suggestions and parameter extraction
- **💎 Material Realism** — Physically-based rendering for gold, silver, platinum, and more

## 🏗️ Architecture

```
jewel-ai/
├── frontend/          # React + TypeScript + Vite
│   ├── src/
│   │   ├── components/
│   │   │   ├── JewelryViewer.tsx    # 3D scene renderer
│   │   │   ├── JewelryModels.tsx    # Procedural jewelry models
│   │   │   ├── ParameterPanel.tsx   # Design controls
│   │   │   └── VoiceInput.tsx       # Speech interface
│   │   ├── hooks/
│   │   │   └── useSpeechRecognition.ts
│   │   └── services/
│   │       └── ollama.ts
│   └── public/
├── backend/           # FastAPI + Ollama proxy
│   └── src/main.py
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm/yarn
- Python 3.10+
- Ollama installed locally (or remote instance)

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server
python src/main.py
```

Backend will run on `http://localhost:8000`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run on `http://localhost:3000`

### Ollama Setup

1. Install Ollama: https://ollama.ai
2. Pull a model: `ollama pull llama2`
3. Ensure Ollama is running on `http://localhost:11434`

Or set custom Ollama host:

```bash
export OLLAMA_HOST=http://your-ollama-server:11434
```

## 🎯 Usage

1. **Open** the app in your browser at `http://localhost:3000`
2. **Adjust** design parameters in the left panel (jewelry type, material, colors)
3. **Speak** or **type** a description (e.g., "A rose gold ring with emerald gemstones")
4. **Click** "Generate Design" to create your jewelry piece
5. **Rotate** the 3D view to inspect from all angles

## 🎨 Design Parameters

| Parameter      | Description                            |
|---------------|----------------------------------------|
| Type          | Ring, Necklace, Bracelet, Earring, Pendant |
| Material      | Gold, Silver, Platinum, Rose Gold, Titanium |
| Color         | Primary metal color picker             |
| Size          | Overall scale of the jewelry piece     |
| Complexity    | Detail level (subtle to intricate)     |
| Gemstones     | Toggle gem inclusion                   |
| Gem Color     | Color for accent gemstones             |
| Engraving     | Add text engraving                     |

## 🔧 API Endpoints

| Endpoint         | Method | Description                     |
|-----------------|--------|----------------------------------|
| `/`             | GET    | API info                        |
| `/health`       | GET    | Health check with Ollama status |
| `/api/generate` | POST   | Generate jewelry design         |
| `/api/chat`     | POST   | Chat with AI designer           |
| `/api/models`   | GET    | List available Ollama models    |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

MIT License — See [LICENSE](LICENSE) for details.

## 🙏 Acknowledgments

- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) for 3D rendering
- [Ollama](https://ollama.ai) for local AI inference
- [FastAPI](https://fastapi.tiangolo.com) for the backend framework
- [Vite](https://vitejs.dev) for the blazing fast dev environment
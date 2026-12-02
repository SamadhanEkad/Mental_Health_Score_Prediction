<div align="center">

# 🧠 MindScore

### Predict a student's mental health score from everyday habits

Answer 12 quick questions about your routine and social media use.
A trained machine learning model returns your score in seconds, with a clear label and personal tips.

<br>

[![Live Demo](https://img.shields.io/badge/🚀%20Live%20Demo-Open%20the%20App-0F3D3A?style=for-the-badge)](https://mental-health-score-prediction-1-q65k.onrender.com/)
[![API Docs](https://img.shields.io/badge/📘%20API%20Docs-Swagger%20UI-009688?style=for-the-badge)](https://mental-health-score-prediction-uzie.onrender.com/docs)

![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?logo=scikitlearn&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![Render](https://img.shields.io/badge/Deployed%20on-Render-46E3B7?logo=render&logoColor=black)

</div>

<!-- Add a screenshot: save it as screenshot.png in the repo, then uncomment the next line -->
<!-- <p align="center"><img src="screenshot.png" alt="MindScore app" width="900"></p> -->

---

## 🌐 Live application

| | Link |
|---|---|
| **🖥️ App (frontend)** | https://mental-health-score-prediction-1-q65k.onrender.com/ |
| **⚙️ API (backend)** | https://mental-health-score-prediction-uzie.onrender.com |
| **📘 API documentation** | https://mental-health-score-prediction-uzie.onrender.com/docs |

> ⏳ **First visit may be slow.** The app runs on a free server that sleeps when idle, so the first prediction can take 50 seconds or more. After that it is fast.

---

## 🛠️ Technology stack

| Layer | Tools |
|---|---|
| 🤖 **Machine learning** | Python, pandas, scikit-learn (Random Forest regressor inside a preprocessing pipeline), joblib |
| ⚙️ **Backend** | FastAPI, Pydantic (input validation), Uvicorn |
| 🎨 **Frontend** | HTML5, CSS3, vanilla JavaScript (no frameworks) |
| ☁️ **Deployment** | Render (web service for the API, static site for the frontend) |
| 🔧 **Tools** | Git, GitHub, VS Code, Jupyter Notebook |

---

## ✨ What makes it special

| | |
|---|---|
| 🎯 **Real predictions** | Every score comes from the trained model. Nothing is hardcoded. |
| 🖥️ **One-screen design** | Form on the left, live result on the right. No scrolling on a normal screen. |
| 📊 **Easy to read** | Animated gauge, an emoji, and a **Not good / Good / Very good** label. |
| 💡 **Personal tips** | Three suggestions based on your own answers, such as sleep, screen time and stress. |
| 🎉 **A little celebration** | Confetti bursts when your score arrives. |
| ✅ **Safe inputs** | Checked in the browser and again on the server. |

---

## 🧩 How it works

```mermaid
flowchart LR
    A["🧑 You fill the form"] --> B["🖥️ Frontend<br/>HTML · CSS · JS"]
    B -- "POST /predict (JSON)" --> C["⚙️ FastAPI backend"]
    C --> D["🤖 scikit-learn<br/>Random Forest pipeline"]
    D --> E["📈 Predicted score"]
    E --> B
    B --> F["🎉 Gauge, label and tips"]
```

1. You fill in the form and press **Predict my score**.
2. The page sends your answers as JSON to the `/predict` endpoint.
3. FastAPI validates the data and passes it to the model.
4. The model returns a score and the page shows it with a label and suggestions.

---

## 📥 Model inputs

| Field | Accepted values |
|---|---|
| `age` | whole number, 10–100 |
| `gender` | Male, Female |
| `country` | text (countries outside the top 10 are grouped as "Other") |
| `academic_level` | High School, Undergraduate, Graduate |
| `most_used_platform` | Facebook, Instagram, TikTok, YouTube, WhatsApp and more |
| `purpose_of_use` | Networking, Education, Entertainment, News |
| `avg_daily_usage_hours` | 0–24 |
| `daily_unlocks` | 0 or more |
| `study_hours` | 0–24 |
| `physical_activity_hours` | 0–24 |
| `sleep_hours_per_night` | 0–24 |
| `stress_level` | Low, Medium, High, Very High |

**Try the API yourself:**

```bash
curl -X POST "https://mental-health-score-prediction-uzie.onrender.com/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "age": 21, "gender": "Female", "country": "India",
    "academic_level": "Undergraduate", "most_used_platform": "Instagram",
    "purpose_of_use": "Entertainment", "avg_daily_usage_hours": 5,
    "daily_unlocks": 60, "study_hours": 3, "physical_activity_hours": 1,
    "sleep_hours_per_night": 7, "stress_level": "Medium"
  }'
```

**Response:**

```json
{ "predicted_mental_health_score": 6 }
```

---

## 📁 Project structure

```
Mental_Health_Score_Prediction/
├── main.py                   # FastAPI backend and /predict endpoint
├── Mental_Health_Model.pkl   # Trained model pipeline
├── ML_Project.ipynb          # Data analysis and model training
├── requirements.txt          # Python packages for deployment
├── index.html                # Page structure
├── style.css                 # Styling and layout
├── script.js                 # Form logic, API calls, gauge and confetti
└── .gitignore                # Keeps the dataset out of the repo
```

---

## 🚀 Run it on your computer

**1. Clone and install**

```bash
git clone https://github.com/SamadhanEkad/Mental_Health_Score_Prediction.git
cd Mental_Health_Score_Prediction
python -m pip install -r requirements.txt
```

**2. Start the backend**

```bash
python -m uvicorn main:app --port 2200 --reload
```

The API docs open at http://127.0.0.1:2200/docs

**3. Point the frontend at your local server**

In `script.js`, set:

```js
API_URL: "http://127.0.0.1:2200/predict",
```

**4. Open the app**

Open `index.html` in your browser, or use the VS Code **Live Server** extension.

> Use the same scikit-learn version the model was trained with, or you will see an `InconsistentVersionWarning`.

---

## 🔒 Privacy

- No accounts, no login and no database.
- Your answers are sent to the prediction API only to calculate the score.
- Nothing is saved in cookies or local storage, and answers are not stored.

---

## 🗺️ Roadmap

- [x] Train the model and build the FastAPI backend
- [x] Build a single-screen UI with gauge, tips and confetti
- [x] Deploy the backend and frontend on Render
- [ ] Show which habits affect the score most
- [ ] Compare scores across "what if" scenarios
- [ ] Add more languages

---

## ⚠️ Disclaimer

This is an educational project. The score is a statistical estimate from a student survey model. It is **not** a medical diagnosis. If you are struggling, please talk to a qualified professional.

---

<div align="center">

Built with ❤️ by **[Samadhan Ekad](https://github.com/SamadhanEkad)**

If you like this project, give it a ⭐

</div>

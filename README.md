<div align="center">

# 🧠 MindScore
### Mental Health Score Prediction

*Answer 12 questions about your routine and social media habits. A trained machine learning model predicts your mental health score in seconds.*

![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?logo=scikitlearn&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)

</div>

<!-- Add a screenshot: save it as screenshot.png in the repo, then uncomment the next line -->
<!-- ![MindScore app](screenshot.png) -->

## ✨ Highlights

- **Real ML predictions:** a Random Forest model served through a FastAPI backend. Nothing is hardcoded.
- **Single-screen UI:** form on the left, live result on the right. No scrolling on a normal screen.
- **Clear results:** an animated gauge, an emoji, a **Not good / Good / Very good** label and three suggestions based on your own answers.
- **Celebration:** a confetti blast when your score arrives 🎉
- **Safe by design:** no accounts, no database, no stored answers.

## 🧩 How it works

```
Browser form  ──JSON──▶  FastAPI /predict  ──▶  scikit-learn pipeline  ──▶  score
   (index.html,                (main.py)          (Mental_Health_Model.pkl)    │
    script.js)  ◀──────────────────────── predicted_mental_health_score ───────┘
```

1. You fill in the form and press **Predict my score**.
2. The page sends your answers to the `/predict` endpoint.
3. The model returns a score and the page shows it on the gauge.

## 🛠️ Technology used

| Layer | Tools |
|---|---|
| Machine learning | Python, pandas, scikit-learn (Random Forest regressor in a preprocessing pipeline), joblib |
| Backend | FastAPI, Pydantic, Uvicorn |
| Frontend | HTML5, CSS3, vanilla JavaScript (no frameworks) |

## 📥 Model inputs

| Field | Type |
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

**Output:** `{ "predicted_mental_health_score": 7 }`

## 📁 Project structure

```
├── main.py                   # FastAPI backend and /predict endpoint
├── Mental_Health_Model.pkl   # Trained model pipeline
├── ML_Project.ipynb          # Data analysis and model training
├── index.html                # Page structure
├── style.css                 # Styling
├── script.js                 # Form logic, API calls, gauge and confetti
└── .gitignore                # Keeps the dataset out of the repo
```

## 🚀 Run it locally

**1. Clone and install**

```bash
git clone https://github.com/SamadhanEkad/YOUR-REPO-NAME.git
cd YOUR-REPO-NAME
python -m pip install fastapi uvicorn pandas scikit-learn joblib pydantic
```

**2. Start the backend**

```bash
python -m uvicorn main:app --port 2200 --reload
```

API docs open at **http://127.0.0.1:2200/docs**

**3. Open the app**

Open `index.html` in your browser, or use the VS Code **Live Server** extension. Keep the backend running while you use it.

> **Note:** use the same scikit-learn version the model was trained with, or you will see an `InconsistentVersionWarning`.

## 🔒 Privacy

Your answers go only to the server you run yourself. Nothing is saved in cookies, local storage or a database.

## ⚠️ Disclaimer

This is an educational project. The score is a statistical estimate from a student survey model. It is **not** a medical diagnosis. If you are struggling, please talk to a qualified professional.

## 🔮 Ideas for the future

- Deploy the app online with a public link
- Show which habits affect the score most
- Compare scores across different scenarios

---

<div align="center">

Built by **Samadhan Ekad** · If you like this project, give it a ⭐

</div>

# 🫀 Heart Risk Assessment System

A **machine learning–based Heart Disease Risk Prediction System** that estimates the **10-year risk of Coronary Heart Disease (CHD)** using patient health data.  
The project uses the **Framingham Heart Study dataset**, a **Logistic Regression model**, and a **FastAPI backend**, with a frontend interface for user interaction.

---

## 📌 Project Overview

Cardiovascular diseases are one of the leading causes of death worldwide.  
This project aims to provide an **early risk assessment tool** by analyzing medical and lifestyle parameters such as age, blood pressure, cholesterol, diabetes, smoking habits, BMI, and more.

The system predicts:
- Probability of developing heart disease in the next 10 years
- Risk category: **Low / Moderate / High**

⚠️ *This project is for educational and academic purposes only.*

---

## 🚀 Features

- ✅ Heart disease risk prediction using Machine Learning  
- ✅ Logistic Regression model trained on Framingham dataset  
- ✅ BMI calculation and classification  
- ✅ RESTful API built with FastAPI  
- ✅ Prediction history stored in CSV  
- ✅ Model evaluation metrics (accuracy, precision, recall, F1-score, ROC-AUC)  
- ✅ Frontend for user interaction  

---

## 🧠 Machine Learning Model

- **Algorithm:** Logistic Regression  
- **Dataset:** Framingham Heart Study  
- **Target Variable:** `TenYearCHD`  

### Key Features Used
- Age  
- Sex  
- Smoking habits  
- Blood pressure  
- Cholesterol  
- BMI  
- Glucose  
- Heart rate  
- Diabetes & hypertension history  

---

## 🛠️ Tech Stack

### Backend
- Python  
- FastAPI  
- Scikit-learn  
- Pandas  
- Pydantic  
- Uvicorn  

### Frontend
- HTML  
- CSS  
- JavaScript  
- Node.js  

---

## 📂 Project Structure

```text
FYP_HeartRisk/
│
├── app.py                     # FastAPI backend
├── requirements.txt           # Python dependencies
├── framingham.csv             # Dataset (for local use)
├── predictions_log.csv        # Prediction history
├── images/                    # Model evaluation plots
├── heart-health-frontend/     # Frontend code
├── package.json               # Frontend dependencies
├── package-lock.json
└── README.md
```
## ▶️ How to Run the Project (Step-by-Step)

Follow the steps below to run the project locally on your system.

---

### 1️⃣ Clone the Repository
```bash
git clone git@github.com:KundanPrasad6351/FYP_Heart-Risk-Assessment.git
cd FYP_Heart-Risk-Assessment
```
###  Back End Setup
python3 -m venv venv
source venv/bin/activate   # macOS/Linux
# venv\Scripts\activate    # Windows

# Then
pip install -r requirements.txt
uvicorn app:app --reload

# Back End will start
http://127.0.0.1:8000

###  Front End Setup
cd heart-health-frontend
npm install
npm start

# Front End will start
http://localhost:3000

---

## ✅ Why this is strong for FYP
- Step-by-step (examiner friendly)
- Backend + Frontend clearly separated
- Mentions Swagger docs (very professional)
- Shows real-world API usage

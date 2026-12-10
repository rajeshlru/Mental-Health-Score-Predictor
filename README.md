# 🧠 MindPulse — Student Mental Health Score Prediction

A Machine Learning-powered web application that predicts a student's mental health score based on social media usage, academic activities, lifestyle habits, and stress levels.

MindPulse combines a trained regression model with a full-stack web application to provide individual predictions, batch CSV scoring, interactive analytics, and prediction history through a simple interface.



---

## 📌 Project Overview

Students today spend a significant amount of time on social media, and their digital habits can be associated with changes in sleep patterns, study time, physical activity, and stress levels.

The objective of this project is to develop a regression-based Machine Learning system that estimates a student's `Mental_Health_Score` using these behavioral and lifestyle factors.

**Problem Type:** Supervised Machine Learning — Regression

**Target Variable:** `Mental_Health_Score`

**Dataset:** `Student_Social_Media_And_Mental_Health_Impact.csv`

---

## ✨ Key Features

- **Individual Assessment:** Enter student details and predict their mental health score.
- **Batch CSV Scoring:** Upload a CSV containing multiple student records and generate predictions in one operation.
- **Analytics Dashboard:** Explore prediction statistics and visual insights.
- **Prediction History:** Access previously generated assessments.
- **Model & Data Insights:** Understand the dataset, model information, and evaluation results.
- **Interactive Interface:** A clean interface for exploring student assessments and prediction results.

---

## 📸 Application Screenshots

| View | Preview |
| :--- | :--- |
| **Overview** | ![Overview](Overview.png) |
| **Assessment / Predictor** | ![Assessment](Assesment.png) |
| **Batch Scoring** | ![Batch Scoring](Batch%20Scoring.png) |
| **Analytics** | ![Analytics](Analytics.png) |
| **History** | ![History](HIstory.png) |
| **Model & Data** | ![Model & Data](Model%20%26%20Data.png) |

---

## 📊 Dataset Information

The project uses the `Student_Social_Media_And_Mental_Health_Impact.csv` dataset.

| Dataset Property | Details |
|---|---|
| Total Records | 5,000 students |
| Total Columns | 13 |
| Target Variable | Mental_Health_Score |
| Problem Type | Regression |

### Features Used

**Demographic Features**
- Age
- Gender
- Country
- Academic_Level

**Social Media Usage**
- Avg_Daily_Usage_Hours
- Daily_Unlocks
- Most_Used_Platform
- Purpose_Of_Use

**Lifestyle & Behavioral Features**
- Study_Hours
- Sleep_Hours_Per_Night
- Physical_Activity_Hours
- Stress_Level

**Target**
- Mental_Health_Score

---

## 🔍 Machine Learning Workflow

### 1. Data Loading & Inspection

- Loaded the dataset using Pandas.
- Examined dataset dimensions and data types.
- Checked missing values and duplicate records.
- Used descriptive statistics to understand numerical features.

### 2. Exploratory Data Analysis (EDA)

Performed exploratory analysis to understand relationships between student behavior and mental health scores.

Visualizations included:

- Mental health score distribution.
- Numerical feature correlation heatmap.
- Stress level vs mental health score.
- Social media usage vs mental health score.
- Sleep hours vs mental health score.
- Most-used social media platform distribution.

### 3. Data Cleaning

Identified and handled data quality issues.

- Checked and removed duplicate records.
- Corrected unrealistic negative values in `Physical_Activity_Hours` using lower-bound clipping.
- Retained meaningful features instead of unnecessarily dropping columns.

### 4. Skewness Analysis

Analyzed numerical feature distributions to identify skewed variables.

`Study_Hours` was selected for a logarithmic transformation using `log1p()`.

### 5. Feature Engineering

The `Country` feature contained 111 unique categories.

To manage high cardinality:

- Selected the 10 most frequent countries.
- Grouped the remaining countries into an `Other` category.
- Created a new feature named `Grouped_country`.

This reduced the number of country categories to 11.

### 6. Encoding Strategy

Different encoding techniques were selected based on the nature of categorical features.

| Feature Type | Technique |
|---|---|
| Stress_Level | Ordinal Encoding |
| Gender | One-Hot Encoding |
| Academic_Level | One-Hot Encoding |
| Most_Used_Platform | One-Hot Encoding |
| Purpose_Of_Use | One-Hot Encoding |
| Grouped_country | One-Hot Encoding |

The ordinal encoding order was:

`Low → Medium → High → Very High`

### 7. Train-Test Split

The dataset was divided into training and testing sets.

- Training data: 70%
- Testing data: 30%
- Random State: 42

Preprocessing was fitted using training data to avoid data leakage.

### 8. Preprocessing with ColumnTransformer

A separate preprocessing pipeline was created for each feature group.

- Skewed numerical features: Log transformation and Standard Scaling.
- Other numerical features: Standard Scaling.
- Ordinal categorical features: Ordinal Encoding.
- Nominal categorical features: One-Hot Encoding.

SimpleImputer components were also included in the preprocessing pipelines to handle potential missing values.

### 9. Model Building

Two regression algorithms were implemented and compared.

**Linear Regression**

Used as the baseline model to understand the initial relationship between input features and the target variable.

**Random Forest Regressor**

Used to capture non-linear relationships and interactions between student behavioral features.

### 10. Hyperparameter Tuning

RandomizedSearchCV was used to optimize the Random Forest model.

Parameters explored included:

- `n_estimators`
- `max_depth`
- `min_samples_split`
- `min_samples_leaf`

The tuning process used:

- 15 parameter combinations.
- 5-fold cross-validation.
- R² scoring.
- Random State: 42.

### 11. Model Evaluation

The models were evaluated using the following regression metrics:

| Metric | Purpose |
|---|---|
| R² Score | Measures the proportion of target variance explained by the model. |
| MAE | Measures the average absolute prediction error. |
| RMSE | Measures prediction error while penalizing larger errors more heavily. |

Training and testing R² scores were also compared to understand model generalization.

### 12. Model Persistence

The trained preprocessing and regression pipeline was saved using Joblib in `.pkl` format.

Saving the complete pipeline ensures that the same preprocessing transformations are applied during inference without manually recreating encoding and scaling operations.

---

## 🛠️ Technology Stack

### Machine Learning & Data Science
- Python
- NumPy
- Pandas
- Matplotlib
- Seaborn
- Scikit-learn
- Joblib

### Backend
- FastAPI
- Python
- Pydantic
- Uvicorn

### Frontend
- React.js
- Vite
- JavaScript

### Deployment
- Render — Backend API
- Vercel — Frontend Application

---

## ⚙️ Project Architecture

The application follows a frontend-backend architecture.

1. Users enter student details or upload a CSV file through the React frontend.
2. The frontend sends the input data to the FastAPI backend.
3. The backend validates the incoming data and loads the saved Machine Learning pipeline.
4. The model processes the input and generates predictions.
5. Prediction results are returned to the frontend.
6. Users can explore results through individual assessments, batch scoring, analytics, and history.

---

## 🚀 Running the Project Locally

### Prerequisites

- Python
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <YOUR_PROJECT_FOLDER>
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment.

**Windows:**

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

Backend runs locally at:

`http://127.0.0.1:8000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

---

## 🌐 Deployment

The application is deployed using separate frontend and backend services.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| ML Model | Joblib `.pkl` file |


---

## ⚠️ Important Note

This application is an educational Machine Learning project intended to explore relationships between student social media usage, lifestyle habits, and predicted mental health scores.

The predictions are estimates generated from the training dataset. They are not clinical assessments, medical diagnoses, or substitutes for professional mental healthcare.

---

## 🎯 Learning Outcomes

Through this project, I gained practical experience in:

- End-to-end Machine Learning workflow.
- Exploratory Data Analysis and data cleaning.
- Feature engineering and categorical encoding.
- Building preprocessing pipelines using ColumnTransformer.
- Comparing regression algorithms.
- Hyperparameter tuning using RandomizedSearchCV.
- Evaluating regression models using multiple metrics.
- Saving and loading complete ML pipelines using Joblib.
- Integrating a trained ML model with FastAPI.
- Building a React-based prediction application.
- Deploying a full-stack Machine Learning application.

---

## 👨‍💻 Author

**ELLURU RAJESH**

B.Tech — Computer Science and Engineering (Data Science)

GitHub: https://github.com/rajeshlru


---

⭐ If you find this project interesting, consider giving the repository a star!

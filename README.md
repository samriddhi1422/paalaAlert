# 🌾 Paala Alert — Smart Frost Warning System for Farmers

**Helping small farmers prepare for frost before it damages their crops.**

Paala Alert is a weather based frost early warning and advisory platform designed for small farmers in Madhya Pradesh, India.

In winter, sudden drops in temperature can cause *Paala* (frost), damaging crops such as wheat, gram, peas and potato. Many small farmers do not receive timely, location specific weather warnings or actionable guidance in a language they can easily understand.

Paala Alert addresses this problem by combining weather forecasts, frost risk assessment, AI-generated agricultural advisories and Hindi voice notifications.

The goal is simple: **Give farmers enough time and practical information to protect their crops.**

---

## 🌱 The Problem

- Farmers may not receive timely warnings about overnight frost.
- General weather forecasts do not always explain the potential impact on crops.
- Agricultural advisories can be difficult to understand or access.
- Farmers need simple, actionable information in their local language.
- A warning received after frost has already damaged a crop is often too late.

## 💡 Our Solution

Paala Alert provides a location-aware frost monitoring and advisory system.

Farmers register their village and district, select their crops, and access weather conditions, frost-risk assessments and crop-specific guidance.

The system can generate Hindi voice advisories so farmers can listen instead of relying only on written information.

### Key Features

1. **Farmer Registration & Authentication**
   - Secure authentication using Amazon Cognito.
   - Farmer profile management.
   - Village, district and crop selection.

2. **Location-Based Weather Forecast**
   - Village-level location resolution.
   - Weather forecast retrieval using Open-Meteo.
   - Temperature, dew point, humidity, cloud cover, wind speed and soil temperature data.

3. **Frost Risk Assessment**
   - Evaluates weather conditions associated with frost.
   - Classifies meteorological risk into LOW, MODERATE and HIGH.
   - Provides supporting indicators and explanations.
   - Separates meteorological risk from crop-specific damage assessment.

4. **AI-Powered Agricultural Advisory**
   - Generates crop-related guidance using Groq.
   - Provides Hindi and English explanations.
   - Includes precautionary recommendations and voice scripts.
   - Uses available crop and weather information to generate contextual advice.

5. **Hindi Voice Advisory**
   - Converts advisory text into speech using Amazon Polly.
   - Uses the Hindi voice `Kajal`.
   - Stores generated MP3 files in Amazon S3.
   - Provides audio playback through secure, time-limited signed URLs.

6. **Alert Management**
   - Automatically processes registered farmers through a scheduled dispatcher.
   - Generates weather assessments and advisories.
   - Stores generated alerts in DynamoDB.
   - Allows farmers to view their alert history and listen to available audio advisories.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Farmer] --> B[React + Vite Frontend]
    B --> C[Amazon Cognito]
    B --> D[Amazon API Gateway]

    D --> E[AWS Lambda Functions]

    E --> F[Open-Meteo API]
    E --> G[Frost Risk Engine]
    E --> H[Groq AI Advisory]

    H --> I[Amazon Polly]
    I --> J[Amazon S3]

    E --> K[(Amazon DynamoDB)]

    L[Amazon EventBridge Scheduler] --> M[Alert Dispatcher Lambda]
    M --> F
    M --> G
    M --> H
    M --> I
    M --> K

    B --> N[Alerts Dashboard]
    N --> K
    N --> J
```

### Architecture Overview

**Frontend — React + Vite**

The frontend provides the farmer-facing interface, including registration, login, dashboard, weather information, alerts and profile management.

**Authentication — Amazon Cognito**

Cognito manages farmer authentication. Protected API requests can be validated through an API Gateway JWT authorizer.

**Backend — AWS Lambda**

Individual Lambda functions handle registration, weather retrieval, risk assessment, advisory generation, audio generation and alert retrieval.

**Weather — Open-Meteo**

Weather forecast data is retrieved for the selected village using its geographical coordinates.

**AI Advisory — Groq**

Groq is used to generate understandable agricultural guidance based on the weather assessment and farmer's selected crops.

**Database — Amazon DynamoDB**

Farmer profiles and generated alerts are stored in DynamoDB.

**Voice — Amazon Polly**

Amazon Polly converts Hindi advisory scripts into MP3 audio.

**Storage — Amazon S3**

Generated audio files are stored in a private S3 bucket. Signed URLs are generated when alerts are fetched, allowing the frontend to play existing audio without exposing the bucket publicly.

**Scheduling — Amazon EventBridge**

The scheduled dispatcher initiates the alert-generation workflow.

---

## 🔄 How Paala Alert Works

### 1. Farmer Registration

A farmer creates an account and provides:

- Name and mobile number
- Village and district
- Selected crops
- Preferred language and alert preferences

The farmer's authentication identity is managed through Cognito, while their profile is stored in DynamoDB.

### 2. Weather Data Collection

The backend resolves the village location and retrieves forecast information from Open-Meteo.

Weather parameters include:

- Air temperature
- Dew point
- Relative humidity
- Cloud cover
- Wind speed
- Soil temperature

### 3. Frost Risk Calculation

The frost-risk engine evaluates the available meteorological data.

It considers factors such as:

- Minimum forecast temperature
- Exposure to low temperatures
- Dew point and humidity conditions
- Cloud cover
- Wind conditions
- Ground-level temperature signals

The engine produces a structured assessment containing a risk classification, supporting evidence, confidence information and warnings.

**Important:** The meteorological risk classification is not a probability of crop damage. Crop-specific impact requires additional information such as crop type and growth stage.

### 4. AI Advisory Generation

The assessment and crop information are passed to the Groq-powered advisory service.

The generated response contains:

- Overall summary in Hindi and English
- Crop-wise advisory
- Precautions
- Explanation of weather conditions
- Hindi and English voice scripts

### 5. Hindi Audio Generation

The Hindi voice script is sent to Amazon Polly.

The generated MP3 is uploaded to Amazon S3 using a farmer-specific storage path.

Example:

```text
audio/
  farmerId/
    YYYY-MM-DD/
      generated-audio.mp3
```

The alert record stores the S3 object key (`audioKey`), rather than permanently storing an expiring signed URL.

When the farmer opens the Alerts page, the `getAlerts` Lambda generates a fresh signed URL for the existing audio file.

### 6. Alert Retrieval

The frontend calls the `getAlerts` API.

The backend:
- Retrieves alerts from DynamoDB.
- Checks whether an audio key is available.
- Generates a fresh S3 signed URL.
- Returns the alert and its audio URL to the frontend.

The farmer can then read the advisory or listen to it.

---

## 🧰 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Authentication | Amazon Cognito |
| API Management | Amazon API Gateway |
| Backend | AWS Lambda, Node.js |
| Database | Amazon DynamoDB |
| Weather Data | Open-Meteo API |
| AI Advisory | Groq API |
| Text-to-Speech | Amazon Polly |
| Audio Storage | Amazon S3 |
| Scheduling | Amazon EventBridge |
| Cloud Infrastructure | Amazon Web Services |
| Version Control | Git & GitHub |

---

## 🔌 Backend API Structure

The backend is divided into independent API endpoints and Lambda functions.

| Endpoint | Method | Purpose |
|---|---|---|
| `/farmerRegistration` | POST | Register a farmer |
| `/getFarmerProfile` | GET | Retrieve farmer profile |
| `/getWeather` | GET | Retrieve village weather forecast |
| `/risk` | POST | Calculate frost risk |
| `/getAdvisory` | POST | Generate crop-specific advisory |
| `/generateAudio` | POST | Generate Hindi audio using Polly |
| `/getAlerts` | GET | Retrieve farmer alerts and audio URLs |

Base URL:

```text
https://dmw5cimna8.execute-api.ap-southeast-2.amazonaws.com
```

Authentication is handled through Amazon Cognito and the configured API Gateway authorizer for protected endpoints.

---

## 🗄️ Database Design

We use Amazon DynamoDB to store farmer information and generated alerts.

### 1. Farmer Table — `PaalAlertData`

Primary key structure:

| Attribute | Description |
|---|---|
| `PK` | Farmer-specific partition key |
| `SK` | Record type / sort key |
| `farmerId` | Unique farmer identifier |
| `name` | Farmer name |
| `village` | Registered village |
| `district` | Registered district |
| `crops` | Selected crops |
| `cognitoUsername` | Cognito identity reference |

Example key:

```text
PK = FARMER#<farmerId>
SK = PROFILE
```

### 2. Alerts Table — `PaalaAlerts`

| Attribute | Description |
|---|---|
| `farmerId` | Farmer identifier |
| `alertId` | Unique alert identifier |
| `nightOf` | Forecast night |
| `workflow` | Alert workflow type |
| `weather` | Weather information |
| `assessment` | Frost-risk assessment |
| `advisory` | Generated agricultural advisory |
| `audioKey` | S3 audio object key |
| `status` | Alert generation status |
| `createdAt` | Alert creation timestamp |

Example alert identifier:

```text
EVENING#2026-12-20
```

---

## ⚙️ Automated Alert Workflow

The alert dispatcher coordinates the alert-generation process.

```mermaid
flowchart TD
    A[EventBridge Scheduler] --> B[Dispatcher Lambda]
    B --> C[Fetch Registered Farmers]
    C --> D[Get Village Weather]
    D --> E[Calculate Frost Risk]
    E --> F[Generate AI Advisory]
    F --> G[Generate Hindi Audio]
    G --> H[Upload MP3 to S3]
    H --> I[Save Alert to DynamoDB]
    I --> J[Farmer Views Alert]
```

For each eligible farmer, the dispatcher:

1. Retrieves the farmer's profile.
2. Fetches the village weather forecast.
3. Calculates the frost-risk assessment.
4. Generates crop-specific agricultural guidance.
5. Generates Hindi voice audio.
6. Stores the MP3 in S3.
7. Saves the alert details and audio key in DynamoDB.

The frontend subsequently retrieves the saved alert and obtains a fresh signed URL for playback.

---

## 🔐 Security and Permissions

Paala Alert uses AWS-managed authentication and access permissions.

- Amazon Cognito handles authentication.
- API Gateway JWT authorizers protect configured endpoints.
- Lambda functions use execution roles with service-specific permissions.
- S3 audio objects remain private.
- Signed URLs provide temporary access to generated audio.
- API keys and environment-specific configuration should not be committed to GitHub.

Example S3 permission for the `getAlerts` Lambda:

```json
{
  "Effect": "Allow",
  "Action": [
    "s3:GetObject"
  ],
  "Resource": "arn:aws:s3:::YOUR_AUDIO_BUCKET/audio/*"
}
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- AWS account
- AWS CLI
- Configured AWS credentials
- Amazon Cognito User Pool
- DynamoDB tables
- S3 audio bucket
- Groq API key

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/paalaAlert.git

cd paalaAlert
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the frontend project root.

```env
VITE_API_BASE_URL=https://YOUR_API_GATEWAY_URL
```

Configure the required environment variables in the corresponding Lambda functions:

| Variable | Purpose |
|---|---|
| `ALERTS_TABLE` | DynamoDB alerts table |
| `AUDIO_BUCKET` | S3 audio bucket |
| `DISTRICT_API_URL` | District/location data source |
| `API_BASE_URL` | API Gateway base URL |
| Groq API key variable | AI advisory generation |

Use the exact environment variable names configured in each Lambda.

### 4. Run the Frontend

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

### 5. Deploy the Backend

Deploy the individual Lambda functions, configure their environment variables and IAM execution roles, connect them to API Gateway, and configure the EventBridge schedule for the dispatcher.

---

## 🌍 Impact

Paala Alert aims to:

- Help farmers prepare for potentially damaging frost conditions.
- Make weather information easier to understand.
- Deliver agricultural guidance in Hindi.
- Improve access to timely, location-specific information.
- Encourage informed decisions using forecast data and crop context.

## ⚠️ Limitations

- Forecasts are model-based and may differ from actual field conditions.
- Risk classifications are not guarantees of frost or crop damage.
- Crop-specific guidance depends on the availability of crop and growth-stage information.
- Forecast confidence and data availability can affect assessment quality.
- Farmers should also consider local observations and guidance from agricultural experts.

Paala Alert is an early-warning and decision-support tool, not a replacement for local agricultural expertise.

---

## 🔮 Future Enhancements

- More granular village-level forecast calibration.
- Farmer feedback on actual frost occurrence.
- Improved crop and growth-stage-specific recommendations.
- Additional regional language support.
- More robust notification delivery channels.
- Historical forecast and frost-event analysis.
- Improved forecast validation using farmer observations.

---

## 👩‍💻 Built With Purpose

Paala Alert was developed as a technology-driven solution to a real agricultural challenge: protecting small farmers from unexpected winter frost.

By combining cloud infrastructure, weather intelligence, AI-generated guidance and accessible Hindi voice communication, the project aims to make useful agricultural information more timely and understandable.

**Because a timely warning can make a difference between a protected crop and a damaged harvest.**

---

**Project:** Paala Alert  
**Domain:** AgriTech | Weather Intelligence | AI | Cloud Computing  
**Primary Region:** Madhya Pradesh, India  
**Repository:** [GitHub Repository](https://github.com/YOUR_USERNAME/paalaAlert)

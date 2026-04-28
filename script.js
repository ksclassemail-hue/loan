// ========== COPY THE JSON FROM APPS SCRIPT LOG BELOW ==========
const MODEL_DATA = {
  "intercept": 2.955163855787031,
  "coef": [
    0.9180265662787684,
    1.5018258832152833,
    1.9686211694310942,
    0.5925751188531319,
    0.5264781151116927,
    -0.16344028798440144,
    -0.542267308374279,
    1.099607917572239,
    0.20631914708905366
  ],
  "featureNames": [
    "age",
    "income",
    "credit_score",
    "gender_Male",
    "marital_Married",
    "edu_High_School",
    "edu_Associate_s",
    "edu_Master_s",
    "edu_Doctoral"
  ],
  "numericIndices": [
    0,
    1,
    2
  ],
  "means": [
    37.08196721311475,
    78983.60655737705,
    709.8360655737705
  ],
  "stds": [
    8.35541462209517,
    33494.062015101015,
    72.07673059120408
  ],
  "educationLevels": [
    "High School",
    "Associate's",
    "Master's",
    "Doctoral"
  ],
  "referenceEducation": "Bachelor's",
  "referenceGender": "Female",
  "referenceMarital": "Single"
};



// ==============================================================

// Extract constants
const { intercept, coef, numericIndices, means, stds, educationLevels,
        referenceEducation, referenceGender, referenceMarital } = MODEL_DATA;

// Sigmoid function
function sigmoid(z) {
  return 1 / (1 + Math.exp(-z));
}

// Predict function
function predictLoan(age, income, creditScore, gender, education, marital) {
  // 1. Scale numeric features
  const age_scaled = (age - means[0]) / stds[0];
  const income_scaled = (income - means[1]) / stds[1];
  const credit_scaled = (creditScore - means[2]) / stds[2];

  // 2. One-hot encode (matching training)
  const genderMale = (gender.toLowerCase() === 'male') ? 1 : 0;
  const maritalMarried = (marital.toLowerCase() === 'married') ? 1 : 0;
  const eduDummies = educationLevels.map(lvl => education === lvl ? 1 : 0);

  // Feature vector in the exact order used during training
  const features = [
    age_scaled,
    income_scaled,
    credit_scaled,
    genderMale,
    maritalMarried,
    ...eduDummies
  ];

  // 3. Linear combination
  let z = intercept;
  for (let i = 0; i < features.length; i++) {
    z += coef[i] * features[i];
  }

  const probability = sigmoid(z);
  const decision = probability >= 0.5 ? 'approved' : 'denied';
  return { decision, probability };
}

// UI Logic
document.getElementById('loan-form').addEventListener('submit', function(e) {
  e.preventDefault();

  const age = parseFloat(document.getElementById('age').value);
  const income = parseFloat(document.getElementById('income').value);
  const credit = parseFloat(document.getElementById('credit_score').value);
  const gender = document.getElementById('gender').value;
  const education = document.getElementById('education').value;
  const marital = document.getElementById('marital').value;

  const { decision, probability } = predictLoan(age, income, credit, gender, education, marital);

  const resultDiv = document.getElementById('result');
  const decisionText = document.getElementById('decision-text');
  const probText = document.getElementById('probability-text');

  resultDiv.classList.remove('hidden', 'approved', 'denied');
  if (decision === 'approved') {
    resultDiv.classList.add('approved');
    decisionText.textContent = '✅ Loan Approved';
  } else {
    resultDiv.classList.add('denied');
    decisionText.textContent = '❌ Loan Denied';
  }
  probText.textContent = `Probability of approval: ${(probability * 100).toFixed(1)}%`;
});
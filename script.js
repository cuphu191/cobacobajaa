
const MODEL_URL =
    "https://teachablemachine.withgoogle.com/models/Y_IvVKWMA/";

let model = null;
let selectedImage = null;

// HTML elements
const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const analyzeBtn = document.getElementById("analyzeBtn");
const result = document.getElementById("result");
const confidence = document.getElementById("confidence");
const progressBar = document.getElementById("progressBar");
const recommendation = document.getElementById("recommendation");
const aiStatus = document.getElementById("aiStatus");
const predictionList = document.getElementById("predictionList");

// Load AI model
async function loadModel() {
    try {
        aiStatus.textContent = "Loading AI model...";

        if (typeof tf === "undefined") {
            throw new Error("TensorFlow.js library is not loaded.");
        }

        if (typeof tmImage === "undefined") {
            throw new Error("Teachable Machine library is not loaded.");
        }

        model = await tmImage.load(
            MODEL_URL + "model.json",
            MODEL_URL + "metadata.json"
        );

        aiStatus.textContent =
            "AI Ready! " + model.getTotalClasses() + " categories loaded.";

        analyzeBtn.disabled = false;

        console.log("AI model loaded successfully.");

    } catch (error) {
        console.error("MODEL LOADING ERROR:", error);

        aiStatus.textContent = "AI failed to load: " + error.message;

        analyzeBtn.disabled = true;
    }
}

// Upload image
imageInput.addEventListener("change", function(event) {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please upload an image file.");
        return;
    }

    const imageURL = URL.createObjectURL(file);

    selectedImage = new Image();

    selectedImage.onload = function() {
        preview.src = imageURL;
        preview.style.display = "block";

        result.textContent = "Ready";
        confidence.textContent = "--%";
        progressBar.style.width = "0%";

        recommendation.textContent =
            "Click Analyze Waste to identify this image.";

        predictionList.textContent = "No predictions yet.";
    };

    selectedImage.onerror = function() {
        alert("Unable to read this image.");
        URL.revokeObjectURL(imageURL);
    };

    selectedImage.src = imageURL;
});

// Analyze waste
async function analyzeWaste() {

    if (!selectedImage) {
        alert("Please upload an image first.");
        return;
    }

    if (!model) {
        alert("AI model is not ready yet.");
        return;
    }

    analyzeBtn.disabled = true;
    analyzeBtn.textContent = "Analyzing...";

    try {

        // AI reads the uploaded image
        const predictions = await model.predict(selectedImage);

        // Sort predictions by probability
        predictions.sort((a, b) =>
            b.probability - a.probability
        );

        // Highest prediction
        const bestPrediction = predictions[0];

        const category = bestPrediction.className;
        const score = bestPrediction.probability * 100;

        // Display category
        result.textContent = category;

        // Display confidence
        confidence.textContent = score.toFixed(2) + "%";

        // Display progress bar
        progressBar.style.width = score + "%";

        // Display recommendation
        recommendation.textContent =
            getRecommendation(category);

        // Display every prediction
        displayPredictions(predictions);

        console.log("AI Predictions:", predictions);

    } catch (error) {

        console.error("ANALYSIS ERROR:", error);

        alert("Failed to analyze image: " + error.message);

    } finally {

        analyzeBtn.disabled = false;
        analyzeBtn.textContent = "Analyze Waste";

    }
}

// Display all AI predictions
function displayPredictions(predictions) {

    predictionList.innerHTML = "";

    predictions.forEach(function(item) {

        const percentage = item.probability * 100;

        const row = document.createElement("div");
        row.className = "prediction-row";

        const info = document.createElement("div");
        info.className = "prediction-info";

        const name = document.createElement("span");
        name.textContent = item.className;

        const score = document.createElement("span");
        score.textContent = percentage.toFixed(2) + "%";

        info.appendChild(name);
        info.appendChild(score);

        const track = document.createElement("div");
        track.className = "prediction-track";

        const fill = document.createElement("div");
        fill.className = "prediction-fill";
        fill.style.width = percentage + "%";

        track.appendChild(fill);

        row.appendChild(info);
        row.appendChild(track);

        predictionList.appendChild(row);
    });
}

// Recommendation
function getRecommendation(category) {

    const recommendations = {

        "Plastic":
            "Plastic waste. Separate bottles, containers and plastic packaging. Clean them before sending them for recycling.",

        "Paper":
            "Paper waste. Keep paper and cardboard dry. Separate them for recycling.",

        "Metal":
            "Metal waste. Separate metal cans and objects. Send reusable metal materials to a recycling facility.",

        "Glass":
            "Glass waste. Handle carefully to prevent injuries. Separate glass bottles and containers for recycling.",

        "Trash":
            "General waste. This item was classified as general trash by the model. Check whether it can be reused or recycled."

    };

    return recommendations[category] ||
        "No recommendation available for this category.";
}

// Connect button
analyzeBtn.addEventListener("click", analyzeWaste);

// Start loading the model
loadModel();

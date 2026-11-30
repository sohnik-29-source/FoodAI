const foodImage = document.getElementById("foodImage");
const preview = document.getElementById("imagePreview");
const previewContainer = document.getElementById("preview-container");
const analyzeBtn = document.getElementById("analyzeBtn");
const resultsBox = document.getElementById("results");

let previewURL = null;

// Image preview
foodImage.addEventListener("change", function () {

    const file = this.files[0];

    resultsBox.innerHTML = "";

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
        previewURL = null;
    }

    if (!file) {
        previewContainer.style.display = "none";
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select a valid image.");
        foodImage.value = "";
        previewContainer.style.display = "none";
        return;
    }

    previewURL = URL.createObjectURL(file);

    preview.src = previewURL;
    previewContainer.style.display = "block";
});

// AI food analysis
analyzeBtn.addEventListener("click", async function () {

    const file = foodImage.files[0];

    if (!file) {
        alert("Please upload a food image first!");
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        alert("Please upload an image smaller than 10 MB.");
        return;
    }

    const formData = new FormData();

    formData.append("foodImage", file);

    analyzeBtn.disabled = true;
    analyzeBtn.textContent = "Analyzing...";

    resultsBox.innerHTML = `
        <div class="loading-message">
            <div class="loader"></div>
            <p>FoodAI is analyzing your image...</p>
            <p>Please wait.</p>
        </div>
    `;

    try {

        const response = await fetch("/api/analyze", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Analysis failed.");
        }

        if (!data.predictions || data.predictions.length === 0) {
            throw new Error("No food predictions were returned.");
        }

        let html = `
            <div class="results-heading">
                <span class="eyebrow">AI ANALYSIS COMPLETE</span>
                <h3>Recognition Results</h3>
                <p>Food categories predicted by FoodAI</p>
            </div>
        `;

        data.predictions.forEach((item, index) => {

            html += `
                <div class="result-item">
                    <div>
                        <strong>${index + 1}. ${escapeHTML(item.food)}</strong>
                    </div>

                    <span>${item.confidence}%</span>
                </div>
            `;

        });

        html += `
            <p class="result-note">
                Predictions are AI estimates and may not always
                identify the food correctly.
            </p>
        `;

        resultsBox.innerHTML = html;

    } catch (error) {

        resultsBox.innerHTML = `
            <div class="error-message">
                <strong>Analysis Error</strong>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;

    } finally {

        analyzeBtn.disabled = false;
        analyzeBtn.textContent = "Analyze Food →";

    }

});

function escapeHTML(value) {

    const element = document.createElement("div");

    element.textContent = String(value);

    return element.innerHTML;
}

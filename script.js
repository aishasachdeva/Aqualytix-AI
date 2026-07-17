const quality = document.getElementById("quality");
const causes = document.getElementById("causes");
const usage = document.getElementById("usage");
const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");


const loading = document.getElementById("loading");
const result = document.getElementById("result");

const classification = document.getElementById("classification");
const ph = document.getElementById("ph");
const interpretation = document.getElementById("interpretation");
const recommendation = document.getElementById("recommendation");



preview.addEventListener("click", () => {
    imageInput.click();
});

imageInput.addEventListener("change", function () {

    const file = this.files[0];

    if (!file) return;

    preview.src = URL.createObjectURL(file);
    preview.style.display = "block";

document.querySelector(".upload-box h3").style.display = "none";
document.querySelector(".upload-box p").style.display = "none";
document.querySelector(".upload-box span").style.display = "none";

    loading.classList.remove("hidden");
result.classList.add("hidden");

const loadingText = loading.querySelector("p");

loadingText.innerHTML = "Scanning sample...";

setTimeout(() => {

    loadingText.innerHTML = "Detecting liquid region...";

},500);

setTimeout(() => {

    loadingText.innerHTML = "Measuring colour spectrum...";

},1000);

setTimeout(() => {

    loadingText.innerHTML = "Estimating pH...";

},1500);

setTimeout(() => {

    loadingText.innerHTML = "Generating report...";

},2000);

setTimeout(() => {

    analyzeImage(preview);

},2500);

});

function analyzeImage(img){

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;

    ctx.drawImage(img,0,0);

    const pixels = ctx.getImageData(
        0,
        0,
        canvas.width,
        canvas.height
    ).data;

    let totalR=0;
    let totalG=0;
    let totalB=0;
    let count=0;

    for(let i=0;i<pixels.length;i+=4){

        const r=pixels[i];
        const g=pixels[i+1];
        const b=pixels[i+2];

        const brightness=(r+g+b)/3;

        // Ignore white background
        if(brightness>230) continue;

        // Ignore black shadows
        if(brightness<20) continue;

        // Ignore nearly colourless pixels
        if(
            Math.abs(r-g)<18 &&
            Math.abs(g-b)<18 &&
            Math.abs(r-b)<18
        ) continue;

        totalR+=r;
        totalG+=g;
        totalB+=b;

        count++;

    }

    if(count===0){

        loading.classList.add("hidden");
        result.classList.remove("hidden");

        classification.innerHTML="Unable to Analyse";
        ph.innerHTML="--";
        interpretation.innerHTML="No coloured liquid detected.";
        recommendation.innerHTML="Upload a clearer image.";

        return;
    }

    const r=totalR/count;
    const g=totalG/count;
    const b=totalB/count;

    // ---------- Estimate pH continuously ----------

let pHValue;


// Strong red
if (r > g && r > b) {

    pHValue = 2 + (g / 255) * 3;
}

// Green
else if (g > r && g > b) {

    pHValue = 7 + ((g - r) / 255) * 0.5;
}

// Blue
else if (b > r && b > g) {

    pHValue = 8 + (b / 255) * 3;
}

// Purple / Mixed
else {

    pHValue = 11 + (b / 255) * 3;
}

pHValue = Math.min(14, Math.max(1, pHValue));
pHValue = pHValue.toFixed(1);
if (pHValue < 4) {

    quality.innerHTML = "Poor";

    causes.innerHTML =
        "Industrial discharge, acid rain or chemical contamination.";

    usage.innerHTML =
        "❌ Drinking<br>❌ Irrigation<br>⚠ Laboratory Analysis";

}

else if (pHValue < 6.5) {

    quality.innerHTML = "Fair";

    causes.innerHTML =
        "Organic decomposition or slightly acidic runoff.";

    usage.innerHTML =
        "❌ Drinking<br>⚠ Irrigation<br>✅ Laboratory Testing";

}

else if (pHValue <= 7.5) {

    quality.innerHTML = "Excellent";

    causes.innerHTML =
        "Natural freshwater with balanced chemistry.";

    usage.innerHTML =
        "✅ Drinking<br>✅ Irrigation<br>✅ Aquatic Life";

}

else if (pHValue <= 10.5) {

    quality.innerHTML = "Good";

    causes.innerHTML =
        "Mineral-rich water or alkaline soil.";

    usage.innerHTML =
        "⚠ Drinking<br>✅ Industrial Use<br>⚠ Irrigation";

}

else {

    quality.innerHTML = "Unsafe";

    causes.innerHTML =
        "High alkalinity caused by industrial chemicals.";

    usage.innerHTML =
        "❌ Drinking<br>❌ Irrigation<br>⚠ Laboratory Analysis";

}

// ---------- Classification ----------

let cls;
let interp;
let reco;

if (pHValue < 4) {

    cls = "Strongly Acidic";
    interp = "The water sample is highly acidic.";
    reco = "Not suitable for drinking. Neutralization is recommended.";

}

else if (pHValue < 6.5) {

    cls = "Slightly Acidic";
    interp = "The sample is mildly acidic.";
    reco = "Monitor pH before use.";

}

else if (pHValue <= 7.5) {

    cls = "Neutral";
    interp = "The water appears chemically balanced.";
    reco = "Suitable for general use.";

}

else if (pHValue <= 10.5) {

    cls = "Basic";
    interp = "The sample is alkaline.";
    reco = "Use only if within acceptable standards.";

}

else {

    cls = "Strongly Basic";
    interp = "The water is highly alkaline.";
    reco = "Treatment is recommended before consumption.";

}

// ---------- Show results ----------

loading.classList.add("hidden");
result.classList.remove("hidden");

classification.innerHTML = cls;
ph.innerHTML = pHValue;
interpretation.innerHTML = interp;
recommendation.innerHTML = reco;

}
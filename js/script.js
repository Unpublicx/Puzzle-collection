// script.js - makes the puzzle collection interactive
// Folder layout expected:
//   index.html, css/style.css, js/script.js, data/puzzles.json, images/

// 1. Find the elements on the page that we need (DOM)
const grid = document.querySelector("#card-grid");
const brandSelect = document.querySelector("#brand");
const locationSelect = document.querySelector("#location");
const statusSelect = document.querySelector("#status");
const resultCount = document.querySelector("#result-count");

// The list of puzzles, filled in after the data file is loaded
let puzzles = [];

// 2. Load the data from data/puzzles.json (asynchronous request to the server)
async function loadPuzzles() {
  try {
    const response = await fetch("data/puzzles.json");
    if (!response.ok) {
      throw new Error("Server answered with status " + response.status);
    }
    puzzles = await response.json();

    fillSelect(brandSelect, "Brand");
    fillSelect(locationSelect, "Location");
    fillSelect(statusSelect, "Status");
    showPuzzles();
  } catch (error) {
    grid.textContent = "The puzzles could not be loaded. Open the page through Live Server or GitHub Pages.";
    console.error(error);
  }
}

// 3. The Airtable export writes the image as: photo.jpg (https://temporary-link)
//    The link expires, so we keep only the file name and look for it in our images folder.
function getImagePath(imageText) {
  let fileName = imageText.split(" (http")[0].trim();
  if (!/\.[a-z0-9]+$/i.test(fileName)) {
    fileName += ".jpg";                      // two entries have no extension in the data
  }
  return "images/" + encodeURIComponent(fileName);
}

// 4. Add one <option> for each different value found in the data
function fillSelect(select, field) {
  const values = [...new Set(puzzles.map(function (puzzle) {
    return String(puzzle[field]).trim();     // trim removes accidental spaces
  }))].sort();

  values.forEach(function (value) {
    const option = document.createElement("option");
    option.textContent = value;
    select.appendChild(option);
  });
}

// 5. Show only the puzzles that match the filters
function showPuzzles() {
  const matches = puzzles.filter(function (puzzle) {
    return (brandSelect.value === "All" || puzzle.Brand.trim() === brandSelect.value)
      && (locationSelect.value === "All" || puzzle.Location.trim() === locationSelect.value)
      && (statusSelect.value === "All" || puzzle.Status.trim() === statusSelect.value);
  });

  // Build all cards with a loop (DRY: the card structure is written only once)
  grid.innerHTML = "";
  matches.forEach(function (puzzle) {
    grid.innerHTML += `
      <article class="card">
        <img src="${getImagePath(puzzle.Image)}" alt="${puzzle.Name.trim()}" loading="lazy" onerror="console.warn('Image not found:', this.src)">
        <h3>${puzzle.Name.trim()}</h3>
        <p>Brand: <em>${puzzle.Brand.trim()}</em></p>
        <p>Location: <em>${puzzle.Location.trim()}</em></p>
        <p>Year: <em>${puzzle.Date}</em></p>
        <span class="status">${puzzle.Status}</span>
      </article>`;
  });

  resultCount.textContent = "Showing " + matches.length + " of " + puzzles.length + " puzzles";
}

// 6. Run showPuzzles again whenever the visitor changes a filter (events)
brandSelect.addEventListener("change", showPuzzles);
locationSelect.addEventListener("change", showPuzzles);
statusSelect.addEventListener("change", showPuzzles);

// 7. Start
loadPuzzles();

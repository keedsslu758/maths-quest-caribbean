# Maths Quest Caribbean

A responsive, browser-based primary mathematics practice prototype for Kindergarten–Grade 6, using the four OECS mathematics content strands.

## Features
- Grade selection from Kindergarten to Grade 6.
- Four content strands: Number Sense, Understanding Measurement, Geometric Thinking and Data Handling.
- Game practice (stars) and formal practice (points).
- Immediate answer feedback and explanations.
- Bloom-level labels: Remember, Understand, Apply and Analyse.
- Eastern Caribbean examples and EC$ currency.
- Teacher activity preview (demonstration only).

## Question bank
- 280 original multiple-choice practice items.
- 10 questions for each of the four strands at each of the seven grade levels.
- Three answer choices, answer key, explanation, Bloom level and draft OECS standard mapping for each item.
- The five mathematical processes are treated as cross-strand processes, not additional content strands.

The questions and standard mappings are draft practice resources. Teachers should review accuracy, age suitability and alignment against the full OECS standards before using them for graded assessment.

## Run locally
The app loads `data/question-bank.json` using the browser Fetch API. For that reason, do not open `index.html` directly as a `file://` page. Start a local web server from the project folder instead:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

Alternatively, use the Live Server extension in Visual Studio Code.

## Publish with GitHub Pages
1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Select the `main` branch and `/(root)`, then save.
4. Wait for GitHub Pages to finish publishing. The published URL will be shown in the Pages settings.

## Prototype limitations
- No student or teacher authentication.
- No database or saved student progress; scores exist only for the current round.
- Teacher activity preview does not publish assignments.
- No live class roster or reporting.
- Do not enter identifiable student information during a supervised test.

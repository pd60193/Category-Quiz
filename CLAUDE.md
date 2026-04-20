# Quiz App - Project Documentation

## Project Overview

A web-based quiz application that supports multi-media quiz questions (quiz question with text/image/audio/video) grouped by categories. Each category has a set of questions which are hidden. Once clicked, that specific questions is revealed. Each question will have formatted text along with other media.

The theme for the quiz is 1920s Sherlock Holmes and so I want the UI/UX to reflect that decor.

## Tech Stack

- **UI Libraries**:
  - React
  - KaTeX for math rendering
  - Markdown-it for rich text formatting

## Key Features

### Core Functionality

- **Home Page**: The main page should show all categories along with questions remaining. Use fancy artistic ways to denote a category -- the application is to be used for fun and aesthetics. Make home page also show the scores at the end of every batch. Scores should be visible at all times for all teams (Leaderboard).
- **Leaderboard**: Team names should be configurable in the configs. A team can have multiple members and they should all be configurable.
- **Quiz caching**: Already asked questions stored server-side + client-side and is immune to page refresh+server restart
- **Question navigation**: Make it easy to jump between categories
- **Progress tracking**: Gray out already answered questions.
- **Allow tracking scores for multiple teams**: Questions would be asked 5(configurable) at a time. Make it possible to mark the answers of all 5 questions together for all teams and update scores once all questions are asked.
- **Quiz review**: Detailed review showing correct/incorrect answers after completion of one batch of questions.
- **Math support**: KaTeX rendering for mathematical expressions
- **Markdown support**: Full markdown formatting including code blocks
- **Scoring System**: Each question will have a score which is different. Questions in a given category can have different scores based on the configuration set for the question.

#### Categories

Currently keep placeholders for categories, questions and associated media. This should all be configurable.

## AI Quiz Generation Guidance

When generating quizzes for this app, follow these guidelines:

1. **Math Rendering**: Use KaTeX syntax for mathematical expressions:
   - Inline math: `$expression$`
   - Block math: `$$expression$$`
   - Example: `$\\frac{d}{dx}(x^2) = 2x$`

2. **Markdown Formatting**: Use markdown for better formatting:
   - Code blocks: ` ```language\ncode\n``` `
   - Bold: `**text**`
   - Italic: `*text*`
   - Lists, links, etc.

## Development Notes

### Randomization Logic

- Keep the order of the questions same as that in config.

### Question Navigation

- Make it possible to go back to a question even if grayed out. The question should be clickable but not count towards the batch again.

## Browser Compatibility

- Chrome
- Requires JavaScript enabled
- Responsive design for mobile devices

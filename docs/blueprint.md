# **App Name**: ChapterClarity

## Core Features:

- User Authentication: Secure user sign-up and login using Firebase Authentication.
- File Upload and Parsing: Upload files (PDF, ePub, TXT) and automatically parse them into chapters/sections.
- AI Question Generation: Generate quiz questions after each chapter using the OpenAI API to assess user understanding.
- Interactive Quiz: Present auto-generated questions in multiple formats (multiple choice, fill-in-the-blank, short answer) to the user after each chapter.
- Answer Evaluation & Feedback: Evaluate user answers using AI, provide instant feedback and corrections, enhancing the learning process.
- Progress Tracking: Track reading progress, quiz scores, and completed chapters for each user stored in Firestore.
- Learning tool highlighting related text: The LLM uses reasoning to identify the most important sentences within each chapter and highlight those sentences that are most related to each question to enable easier review of the related context.

## Style Guidelines:

- Primary color: Light lavender (#E6E6FA), to convey calmness and encourage focused learning.
- Background color: Very light grey (#F5F5F5), provides a clean, distraction-free backdrop.
- Accent color: Soft teal (#A0D6B4) for positive feedback and calls to action.
- Body and headline font: 'Literata', a serif font known for being reader friendly
- Use clear, academic-themed icons. Keep consistent visual metaphors throughout.
- Ensure a distraction-free layout focused on readability, easy navigation, and clear calls to action.
- Subtle, non-distracting transitions for feedback and content loading. Use animation to highlight progress.
import { useState } from "react";
import { z } from "zod";
import { useWidget } from "mcp-use/react";
import {
  LANGUAGES,
  DIFFICULTIES,
  DECK_LENGTH_OPTIONS,
  languageNames,
  difficultyLabels,
  difficultyColorStyles,
  getThemeTokens,
  type Language,
  type Difficulty,
} from "./shared/shared-flashcard";

/*
 * createFlashcardDeck widget
 * Configure study session parameters and generate flashcards via LLM.
 * Sends a follow-up message to create deck with specified language, length, and difficulty.
 */

const propSchema = z.object({
  studyLanguage: z
    .enum(["spanish", "french", "german", "italian", "portuguese"])
    .optional()
    .describe("Language for the flashcard deck. Options: spanish, french, german, italian, portuguese"),
  deckLength: z
    .number()
    .int()
    .min(1)
    .max(200)
    .optional()
    .describe("Number of flashcards to include in the deck. Common options: 5, 10, 15, 20, 25, 30, 40, 50. Range: 1-200"),
  difficulty: z
    .enum(["beginner", "intermediate", "advanced"])
    .optional()
    .describe("Difficulty level of the flashcards. Options: beginner, intermediate, advanced"),
});

export const widgetMetadata = {
  description: "Create a flashcard deck by configuring language, difficulty, and number of cards, then generating content via LLM",
  inputs: propSchema,
};

type WidgetProps = z.infer<typeof propSchema>;

const CreateFlashcardDeck: React.FC = () => {
  const { props, theme, sendFollowUpMessage } = useWidget<WidgetProps>();
  const tokens = getThemeTokens(theme);
  const [isGenerating, setIsGenerating] = useState(false);

  // State for selections (use defaults from props if provided)
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(
    props?.studyLanguage ?? "spanish"
  );
  const [selectedDeckLength, setSelectedDeckLength] = useState<number>(
    props?.deckLength ?? 10
  );
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(
    props?.difficulty ?? "beginner"
  );

  const handleGenerateDeck = async () => {
    setIsGenerating(true);
    try {
      // Send a follow-up message to the LLM to generate flashcards and start the study session
      await sendFollowUpMessage(
        `Generate a flashcard deck with the following specifications:
- Language: ${languageNames[selectedLanguage]}
- Number of cards: ${selectedDeckLength}
- Difficulty: ${difficultyLabels[selectedDifficulty]}

Please create ${selectedDeckLength} flashcards in ${languageNames[selectedLanguage]} at ${difficultyLabels[selectedDifficulty]} level. Each card should have a word/phrase in ${languageNames[selectedLanguage]} and its English translation. After generating the deck, call the startStudySession tool with studyLanguage="${selectedLanguage}", deckLength=${selectedDeckLength}, and difficulty="${selectedDifficulty}".`
      );
    } catch (error) {
      console.error("Failed to generate deck:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className={`${tokens.bg} rounded-xl shadow-lg p-8 max-w-2xl mx-auto`}>
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className={`text-3xl font-bold ${tokens.text} mb-2`}>
          Create Flashcard Deck
        </h1>
        <p className={`text-sm ${tokens.subtext}`}>
          Configure your deck and generate flashcards with AI
        </p>
      </div>

      {/* Options Form */}
      <div className="space-y-6">
        {/* Language Selector */}
        <div>
          <label
            htmlFor="language-select"
            className={`block text-sm font-semibold ${tokens.text} mb-2`}
          >
            Language
          </label>
          <select
            id="language-select"
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage((e.target as HTMLSelectElement).value as Language)}
            className={`w-full px-4 py-3 rounded-xl border-2 ${tokens.input} ${tokens.text} font-medium shadow-md transition-all ${tokens.hover} focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer`}
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {languageNames[lang]}
              </option>
            ))}
          </select>
        </div>

        {/* Deck Length Selector */}
        <div>
          <label
            htmlFor="deck-length-select"
            className={`block text-sm font-semibold ${tokens.text} mb-2`}
          >
            Number of Cards
          </label>
          <select
            id="deck-length-select"
            value={selectedDeckLength}
            onChange={(e) => setSelectedDeckLength(Number((e.target as HTMLSelectElement).value))}
            className={`w-full px-4 py-3 rounded-xl border-2 ${tokens.input} ${tokens.text} font-medium shadow-md transition-all ${tokens.hover} focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer`}
          >
            {DECK_LENGTH_OPTIONS.map((num) => (
              <option key={num} value={num}>
                {num} cards
              </option>
            ))}
          </select>
        </div>

        {/* Difficulty Selector */}
        <div>
          <label
            htmlFor="difficulty-select"
            className={`block text-sm font-semibold ${tokens.text} mb-2`}
          >
            Difficulty Level
          </label>
          <select
            id="difficulty-select"
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty((e.target as HTMLSelectElement).value as Difficulty)}
            className={`w-full px-4 py-3 rounded-xl border-2 ${tokens.input} ${tokens.text} font-medium shadow-md transition-all ${tokens.hover} focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer`}
          >
            {DIFFICULTIES.map((diff) => (
              <option key={diff} value={diff}>
                {difficultyLabels[diff]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Selected Configuration Preview */}
      <div className={`mt-8 p-6 rounded-xl border-2 ${tokens.surface} shadow-lg`}>
        <h2 className={`text-lg font-bold ${tokens.text} mb-4 text-center`}>
          Selected Configuration
        </h2>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className={`text-sm font-medium ${tokens.subtext}`}>Language:</span>
            <span className={`text-sm font-bold ${tokens.text}`}>
              {languageNames[selectedLanguage]}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className={`text-sm font-medium ${tokens.subtext}`}>Cards:</span>
            <span className={`text-sm font-bold ${tokens.text}`}>{selectedDeckLength}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className={`text-sm font-medium ${tokens.subtext}`}>Difficulty:</span>
            <span
              className="px-3 py-1 rounded-full text-xs font-semibold text-white"
              style={{
                background: `linear-gradient(to right, ${difficultyColorStyles[selectedDifficulty].from}, ${difficultyColorStyles[selectedDifficulty].to})`
              }}
            >
              {difficultyLabels[selectedDifficulty]}
            </span>
          </div>
        </div>
      </div>

      {/* Info Note */}
      <div className={`mt-6 text-center text-xs ${tokens.subtext}`}>
        <p>Click the button above to generate flashcards and start your study session</p>
      </div>

      {/* Generate Button */}
      <div className="mt-6">
        <button
          type="button"
          onClick={handleGenerateDeck}
          disabled={isGenerating}
          className={`w-full px-6 py-4 rounded-xl font-bold text-lg text-white bg-gradient-to-r from-blue-500 to-purple-600 shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
        >
          {isGenerating ? "Generating Deck..." : "🎯 Generate Flashcard Deck"}
        </button>
      </div>
    </div>
  );
};

export default CreateFlashcardDeck;

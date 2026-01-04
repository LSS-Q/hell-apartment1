
import fs from 'fs';
import path from 'path';

class StressTestGame {
    constructor(storyData) {
        this.storyData = storyData;
        this.currentChapterIndex = 0;
        this.currentLineIndex = 0;
        this.sanity = 100;
        this.turnCount = 0;
        this.isWaitingForChoice = false;
        this.choicePayload = null;
    }

    start() {
        console.log(`Starting Stress Test on ${this.storyData.length} chapters...`);
        this.currentChapterIndex = 0;
        this.currentLineIndex = 0;
        this.isWaitingForChoice = false;
    }

    next() {
        this.turnCount++;

        if (this.currentChapterIndex >= this.storyData.length) {
            return false; // End of game
        }

        const chapter = this.storyData[this.currentChapterIndex];

        // If waiting for choice, make it
        if (this.isWaitingForChoice) {
            this.makeRandomChoice();
            return true;
        }

        // Check for choice at current line
        if (chapter.choices && chapter.choices[this.currentLineIndex]) {
            // console.log(`Choice found at ${this.currentLineIndex}`);
            this.isWaitingForChoice = true;
            this.choicePayload = chapter.choices[this.currentLineIndex];
            return true;
        }

        // Advance line
        this.currentLineIndex++;
        // console.log(`Reading line ${this.currentLineIndex} of ${chapter.content.length}`);

        // Check end of chapter
        if (this.currentLineIndex >= chapter.content.length) {
            this.currentChapterIndex++;
            this.currentLineIndex = 0;
            // console.log(`Finished Chapter ${this.currentChapterIndex - 1}`);

            if (this.currentChapterIndex % 10 === 0) {
                console.log(`Progress: Chapter ${this.currentChapterIndex} / Sanity: ${this.sanity}`);
            }
        }

        return true;
    }

    makeRandomChoice() {
        if (!this.choicePayload) return;

        const randomIdx = Math.floor(Math.random() * this.choicePayload.length);
        const choice = this.choicePayload[randomIdx];

        // Apply sanity
        if (choice.effect && choice.effect.startsWith('sanity')) {
            const diff = parseInt(choice.effect.split('sanity')[1]);
            this.sanity = Math.max(0, Math.min(100, this.sanity + diff));
        }

        this.isWaitingForChoice = false;
        this.choicePayload = null;

        // Advance after choice made (Simulate game.next() call inside makeChoice)
        this.currentLineIndex++;
    }
}

try {
    const storyPath = path.resolve('src/assets/story.json');
    if (!fs.existsSync(storyPath)) {
        process.exit(1);
    }
    const data = JSON.parse(fs.readFileSync(storyPath, 'utf-8'));

    const game = new StressTestGame(data);
    game.start();

    // Run until Ch 100 or 100k turns
    const MAX_TURNS = 100000;
    let playing = true;
    while (playing && game.turnCount < MAX_TURNS) {
        if (game.currentChapterIndex >= 100) {
            console.log("Reached Chapter 100 limit.");
            break;
        }
        playing = game.next();
    }

    console.log(`Test Complete.`);
    console.log(`Final Chapter: ${game.currentChapterIndex}`);
    console.log(`Final Sanity: ${game.sanity}`);

} catch (e) {
    console.error(e);
}

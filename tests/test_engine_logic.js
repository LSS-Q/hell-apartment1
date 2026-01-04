import fs from 'fs';
import path from 'path';

// Mock Story class
class Story {
    constructor(data) {
        this.chapters = data;
    }
    getChapter(index) {
        return this.chapters[index];
    }
}

// Mock Game class
class TestGame {
    constructor(storyData) {
        this.story = new Story(storyData);
        this.currentChapterIndex = 0;
        this.currentLineIndex = 0;
        this.isWaitingForChoice = false;
        this.sanity = 100;
        this.logs = [];
    }

    log(msg) {
        this.logs.push(msg);
        console.log(`[Game] ${msg}`);
    }

    start() {
        this.currentChapterIndex = 0;
        this.currentLineIndex = 0;
        this.log("Started Game");
        this.checkChoices();
    }

    next() {
        if (this.isWaitingForChoice) {
            this.log("Blocked by choice");
            return;
        }

        const chapter = this.story.getChapter(this.currentChapterIndex);
        if (!chapter) return;

        this.currentLineIndex++;

        if (this.currentLineIndex >= chapter.content.length) {
            this.currentChapterIndex++;
            this.currentLineIndex = 0;
            this.log(`Advanced to Chapter ${this.currentChapterIndex}`);
        }
        this.checkChoices();
    }

    checkChoices() {
        const chapter = this.story.getChapter(this.currentChapterIndex);
        if (chapter && chapter.choices && chapter.choices[this.currentLineIndex]) {
            this.isWaitingForChoice = true;
            this.log(`Choice triggered at Chapter ${this.currentChapterIndex}, Line ${this.currentLineIndex}`);
        }
    }

    makeChoice(choiceIndex) {
        if (!this.isWaitingForChoice) return;

        const chapter = this.story.getChapter(this.currentChapterIndex);
        const choice = chapter.choices[this.currentLineIndex][choiceIndex];

        this.log(`Made choice: ${choice.text} (${choice.effect})`);

        if (choice.effect && choice.effect.startsWith('sanity')) {
            const diff = parseInt(choice.effect.split('sanity')[1]);
            this.sanity = Math.max(0, Math.min(100, this.sanity + diff));
            this.log(`Sanity updated to ${this.sanity}`);
        }

        this.isWaitingForChoice = false;
        this.next();
    }
}

// Run Test
try {
    const storyPath = path.resolve('src/assets/story.json');
    if (!fs.existsSync(storyPath)) {
        console.error("Story file not found!");
        process.exit(1);
    }
    const storyData = JSON.parse(fs.readFileSync(storyPath, 'utf-8'));

    const game = new TestGame(storyData);
    game.start();

    // Fast forward to find first choice
    let steps = 0;
    while (!game.isWaitingForChoice && steps < 100) {
        game.next();
        steps++;
    }

    if (game.isWaitingForChoice) {
        console.log("SUCCESS: Choice triggered correctly.");
        game.makeChoice(0);
        console.log(`Final Sanity: ${game.sanity}`);
    } else {
        console.warn("WARNING: No choice found in first 100 lines.");
    }

    console.log("Test Complete.");

} catch (e) {
    console.error("Test Failed:", e);
    process.exit(1);
}

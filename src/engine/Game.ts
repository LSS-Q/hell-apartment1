import { Story } from './Story';
import storyData from '../assets/story.json';

export class Game {
    private story: Story;
    private currentChapterIndex: number = 0;
    private currentLineIndex: number = 0;
    private isWaitingForChoice: boolean = false;
    private sanity: number = 100; // 0-100
    private collectedClues: Set<string> = new Set();

    // Callbacks
    private onUpdate: ((text: string, isNewChapter: boolean) => void) | null = null;
    private onChoices: ((choices: any[]) => void) | null = null;
    private onSanityChange: ((sanity: number) => void) | null = null;
    private onClueCollected: ((clue: string) => void) | null = null;
    private onChapterComplete: ((stats: { sanity: number, clues: number }) => void) | null = null;

    constructor() {
        this.story = new Story(storyData);
    }

    public start() {
        this.currentChapterIndex = 0;
        this.currentLineIndex = 0;
        this.isWaitingForChoice = false;
        this.sanity = 100;
        this.collectedClues.clear();

        // Inject a demo choice for testing if needed
        this.injectDemoChoice();

        this.emitUpdate(true);
        this.checkChoices();
        this.emitSanity();
    }

    private injectDemoChoice() {
        const firstChapter = this.story.getChapter(0);
        if (firstChapter) {
            if (!firstChapter.choices) firstChapter.choices = {};
            firstChapter.choices[5] = [
                { text: "靠近观察墙壁", effect: "sanity-5" },
                { text: "转身逃跑", effect: "sanity-0" }
            ];
        }
    }

    public next() {
        if (this.isWaitingForChoice) return;

        const chapter = this.story.getChapter(this.currentChapterIndex);
        if (!chapter) return;

        this.currentLineIndex++;

        if (this.currentLineIndex >= chapter.content.length) {
            this.currentChapterIndex++;
            this.currentLineIndex = 0;
            const nextChapter = this.story.getChapter(this.currentChapterIndex);

            if (nextChapter) {
                this.emitUpdate(true);
                this.checkChoices();
            } else {
                if (this.onChapterComplete) {
                    this.onChapterComplete({
                        sanity: this.sanity,
                        clues: this.collectedClues.size
                    });
                } else if (this.onUpdate) {
                    this.onUpdate("======== 终 ========", true);
                }
            }
        } else {
            this.emitUpdate(false);
            this.checkChoices();
        }
    }

    private checkChoices() {
        const chapter = this.story.getChapter(this.currentChapterIndex);
        if (chapter && chapter.choices && chapter.choices[this.currentLineIndex]) {
            this.isWaitingForChoice = true;
            if (this.onChoices) {
                this.onChoices(chapter.choices[this.currentLineIndex]);
            }
        }
    }

    public makeChoice(choiceIndex: number) {
        if (!this.isWaitingForChoice) return;

        const chapter = this.story.getChapter(this.currentChapterIndex);
        if (chapter && chapter.choices && chapter.choices[this.currentLineIndex]) {
            const choice = chapter.choices[this.currentLineIndex][choiceIndex];

            // Handle effects
            if (choice.effect) {
                if (choice.effect.startsWith('sanity')) {
                    const diff = parseInt(choice.effect.split('sanity')[1]);
                    this.changeSanity(diff);
                }
            }
        }

        this.isWaitingForChoice = false;
        if (this.onChoices) this.onChoices([]);

        this.next();
    }

    private changeSanity(diff: number) {
        this.sanity = Math.max(0, Math.min(100, this.sanity + diff));
        this.emitSanity();
    }

    private emitSanity() {
        if (this.onSanityChange) {
            this.onSanityChange(this.sanity);
        }
    }

    public collectClue(clue: string) {
        if (!this.collectedClues.has(clue)) {
            this.collectedClues.add(clue);
            this.changeSanity(2); // Reward for finding clue
            if (this.onClueCollected) {
                this.onClueCollected(clue);
            }
        }
    }

    public getCollectedClues(): string[] {
        return Array.from(this.collectedClues);
    }

    public getCurrentText(): string {
        const chapter = this.story.getChapter(this.currentChapterIndex);
        if (!chapter) return "";

        if (this.currentLineIndex === 0 && chapter.content.length > 0) {
            return `<h3>${chapter.title}</h3><p>${chapter.content[0]}</p>`;
        }

        return `<p>${chapter.content[this.currentLineIndex]}</p>`;
    }

    public setUpdateCallback(callback: (text: string, isNewChapter: boolean) => void) {
        this.onUpdate = callback;
    }

    public setChoicesCallback(callback: (choices: any[]) => void) {
        this.onChoices = callback;
    }

    public setSanityCallback(callback: (sanity: number) => void) {
        this.onSanityChange = callback;
    }

    public setClueCallback(callback: (clue: string) => void) {
        this.onClueCollected = callback;
    }

    public setChapterCompleteCallback(callback: (stats: { sanity: number, clues: number }) => void) {
        this.onChapterComplete = callback;
    }

    private emitUpdate(isNewChapter: boolean) {
        if (this.onUpdate) {
            this.onUpdate(this.getCurrentText(), isNewChapter);
        }
    }
}

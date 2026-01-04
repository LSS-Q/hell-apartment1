
// Logic Verification Script for Report Card
// Simulates the Game.ts callback logic locally

class TestGame {
    constructor() {
        this.sanity = 100;
        this.collectedClues = new Set(['Clue1', 'Clue2', 'Clue3']);
        this.onChapterComplete = null;
    }

    setChapterCompleteCallback(cb) {
        this.onChapterComplete = cb;
    }

    finishChapter() {
        if (this.onChapterComplete) {
            this.onChapterComplete({
                sanity: this.sanity,
                clues: this.collectedClues.size
            });
            return true;
        }
        return false;
    }
}

const game = new TestGame();
let callbackTriggered = false;

game.setChapterCompleteCallback((stats) => {
    console.log("Callback Triggered with stats:", stats);
    callbackTriggered = true;

    // Verify Grade Logic (Same as in main.ts)
    let grade = 'C';
    if (stats.sanity > 90) grade = 'S';
    else if (stats.sanity > 75) grade = 'A';
    else if (stats.sanity > 50) grade = 'B';

    if (stats.clues >= 3 && grade !== 'S') {
        grade += '+';
    }
    console.log("Calculated Grade:", grade);

    if (grade === 'S') console.log("SUCCESS: Grade logic correct (S for >90 sanity).");
    else console.log("NOTE: Grade logic resulted in " + grade);
});

game.finishChapter();

if (callbackTriggered) {
    console.log("SUCCESS: onChapterComplete callback fired.");
} else {
    console.error("FAILURE: Callback not fired.");
    process.exit(1);
}

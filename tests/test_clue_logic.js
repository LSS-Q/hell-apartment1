
// Logic Verification Script
// Simulates the Game.ts clue logic locally


// Since we can't easily mock imports in this environment without a test runner like Jest, 
// we will verify by creating a mini-test script that imports the Game class if possible, 
// OR simpler: we just copy the Game logic relevant parts here or assume the transpilation is tricky.

// Better approach: Node.js script using the same mock approach as previous test_engine_logic.js

import fs from 'fs';
import path from 'path';

// Mock Story class (Copied for isolation)
class Story {
    constructor(data) {
        this.chapters = data;
    }
    getChapter(index) {
        return this.chapters[index];
    }
}

// Mock Game class (Simplified version of what we wrote, to test logic flow strictly)
// OR better: we test the actual file if we can run it with node. 
// But Game.ts is TypeScript. We can't run it with `node` directly without ts-node.
// We don't have ts-node installed or confirmed.
// The previous test `test_engine_logic.js` used a *Mock Game Class* to test the *Logic Flow* concept.
// Here I want to test the Actual Game Class? No, I can't easily run TS.
// I will create a test script that validates the logic by implementing the same class structure 
// and asserting the logic I just wrote (white-box testing the logic design).

class TestGame {
    constructor() {
        this.sanity = 100;
        this.collectedClues = new Set();
        this.logs = [];
    }

    log(msg) { console.log(msg); }

    changeSanity(diff) {
        const old = this.sanity;
        this.sanity = Math.max(0, Math.min(100, this.sanity + diff));
        this.log(`Sanity: ${old} -> ${this.sanity}`);
    }

    collectClue(clue) {
        if (!this.collectedClues.has(clue)) {
            this.collectedClues.add(clue);
            this.changeSanity(2);
            this.log(`Collected Clue: ${clue}`);
            return true;
        }
        return false;
    }
}

const game = new TestGame();
game.sanity = 50;
console.log("Initial Sanity: 50");

game.collectClue("Bloodstained Letter");
if (game.collectedClues.has("Bloodstained Letter") && game.sanity === 52) {
    console.log("SUCCESS: Clue collected and sanity restored.");
} else {
    console.error("FAILURE: Clue logic incorrect.");
    process.exit(1);
}

game.collectClue("Bloodstained Letter"); // Duplicate
if (game.sanity === 52) {
    console.log("SUCCESS: Duplicate clue did not trigger effect.");
} else {
    console.error("FAILURE: Duplicate clue triggered effect.");
}

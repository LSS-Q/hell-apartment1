import fs from 'fs';
import path from 'path';

const inputFile = path.resolve('《地狱公寓》.txt');
const outputFile = path.resolve('src/assets/story.json');

const assetsDir = path.dirname(outputFile);
if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
}

console.log(`Reading from ${inputFile}...`);
try {
    const content = fs.readFileSync(inputFile, 'utf-8');
    const lines = content.split(/\r?\n/);

    const chapters = [];
    let currentChapter = null;
    let capture = false;

    // Heuristics for choices
    const contextRules = [
        { regex: /听到|声音|脚步/, choices: [{ text: "仔细聆听", effect: "sanity-5" }, { text: "捂住耳朵", effect: "sanity-0" }] },
        { regex: /看|盯着|注视/, choices: [{ text: "靠近观察", effect: "sanity-10" }, { text: "移开视线", effect: "sanity-0" }] },
        { regex: /血|尸体|鬼|死/, choices: [{ text: "强忍恐惧", effect: "sanity-20" }, { text: "转身逃离", effect: "sanity-0" }] },
        { regex: /？|\?/, choices: [{ text: "陷入沉思", effect: "sanity-0" }, { text: "不再多想", effect: "sanity-0" }] }
    ];

    // Clue keywords to highlight
    const clueKeywords = ["尸体", "血字", "影子", "脚步声", "深渊", "画", "日记", "照片", "镜子", "电梯", "鬼", "死者"];

    function injectClues(chapter) {
        chapter.content = chapter.content.map(line => {
            let newLine = line;
            clueKeywords.forEach(keyword => {
                if (newLine.includes(keyword)) {
                    // Simple replacement, might replace multiple times but that's okay for now.
                    // Using regex with global flag to replace all instances
                    const regex = new RegExp(keyword, 'g');
                    newLine = newLine.replace(regex, `<span class="clue-text" data-clue="${keyword}">${keyword}</span>`);
                }
            });
            return newLine;
        });
    }

    function injectChoices(chapter) {
        injectClues(chapter); // Inject clues first

        if (chapter.content.length < 5) return; // Skip short chapters

        let injectedCount = 0;
        chapter.choices = {};

        for (let i = 0; i < chapter.content.length; i++) {
            const line = chapter.content[i];

            // Limit choices per chapter to avoid fatigue (e.g., max 3)
            if (injectedCount >= 3) break;

            // Spacing check: Don't put choices too close together (min 10 lines)
            for (const rule of contextRules) {
                if (rule.regex.test(line)) {
                    // 40% chance to inject if matched, to keep it unpredictable
                    if (Math.random() > 0.6) {
                        chapter.choices[i] = rule.choices;
                        injectedCount++;
                        i += 10; // Skip ahead to ensure spacing
                        break;
                    }
                }
            }
        }

        // Fallback: If no choices injected, force one in the middle
        if (injectedCount === 0) {
            const midPoint = Math.floor(chapter.content.length / 2);
            chapter.choices[midPoint] = [{ text: "环顾四周", effect: "sanity-0" }, { text: "继续前行", effect: "sanity-0" }];
        }
    }

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();

        if (line.includes('========正文========')) {
            capture = true;
            continue;
        }

        if (!capture) continue;

        // Match "第X章 Title" or "序"
        const isChapter = /^第[零一二三四五六七八九十百千]+章/.test(line) || line === '序';

        if (isChapter) {
            if (currentChapter) {
                injectChoices(currentChapter);
                chapters.push(currentChapter);
            }
            currentChapter = {
                title: line,
                content: [],
                choices: {}
            };
        } else if (currentChapter) {
            if (line) {
                // Basic sanitization
                let sanitized = line.replace(/<[^>]*>?/gm, '');
                if (sanitized.length > 2) { // Filter out extremely short noise lines
                    currentChapter.content.push(sanitized);
                }
            }
        }
    }

    if (currentChapter) {
        injectChoices(currentChapter);
        chapters.push(currentChapter);
    }

    console.log(`Parsed ${chapters.length} chapters.`);
    fs.writeFileSync(outputFile, JSON.stringify(chapters, null, 2));
    console.log(`Saved to ${outputFile}`);
} catch (error) {
    console.error("Error parsing file:", error);
}

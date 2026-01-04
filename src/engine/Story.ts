export interface Choice {
    text: string;
    nextIndex?: number; // Jump to specific line or chapter (simplified for now)
    effect?: string; // e.g., 'sanity-10'
}

export interface Chapter {
    title: string;
    content: string[];
    // Map line index to choices. Key: line number, Value: Array of choices
    choices?: { [lineIndex: number]: Choice[] };
}

export class Story {
    private chapters: Chapter[];

    constructor(data: any) {
        this.chapters = data as Chapter[];
    }

    getChapter(index: number): Chapter | null {
        if (index >= 0 && index < this.chapters.length) {
            return this.chapters[index];
        }
        return null;
    }

    getTotalChapters(): number {
        return this.chapters.length;
    }
}

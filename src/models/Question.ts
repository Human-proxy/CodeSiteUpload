import "../hicConfig";
import { User } from "./User";
import { Answer } from "./Answer";
import { api, types } from "@hboictcloud/api";

type QuestionData = {
    id: number;
    created_at: Date;
    author: number; // Author User ID
    title: string;
    message: string;
    last_edited_at: Date | undefined;
};

export class Question {
    private _id?: number;
    private _created_at?: Date;
    private _last_edited_at?: Date | undefined;
    private _author: User;
    private _title: string;
    private _message: string;

    public constructor(title: string, message: string, author: User, id?: number, created_at?: Date, last_edited_at?: Date) {
        this._title = title;
        this._message = message;
        this._author = author;
        if (id) {
            this._id = id;
        }
        if (created_at) {
            this._created_at = new Date(created_at);
        }
        if (last_edited_at) {
            this._last_edited_at = new Date(last_edited_at);
        }
    }

    public static async getQuestionById(id: number): Promise<Question | undefined> {
        try {
            const result: QuestionData[] = await api.queryDatabase(
                "SELECT * FROM `question` WHERE `id` = ?",
                id
            ) as QuestionData[];

            if (result.length === 0) {
                throw new Error("Question not found");
            }
            else {
                const userId: number = result[0].author;
                const user: User = await User.getUserById(userId) as User;

                return new Question(result[0].title, result[0].message, user, result[0].id, result[0].created_at, result[0].last_edited_at);
            }
        }
        catch (reason) {
            throw new Error(`getQuestionById: ${reason}`);
        }
    }

    public static async getQuestionsByAuthor(author: User, limit: number = 1024): Promise<Question[] | undefined> {
        try {
            const result: QuestionData[] = await api.queryDatabase(
                "SELECT * FROM `question` WHERE `author` = ? ORDER BY `created_at` DESC LIMIT ?",
                author.id, limit
            ) as QuestionData[];

            return await Promise.all(result.map(async (question: QuestionData) => {
                const author: User = await User.getUserById(question.author) as User;
                return new Question(question.title, question.message, author, question.id, question.created_at, question.last_edited_at);
            }));
        }
        catch (reason) {
            throw new Error(`getQuestionsByAuthor: ${reason}`);
        }
    }

    public static async getRecentQuestions(limit: number, offset: number, showAnswered: boolean = true, minimumExperience = 0): Promise<Question[] | undefined> {
        try {
            const query: string = showAnswered
                ? "SELECT q.* FROM `question` q LEFT JOIN `answer` a ON q.id = a.question LEFT JOIN `user` u ON q.author = u.id WHERE a.id IS NULL AND u.experience > ? ORDER BY q.`created_at` DESC LIMIT ? OFFSET ?"
                : "SELECT DISTINCT q.* FROM `question` q LEFT JOIN `answer` a ON q.id = a.question LEFT JOIN `user` u ON q.author = u.id WHERE u.experience > ? ORDER BY q.`created_at` DESC LIMIT ? OFFSET ?";
            const result: QuestionData[] = await api.queryDatabase(query, minimumExperience, limit, offset) as QuestionData[];

            return await Promise.all(result.map(async (question: QuestionData) => {
                const author: User = await User.getUserById(question.author) as User;
                return new Question(question.title, question.message, author, question.id, question.created_at, question.last_edited_at);
            }));
        }
        catch (reason) {
            throw new Error(`getRecentQuestions: ${reason}`);
        }
    }

    public async getAnswers(limit: number = 0, offset: number = 0): Promise<Answer[] | undefined> {
        try {
            const result: Answer[] | undefined = await Answer.getAnswersByQuestion(this, limit, offset);
            return result;
        }
        catch (reason) {
            throw new Error(`getAnswers: ${reason}`);
        }
    }

    public async getAnswerCount(): Promise<number> {
        try {
            const result: { count: number }[] = await api.queryDatabase(
                "SELECT COUNT(*) AS `count` FROM `answer` WHERE `question` = ?",
                this._id
            ) as { count: number }[];

            return result[0].count;
        }
        catch (reason) {
            throw new Error(`getAnswerCount: ${reason}`);
        }
    }

    public async create(): Promise<boolean> {
        try {
            const result: types.NonQueryResult = await api.queryDatabase(
                "INSERT INTO `question` (`title`, `message`, `author`) VALUES (?, ?, ?)",
                this._title, this._message, this._author.id
            ) as types.NonQueryResult;

            await Question.getQuestionById(result.insertId).then((question: Question | undefined) => {
                if (question) {
                    this._id = question.id;
                    this._created_at = question.createdAt;
                    this._last_edited_at = question.lastEditedAt;
                }
            });

            return true;
        }
        catch (reason) {
            throw new Error(`create: ${reason}`);
        }
    }

    public async update(): Promise<boolean> {
        try {
            await api.queryDatabase(
                "UPDATE `question` SET `title` = ?, `message` = ?, `author` = ? WHERE `id` = ?",
                this._title, this._message, this._author.id, this._id
            ) as QuestionData[];

            // Refresh the parent object fields
            const question: Question | undefined = await Question.getQuestionById(this._id as number);
            if (question) {
                Object.assign(this, question);
            }
            return true;
        }
        catch (reason) {
            throw new Error(`update: ${reason}`);
        }
    }

    public async delete(): Promise<boolean> {
        try {
            await api.queryDatabase(
                "DELETE FROM `question` WHERE `id` = ?",
                this._id
            ) as QuestionData[];

            return true;
        }
        catch (reason) {
            throw new Error(`delete: ${reason}`);
        }
    }

    public get id(): number {
        if (!this._id) {
            throw new Error("Question has no id");
        }
        return this._id;
    }

    public get createdAt(): Date {
        if (!this._created_at) {
            throw new Error("Question has no creation date");
        }
        return this._created_at;
    }

    public get formattedCreatedAt(): string {
        return this.createdAt.toLocaleString("nl-NL");
    }

    public get lastEditedAt(): Date | undefined {
        return this._last_edited_at;
    }

    public get formattedLastEditedAt(): string | undefined {
        if (this.lastEditedAt) {
            return this.lastEditedAt.toLocaleString("nl-NL");
        }
        else {
            return undefined;
        }
    }

    public get author(): User {
        return this._author;
    }

    public set author(author: User) {
        this._author = author;
    }

    public get title(): string {
        return this._title;
    }

    public set title(title: string) {
        this._title = title;
    }

    public get message(): string {
        return this._message;
    }

    public set message(message: string) {
        this._message = message;
    }
}

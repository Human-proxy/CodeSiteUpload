import "../hicConfig";
import { User } from "./User";
import { Question } from "./Question";
import { api, types } from "@hboictcloud/api";

type AnswerData = {
    id: number;
    created_at: Date;
    author: number; // Author User ID
    question: number; // Question ID
    message: string;
    last_edited_at: Date | undefined;
};

export class Answer {
    private _id?: number;
    private _created_at?: Date;
    private _last_edited_at?: Date | undefined;
    private _author: User;
    private _question: Question;
    private _message: string;

    public constructor(message: string, author: User, question: Question, id?: number, created_at?: Date, last_edited_at?: Date) {
        this._message = message;
        this._author = author;
        this._question = question;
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

    public static async getAnswerById(id: number): Promise<Answer | undefined> {
        try {
            const result: AnswerData[] = await api.queryDatabase(
                "SELECT * FROM `answer` WHERE `id` = ?",
                id
            ) as AnswerData[];

            if (result.length === 0) {
                return undefined;
            }
            else {
                const userId: number = result[0].author;
                const user: User = await User.getUserById(userId) as User;

                const questionId: number = result[0].question;
                const question: Question = await Question.getQuestionById(questionId) as Question;

                return new Answer(result[0].message, user, question, result[0].id, result[0].created_at, result[0].last_edited_at);
            }
        }
        catch (reason) {
            throw new Error(`getAnswerById: ${reason}`);
        }
    }

    public static async getAnswersByQuestion(question: Question, limit: number = 0, offset: number = 0): Promise<Answer[] | undefined> {
        try {
            const result: AnswerData[] = await api.queryDatabase(
                "SELECT * FROM `answer` WHERE `question` = ? ORDER BY `created_at` ASC LIMIT ? OFFSET ?",
                question.id, limit, offset
            ) as AnswerData[];

            return await Promise.all(result.map(async (answer: AnswerData) => {
                const author: User = await User.getUserById(answer.author) as User;
                return new Answer(answer.message, author, question, answer.id, answer.created_at, answer.last_edited_at);
            }));
        }
        catch (reason) {
            console.log(reason);
            throw new Error(`getAnswersByQuestion: ${reason}`);
        }
    }

    public async create(): Promise<boolean> {
        try {
            const result: types.NonQueryResult = await api.queryDatabase(
                "INSERT INTO `answer` (`message`, `author`, `question`) VALUES (?, ?, ?)",
                this._message, this._author.id, this._question.id
            ) as types.NonQueryResult;

            await Answer.getAnswerById(result.insertId).then((answer: Answer | undefined) => {
                if (answer) {
                    this._id = answer.id;
                    this._created_at = answer.created_at;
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
                "UPDATE `answer` SET `message` = ?, `author` = ?, `question` = ? WHERE `id` = ?",
                this._message, this._author.id, this._question.id, this._id
            ) as AnswerData[];

            // Refresh the parent object fields
            const answer: Answer | undefined = await Answer.getAnswerById(this._id as number);
            if (answer) {
                Object.assign(this, answer);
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
                "DELETE FROM `answer` WHERE `id` = ?",
                this._id
            ) as AnswerData[];

            return true;
        }
        catch (reason) {
            throw new Error(`delete: ${reason}`);
        }
    }

    public get id(): number {
        if (!this._id) {
            throw new Error("Answer has no id");
        }
        return this._id;
    }

    public get created_at(): Date {
        if (!this._created_at) {
            throw new Error("Answer has no creation date");
        }
        return this._created_at;
    }

    public get formattedCreatedAt(): string {
        return this.created_at.toLocaleString("nl-NL");
    }

    public get lastEditedAt(): Date | undefined {
        return this._last_edited_at;
    }

    public get formattedLastEditedAt(): string | undefined {
        if (this._last_edited_at) {
            return this._last_edited_at.toLocaleString("nl-NL");
        }
        return undefined;
    }

    public get author(): User {
        return this._author;
    }

    public set author(author: User) {
        this._author = author;
    }

    public get question(): Question {
        return this._question;
    }

    public set question(question: Question) {
        this._question = question;
    }

    public get message(): string {
        return this._message;
    }

    public set message(message: string) {
        this._message = message;
    }
}

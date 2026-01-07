import "../hicConfig";
import { api, types } from "@hboictcloud/api";
import * as EmailValidator from "email-validator";

type UserData = {
    id: number;
    email: string;
    username: string;
    password: string;
    expertise?: string;
    avatar?: string;
    experience?: number;
    birthdate?: Date;
};

export class User {
    public _id?: number;
    public _email: string;
    public _username: string;
    public _password: string;
    public _expertise?: string[];
    public _avatar?: string;
    public _experience?: number;
    public _birthdate?: Date;

    public constructor(
        email: string,
        password: string,
        username: string,
        id?: number,
        expertise?: string[],
        avatar?: string,
        experience?: number,
        birthdate?: Date
    ) {
        if (!EmailValidator.validate(email)) {
            throw new Error("Invalid email");
        }

        this._email = email;
        this._password = password;
        this._username = username;
        if (id) {
            this._id = id;
        }
        if (expertise) {
            this._expertise = expertise;
        }
        if (avatar) {
            this._avatar = avatar;
        }
        if (experience) {
            this._experience = experience;
        }
        if (birthdate) {
            this._birthdate = new Date(birthdate);
        }
    }

    public async doesUserExistsForEmail(email: string): Promise<boolean | undefined> {
        try {
            const result: UserData[] = await api.queryDatabase(
                "SELECT * FROM `user` WHERE `email` = ?",
                email
            ) as UserData[];

            return result.length > 0;
        }
        catch (reason) {
            throw new Error(`doesUserExistsForEmail: ${reason}`);
        }
    }

    public async doesUserExistsForUsername(username: string): Promise<boolean | undefined> {
        try {
            const result: UserData[] = await api.queryDatabase(
                "SELECT * FROM `user` WHERE `username` = ?",
                username
            ) as UserData[];

            return result.length > 0;
        }
        catch (reason) {
            throw new Error(`doesUserExistsForUsername: ${reason}`);
        }
    }

    public static async getUserById(id: number): Promise<User | undefined> {
        try {
            const result: UserData[] = await api.queryDatabase(
                "SELECT * FROM `user` WHERE `id` = ?",
                id
            ) as UserData[];

            if (result.length === 0) {
                return undefined;
            }
            else {
                let expertise: string[] | undefined = undefined;
                if (result[0].expertise) {
                    expertise = JSON.parse(result[0].expertise) as string[];
                }
                return new User(
                    result[0].email,
                    result[0].password,
                    result[0].username,
                    result[0].id,
                    expertise,
                    result[0].avatar,
                    result[0].experience,
                    result[0].birthdate
                );
            }
        }
        catch (reason) {
            throw new Error(`getUserById: ${reason}`);
        }
    }

    public static async getUserByEmailAndPassword(email: string, password: string): Promise<User | undefined> {
        try {
            const result: UserData[] = await api.queryDatabase(
                "SELECT * FROM `user` WHERE `email` = ? AND `password` = ?",
                email, password
            ) as UserData[];

            if (result.length === 0) {
                return undefined;
            }
            else {
                let expertise: string[] | undefined = undefined;
                if (result[0].expertise) {
                    expertise = JSON.parse(result[0].expertise) as string[];
                }
                return new User(
                    result[0].email,
                    result[0].password,
                    result[0].username,
                    result[0].id,
                    expertise,
                    result[0].avatar,
                    result[0].experience,
                    result[0].birthdate
                );
            }
        }
        catch (reason) {
            throw new Error(`getUserByEmailAndPassword: ${reason}`);
        }
    }

    public async create(): Promise<boolean> {
        try {
            const expertise: string | null = this._expertise ? JSON.stringify(this._expertise) : null;
            const result: types.NonQueryResult = await api.queryDatabase(
                "INSERT INTO `user` (`email`, `password`, `username`, `avatar`, `expertise`, `experience`, `birthdate`) VALUES (?, ?, ?, ?, ?, ?, ?)",
                this._email, this._password, this._username, this._avatar, expertise, this._experience, this._birthdate
            ) as types.NonQueryResult;

            this._id = result.insertId;

            return true;
        }
        catch (reason) {
            throw new Error(`create: ${reason}`);
        }
    }

    public async update(): Promise<boolean> {
        try {
            // this line is needed for the profile page or the code wont work at all
            // Note: MySQL expects a specific date/time format which is why it's broken without this line.
            const formattedBirthdate: string | null = this._birthdate ? new Date(this._birthdate).toISOString().split("T")[0] : null;
            const expertise: string | null = this._expertise ? JSON.stringify(this._expertise) : null;
            await api.queryDatabase(
                "UPDATE `user` SET `email` = ?, `password` = ?, `username` = ?, `avatar` = ?, `expertise` = ?, `experience` = ?, `birthdate` = ? WHERE `id` = ?",
                this._email, this._password, this._username, this._avatar, expertise, this._experience, formattedBirthdate, this._id
            ) as UserData[];

            // Refresh the parent object fields
            const user: User | undefined = await User.getUserById(this._id as number);
            if (user) {
                Object.assign(this, user);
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
                "DELETE FROM `user` WHERE `id` = ?",
                this._id
            ) as UserData[];

            return true;
        }
        catch (reason) {
            throw new Error(`delete: ${reason}`);
        }
    }

    public get id(): number {
        if (!this._id) {
            throw new Error("User has no id");
        }
        return this._id;
    }

    public get email(): string {
        return this._email;
    }

    public set email(email: string) {
        this._email = email;
    }

    public get password(): string {
        return this._password;
    }

    public set password(password: string) {
        this._password = password;
    }

    public get username(): string {
        return this._username;
    }

    public set username(username: string) {
        this._username = username;
    }

    public get expertise(): string[] | undefined {
        return this._expertise;
    }

    public set expertise(expertise: string[] | undefined) {
        this._expertise = expertise;
    }

    public get avatar(): string {
        if (!this._avatar) {
            return "/assets/img/accountIcon.png";
        }
        return this._avatar;
    }

    public set avatar(avatar: string | undefined) {
        this._avatar = avatar;
    }

    public get experience(): number | undefined {
        return this._experience;
    }

    public set experience(experience: number | undefined) {
        this._experience = experience;
    }

    public get birthdate(): Date | undefined {
        return this._birthdate;
    }

    public get formattedBirthdate(): string | undefined {
        if (!this._birthdate) {
            return undefined;
        }
        return this._birthdate.toISOString().split("T")[0];
    }

    public set birthdate(birthdate: Date | undefined) {
        this._birthdate = birthdate;
    }
}

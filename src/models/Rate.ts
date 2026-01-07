import "../hicConfig";
import { api } from "@hboictcloud/api";

type RatingQueryResult = {
    value: number;
};
type IdQueryResult = {
    value: number;
    id: number;
};

// eslint-disable-next-line @typescript-eslint/no-extraneous-class
export class rating {
    public static async checkRateDisplayAll(_awnser_id: number): Promise<number> {
        let totalStars: number = 0;
        const arrayAll: RatingQueryResult[] = await api.queryDatabase(
            "SELECT value FROM RATINGS WHERE answer_id=?",
            _awnser_id

        ) as RatingQueryResult[];
        for (let i: number = 0; i < arrayAll.length; i++) {
            totalStars += arrayAll[i].value;
        }
        const average: number = totalStars / arrayAll.length;
        if (isNaN(average)) {
            return 0;
        }
        return average;
    }

    public static async checkRateDisplay(_awnser_id: number, _user_id: number): Promise<number | undefined> {
        const array: RatingQueryResult[] = await api.queryDatabase(
            "SELECT id, value FROM RATINGS WHERE answer_id=? AND user_id=?",
            _awnser_id, _user_id

        ) as RatingQueryResult[];
        if (array.length !== 0) {
            return array[0].value;
        }
        else {
            return undefined;
        }
    }

    public static async checkrate(_awnser_id: number, _user_id: number, _author_id: number, _value: number): Promise<void> {
        const array: IdQueryResult[] = await api.queryDatabase(
            "SELECT id, value FROM RATINGS WHERE answer_id=? AND user_id=?",
            _awnser_id, _user_id

        ) as IdQueryResult[];
        if (array.length === 0) {
            // console.log("this has not been rated");
            await this.rate(_awnser_id, _user_id, _author_id, _value);
        }
        else {
            // console.log(`this has been rated ${array[0].value}`);
            const id: number = Number(array[0].id);
            if (array[0].value === _value) {
                // console.log("you rated it the same");
                await this.deleteRate(id);
            }

            else {
                await this.updateRate(id, _value);
            }
        }
    }

    public static async rate(_awnser_id: number, _user_id: number, _author_id: number, _value: number): Promise<void> {
        await api.queryDatabase(
            "INSERT INTO `ratings`(`answer_id`, `user_id`,`author_id`, `value`) VALUES (?,?,?,?)",
            _awnser_id, _user_id, _author_id, _value
        );
    }

    public static async updateRate(_id: number, _value: number): Promise<void> {
        // console.log(_id);
        // console.log(_value);

        try {
            await api.queryDatabase(
                "UPDATE `ratings` SET value = ? WHERE id = ?",
                _value, _id
            );
        }
        catch (e) {
            console.log(e);
        }
        // console.log("updated");
    }

    public static async deleteRate(_id: number): Promise<void> {
        try {
            await api.queryDatabase(
                "DELETE FROM `ratings` WHERE id = ?",
                _id
            );
        }
        catch (e) {
            console.log(e);
        }
    }

    public static async getUserAverageScore(_author_id: number): Promise <number | undefined> {
        let averageStars: number = 0;
        const arrayAverage: RatingQueryResult[] = await api.queryDatabase(
            "SELECT value FROM RATINGS WHERE author_id=?",
            _author_id

        ) as RatingQueryResult[];
        for (let i: number = 0; i < arrayAverage.length; i++) {
            averageStars += arrayAverage[i].value;
        }
        if (arrayAverage.length !== 0) {
            const average: number = averageStars / arrayAverage.length;
            return average;
        }
        else {
            return 0;
        }
    }
};

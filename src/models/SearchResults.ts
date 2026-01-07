import "../hicConfig";
import { api } from "@hboictcloud/api";
import { Question } from "./Question";

type SearchResultsData = {
    id: number | undefined;
};

export enum TimeSort {
    ASCENDING = "ASC",
    DESCENDING = "DESC",
}

export class SearchResults {
    private _query: string | undefined;
    private _limit: number | undefined;
    private _sort: TimeSort | undefined;
    private _results: Question[] | undefined;

    public constructor(query: string | undefined, limit: number | undefined, sort: TimeSort | undefined) {
        this._query = query;
        this._limit = limit;
        this._sort = sort;
    }

    public async search(): Promise<Question[] | undefined> {
        try {
            const wildcardQuery: string = `%${this._query}%`;
            let sql: string = "SELECT `id`" +
              " FROM `question`" +
              " WHERE MATCH(`title`, `message`) AGAINST (? IN NATURAL LANGUAGE MODE)" +
              " OR `title` LIKE ? OR `message` LIKE ?" +
              " ORDER BY `title` DESC";
            if (this._sort) {
                sql += `, \`created_at\` ${this._sort}`;
            }
            if (this._limit) {
                sql += ` LIMIT ${this._limit}`;
            }
            const result: SearchResultsData[] = await api.queryDatabase(sql, this._query, wildcardQuery, wildcardQuery, this._limit) as SearchResultsData[];

            this._results = (await Promise.all(result.map(async (data: SearchResultsData) => {
                return await Question.getQuestionById(data.id as number) as Question;
            })));
            return this._results;
        }
        catch (reason) {
            throw new Error(`_search: ${reason}`);
        }
    }
}

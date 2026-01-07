import "./hicConfig";
import { session, url } from "@hboictcloud/api";
import { User } from "./models/User";

/**
 * Check if the user is logged in and has a valid session
 * Redirects the user to the login page otherwise.
 * @returns User object if the user is logged in, undefined otherwise
 */
export async function checkSession(loginRedirect: boolean = true): Promise<User | undefined> {
    const userId: number | undefined = session.get("userId") as number | undefined;
    const sessionExpiryTime: number | undefined = session.get("sessionExpiryTime") as number | undefined;
    const redirect: string = encodeURIComponent(window.location.pathname + window.location.search);

    if (userId === undefined || sessionExpiryTime === undefined) {
        clearSession();
        if (loginRedirect) {
            url.redirect("/login", {
                state: "NOT_LOGGED_IN",
                redirect: redirect,
            });
        }
        return;
    }
    if (sessionExpiryTime < Date.now()) {
        clearSession();
        if (loginRedirect) {
            url.redirect("/login", {
                state: "SESSION_EXPIRED",
                redirect: redirect,
            });
        }
        return;
    }

    let user: User | undefined = undefined;
    try {
        const _user: User | undefined = await User.getUserById(userId);

        if (_user !== undefined) {
            renewSession();
            user = _user;
        }
    }
    catch (error) {
        console.error(error);
        if (loginRedirect) {
            url.redirect("/login", {
                state: "USER_NOT_FOUND",
                redirect: redirect,
            });
        }
    }

    // By now, user should always be defined, otherwise the page would have redirected
    return user!;
}

/**
 * Renew the session by 1 hour
 * Should not be called outside of checkSession()
 */
function renewSession(): void {
    session.set("sessionExpiryTime", Date.now() + 3600 * 1000); // Renew session by 1 hour everytime
}

/**
 * Create a session for the user
 * @param userId The user id
 */
export function createSession(userId: number): void {
    session.set("userId", userId);
    renewSession();
}

/**
 * Clear the session and sign out the user
 */
export function clearSession(): void {
    session.clear();
}

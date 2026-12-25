# One Christmas year for the whole app, kept in the URL

The **Christmas year** is a setting for the whole app, the way switching organisation is in other products. One selector in the sidebar changes it, and every page shows that year. It was first a selector on each page, but the choice was lost whenever a **User** moved between the home page and "You're getting".

The selected year is the `year` query in the URL and is stored nowhere else. `useSelectedChristmasYear()` reads it and falls back to the current year. The years allowed are the current one, the next one, and any year that already has a **List**, so past Christmases stay available. The API refuses any other year, or anything that is not a plain number, with a 400. Links between pages pass it on, so any new link to a page that depends on the year must too.

A **List** belongs to one year. Opening one selects its year, even from a link without a `year`, and choosing another year while it is open goes to the home page for that year.

## Considered options

- A selector on each page. Rejected because the year had to be picked again after using the sidebar.
- Keep the year in shared state, or save it for each **User**. Rejected because the URL already survives a refresh, works with the back button and can be shared, and a second copy could disagree with it. A saved year would also still be selected the next Christmas.
- No year on "You're getting", showing every **Claim** a **User** has ever made. Rejected because past years would mix with what they still have to get.

## Consequences

On small screens the selector is inside the sidebar menu, so it takes one more tap to reach.

The server takes the year as a request parameter and stores no selected year. "You're getting" checks it through each **Wish**'s **List**. This is not what makes the query slow: on a laptop with 20,000 generated wishes it took about 4.5 ms for one year and 5.2 ms with no year check. Either way SQLite scans the whole wish table, so the time grows with the total number of wishes, not with how many the **User** has claimed.

## Revisit when

- **User**s want the app to remember a year between visits.
- `GET /api/claims` becomes noticeably slow in production. Start with the wish table scan: find the **User**'s claims first, through `claim_user_idx`, before considering a copy of the year on wishes or claims.

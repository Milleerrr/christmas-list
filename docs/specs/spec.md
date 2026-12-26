Status: ready-for-agent

# Christmas lists

## Problem Statement

Each Christmas the family writes what they want in Apple Notes or a WhatsApp thread. Links, size, and colour get lost in the chat. Two people buy the same thing, or an expensive present is awkward to split. Nobody can see whether an order has been placed or has arrived. If the person whose list it is can see who is buying what, the surprise is gone.

## Solution

A signed-in website where each person may keep one list per Christmas year. Anyone signed in can read every list. People claim wishes, including joining someone already on a wish, and each of them tracks their own progress. The list owner sees only the wishes they wrote. They never see who claimed them, or whether those claims are ordered or delivered.

## User Stories

1. As a signed-out visitor, I want every page to send me to a login screen, so that lists and claims stay off the public web.
2. As a visitor, I want to sign up and sign in with Google, so that getting in is quick.
3. As a visitor, I want to sign up and sign in with email and password, so that I can use the app without Google.
4. As a visitor, I want a display name when I sign up with email, so that my list is headed by my name rather than my email address.
5. As a Google user, I want my Google name to be my display name, so that I do not type it again.
6. As a returning person, I want the same email from Google and from a password to be one user, so that I do not end up with two lists.
7. As an email-and-password user, I want to reset a forgotten password by email, so that I am not locked out.
   7a. As an email-and-password user, I want to confirm my email with a one-time code before I can sign in, so that nobody can sign up with my address and later share my Google sign-in.
8. As a Google user, I want to keep signing in with Google, so that I never have to set a password.
9. As a signed-in user, I want a Christmas year switcher, so that I can look at 2025, 2026, 2027, or any other year that already has a list.
10. As a signed-in user, I want the switcher to always offer 2026 and 2027, so that I can start a list for the current or next Christmas before anyone else has.
11. As a signed-in user, I want to use the app without creating a list, so that I can shop for other people without inventing wishes of my own.
12. As a signed-in user, I want the app to invite me to create a list and let me skip it, so that making a list is obvious and optional.
13. As a signed-in user, I want to create at most one list for a Christmas year, so that my wishes for that Christmas live in one place.
14. As a signed-in user, I want creating a list to use the year I am currently viewing, so that the switcher and the new list agree.
15. As a signed-in user, I want each list headed only by the owner's display name, so that the year lives in the switcher and the list has no extra title.
16. As a signed-in user, I want email addresses hidden on lists, so that names are the only identity on screen.
17. As a signed-in user, I want the home view to list every person who has a list for the selected year, so that I can open anyone's wishes.
18. As a list owner, I want my own list on that home view, so that I can open it and edit my wishes.
19. As a list owner, I want my home summary to show my name and how many wishes I wrote, so that I can see my list without learning how many have been claimed.
20. As a signed-in user, I want "You're getting" as its own page, linked from the sidebar, for the selected year, so that I can see what I have said I will buy.
21. As a signed-in user, I want "You're getting" to show the wish, who it is for, and my status, so that I can tell claimed from ordered from delivered.
22. As a signed-in user, I want "You're getting" to be visible only to me, so that the people I am buying for cannot open my shopping list.
23. As a signed-in user with no claims, I want "You're getting" to be an empty table, so that the page still makes sense.
24. As a list owner, I want to add a wish with a title, so that people know what I want.
25. As a list owner, I want a link, cost, size, colour, quantity, and notes on a wish to be optional, so that I only fill in what matters.
26. As a list owner, I want wishes to stay in the order I added them, so that the list does not reshuffle itself.
27. As a list owner, I want to edit a wish's title, link, cost, size, colour, quantity, and notes at any time, so that I can correct a size or replace a dead link.
28. As a claimer, I want an edit by the owner to leave my claim in place, so that I am still the person getting that wish and I see the new details.
29. As a claimer, I want to be unable to edit someone else's wish, so that only the owner changes what they asked for.
30. As a signed-in user, I want to claim an unclaimed wish on someone else's list with "I'll get this", so that other people can see I am getting it.
31. As a signed-in user, I want to join a wish that already has claimers with "Join in", so that we can split an expensive present.
32. As a signed-in user, I want quantity to be a label on the wish, so that "2 pairs" does not become two claim seats.
33. As a signed-in user, I want to hold at most one claim on a given wish, so that joining twice does not duplicate me.
34. As a list owner, I want no way to claim a wish on my own list, so that I cannot spoil or block my own presents.
35. As a claimer, I want to set my own status to Claimed, Ordered, or Delivered, in any direction, so that I can record a shop purchase, an order, a delivery, or a mistake.
36. As a claimer, I want a short note on my own claim, so that I can say the navy one is out of stock.
37. As a claimer, I want to be the only person who can change or release my claim, so that someone else cannot clear my name or advance my status.
38. As a claimer, I want releasing to remove only me, so that the other people on a joint wish stay on it.
39. As a signed-in user, I want a wish to be open again when the last claimer releases, so that someone else can take it.
40. As a signed-in user who is not the owner, I want to see every claimer, their status, and their note on a wish, so that I know who is buying it and how far they have got.
41. As a list owner, I want my list to show wishes only, so that I cannot tell which presents are taken, ordered, or delivered.
42. As a list owner, I want no claim count anywhere on my own list or its home summary, so that a total cannot give away how many wishes are taken.
43. As a list owner, I want to delete any of my wishes, whether or not people have claimed them, so that the delete control never reveals that a claim exists.
44. As a list owner, I want every delete to warn me that someone might already have claimed the wish, with the same words every time, so that I pause without being told whether anyone actually has.
45. As a list owner, I want a deleted wish to disappear from my list with no archive, so that I am not left with a bin that I might read as a signal.
46. As a claimer, I want a deleted wish to stay on "You're getting" marked removed, with its title and who it was for, so that I can stop buying it.
47. As a signed-in user who had not claimed a deleted wish, I want that wish gone from the owner's list, so that I cannot join something the owner removed.
48. As a claimer, I want no email and no separate inbox when a wish is added, joined, ordered, delivered, or removed, so that I catch up by opening the app.
49. As a signed-in user, I want a past Christmas year to follow the same rules as the current one, so that 2025 is not a special read-only mode.
50. As a signed-in user, I want another person's list for a year they have not created to be absent, so that empty people do not clutter the year.
51. As a signed-in user, I want a list shown as a table with one row per wish and one column per field, so that I can scan sizes, colours, and links at a glance.
52. As a list owner, I want to edit a wish by clicking its cell and typing, and to add a wish from an empty row at the bottom, so that keeping my list up to date feels like editing a spreadsheet.
53. As a signed-in user who is not the owner, I want to filter a list by claimer, including "Me" and "Unclaimed", so that I can see what is still open or what someone is getting.
54. As a signed-in user who is not the owner, I want to filter a list by status, so that I can see which wishes are ordered or delivered.
55. As a list owner, I want no claimer or status columns or filters on my own list, so that the filter options cannot reveal who has claimed what.
56. As a list owner, I want to type a cost and have it formatted as money in £, $ or €, so that I do not have to add the currency symbol myself.
57. As a buyer splitting a wish, I want to see my share, so that I know what I owe.
58. As a signed-in user, I want to see every cost and share in one currency I choose, so that I can compare costs on a list that mixes £, $ and €.

## Implementation Decisions

- One Nuxt application, installed and run with pnpm, with the interface built from Nuxt UI. Server routes are a thin adapter. There is no monorepo and no tRPC.
- The stock starter page that ships with the UI template is replaced by this product. Login, the year switcher, "You're getting", and the lists are the screens.
- Better Auth provides Google and email-and-password sign-in, email verification, and the password-reset flow. The same email is one user. Google verifies the email itself. An email-and-password user confirms their email with a one-time code (Better Auth's email OTP plugin) before they can sign in, and a Google sign-in only links to a password user whose email is verified. The verification code and the password reset are the only emails, and both need a transactional email provider. Google is the login people are expected to use. Better Auth stays outside the domain services. They receive a user id.
- Persistence is one SQLite file through Drizzle, as recorded in the SQLite decision. Locally the file sits in the project. On Railway it sits on a volume mounted for the single replica, with WAL mode and volume backups. Migrations are Drizzle migrations. Schema types stay portable: text ids, integer timestamps, integer booleans.
- The domain lives in services, one folder each under `server/services/` (see its README): `List/` creates a list for a user and year, reads a list for a viewer, and lists the Christmas years. `Wish/` adds, edits, and deletes a wish. `Claim/` claims, joins, sets status, sets note, releases, and reads "You're getting" for a viewer and year. `Currency/` fetches the exchange rate between two currencies. A service reaches the others through `this.services` rather than reading their tables, so each rule has one home. Pages and routes call these services and do not reimplement the rules.
- A list is unique per user per Christmas year. A claim is unique per user per wish. A wish stores title (required), link, cost, size, colour, quantity, and notes. Quantity is stored as written. It does not generate claim slots. A cost is optional and stored as whole pence or cents with a currency (GBP, USD or EUR, default GBP), so one list can mix currencies.
- A selected currency (£, $ or €, default £) is picked beside the snow button, remembered in the browser. A list owner sees an estimate, such as `(≈ £45.00)`, under their own cost in another currency. Everyone else sees only the estimate, `≈ £45.00`, for a cost or share, and can hover or tap the cost to see the original. Rates come from Frankfurter through `GET /api/exchange-rates`, cached for a day. Converted amounts are never saved. Without rates, costs show on their own.
- With two or more buyers, readers other than the owner see each buyer's share: the cost divided by the number of buyers, rounded up to the next penny. Gifters do not count. The owner never receives a share or a number of buyers.
- Deleting a wish is a soft delete. The owner always can do it. The confirmation copy does not depend on whether any claim exists. Suggested words: be aware that someone might already have claimed this item. The owner has no archive. Claimers still see the wish on "You're getting" as removed, including the title and who it was for. The details they need in order to stop buying it stay on that row.
- Reading a list as its owner returns wishes and wish fields only. Reading it as anyone else returns wishes plus each claim's user, status, and note. "You're getting" returns only claims held by the viewer, for that year, including removed wishes, and never wishes from the viewer's own list.
- A user cannot claim or join a wish on their own list. A second claim by the same user on the same wish is rejected. Release deletes that user's claim only. Status changes apply only to the caller's claim. Editing a wish does not drop claims.
- The year switcher lists every Christmas year that has at least one list, and always includes the current calendar year and the next one.
- Wishes are returned in insertion order.
- The deploy target is one Railway service. A Google OAuth client and the email provider are configuration for that deploy, not product behavior.

## Testing Decisions

A good test exercises a service from the outside against a real SQLite file. It creates users by id, calls the service, and asserts what came back or what was refused. It does not inspect queries, Vue components, or route handlers, and it does not sign in through Better Auth.

The `List`, `Wish`, `Claim`, and `Currency` services are under test, each with a test file next to it. The `Currency` tests stub `fetch`. `server/services/User/user.test.ts` shows the pattern: `useTestDatabase()` and `createService({ db })`.

Cover at least:

- The owner of a list receives wishes with no claimers, statuses, notes, or counts. Another user reading that same list receives every claim.
- A user cannot claim their own wish, and cannot hold two claims on one wish.
- "I'll get this" and "Join in" both add the caller. A second person can join without the first releasing. Each claimer sets their own status and note, including moving status backwards. One claimer cannot change the other's claim.
- Release removes only the caller. The wish accepts a new claim again after the last claimer releases.
- Editing a wish keeps existing claims, and those claimers see the new fields.
- Delete succeeds when the wish has claims and when it does not. The owner no longer sees the wish. Each claimer sees it as removed on "You're getting", and a user who had not claimed it does not.
- "You're getting" is scoped to the viewer and the year, and excludes the viewer's own wishes.
- A second list for the same user and year is rejected. Two users may each have a list for that year.
- Quantity is stored on the wish and does not limit or multiply claims.

## Out of Scope

- Families, family tags, invites, join codes, join requests, and family admins. v1 is one shared space of users.
- Guest or public pages. A link while signed out leads to login.
- An inbox, toasts-as-a-feed, or email when a wish is added, joined, ordered, delivered, or removed. The email verification code and password reset are the only emails.
- Pasting an Apple Notes or WhatsApp dump to create wishes.
- Photos and comments beyond the claim note.
- An archive or trash view for the list owner.
- Treating quantity as a number of seats.
- An exclusive lock that blocks a second claimer until the first releases.
- tRPC, a monorepo, and Postgres. Postgres is a later migration, not part of this spec.
- Magic link as a third way to sign in.

## Further Notes

Changing a display name after sign-up was not decided. Sign-up sets it, from the form or from Google, and lists use that name.

The delete warning is always the same sentence, including on a wish nobody has claimed.

The current Christmas is the current calendar year, so the app opens on next year's Christmas from 1 January.

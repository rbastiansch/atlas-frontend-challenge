# HireLocal accessibility guidelines

Use [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/) as the accessibility target for HireLocal.

## Page structure and navigation

- The app declares `lang="pt-BR"` for assistive technology and uses the Brazilian Portuguese locale for Nuxt UI. Catalog, profile, and error pages set descriptive document titles and expose their primary content through a `main` landmark with an `h1`.
- The app shell includes a skip link that appears on keyboard focus and targets the catalog and profile main landmark. The target uses `tabindex="-1"` so it can receive focus without adding a Tab stop. `NuxtRouteAnnouncer` announces page changes during client-side navigation.
- The header's home link has a visible keyboard focus outline. The catalog's icon-only back-to-top button has an accessible label and moves focus to the catalog heading when activated. It uses immediate scrolling when reduced motion is preferred.

## Catalog and profile semantics

- The catalog section is labelled by its heading. Results use a named region and a named list. Each professional card is an article labelled by the employee's heading, with unique IDs derived from the employee ID.
- The profile link uses an accessible name that includes the employee's name. Its `aria-describedby` references the visible profession and price so the link exposes that context during keyboard and screen-reader navigation.
- The employee profile uses headings to label the “Sobre” and “Serviços” sections. Services are rendered as a semantic list.

## Filters and feedback

- The filter form is a named search landmark. Visible labels are linked to the search, minimum price, maximum price, and sort controls through `for` and `id`.
- An invalid price range sets `aria-invalid` on both price fields and associates them with the same visible error through `aria-describedby`. The error uses `role="alert"`.
- The results count uses an atomic, polite live region. Initial and subsequent page loading have textual `role="status"` messages, and the result list uses `aria-busy` while loading. Skeletons and the pagination sentinel are hidden from assistive technology.
- Search and pagination failures display alerts with retry controls. The standalone error page provides a heading, an explanation, and a control to return to the search.

## Images and decorative content

- Set `alt=""` on decorative images, including images whose information is already available in adjacent text. An explicit empty value lets assistive technology skip the image. Give informative images a concise text alternative that conveys their purpose in context. [W3C guidance on decorative images](https://www.w3.org/WAI/tutorials/images/decorative/)
- Set `aria-hidden="true"` on decorative icons or visual fallbacks that would otherwise add redundant announcements. This hides the element and its descendants from the accessibility tree. Keep focusable controls and content users need outside the hidden subtree. For an icon-only button, give the button an accessible name and hide the decorative icon. [WAI-ARIA guidance on aria-hidden](https://www.w3.org/TR/wai-aria-1.2/#aria-hidden)
- In catalog cards and employee profiles, use `alt=""` and `aria-hidden="true"` on `CommonAvatar` when a nearby heading already gives the employee's full name. The empty `alt` covers the photo, and `aria-hidden` covers both the photo and the fallback initials. If an avatar is the only identifier, provide an accessible name that remains available when the image fails.

When reviewing an avatar, check both the loaded image and the initials fallback. Verify that the full name is available to a screen reader in either state.

## Verification

The project's UI tests check the profile link's accessible name and description, keyboard sorting, price validation, and loading and error announcements through their semantic roles. When changing these flows, also check keyboard focus and screen-reader output in the browser.

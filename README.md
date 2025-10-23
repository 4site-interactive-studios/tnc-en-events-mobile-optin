# Conditional Mobile Opt In QCBs

The code in this repository can be implemented into TNC Events pages to make the Mobile Opt In QCBs only be created on when conditions are met:

- The opt in is accepted
- The user is from the US
- The user provides a phone number

## How it works

Since Engaging Networks will always create a QCB record if an opt in field is added to the page, we need to instead use a dummy question field to capture the opt in value on the form. We save whether the user opted in or not - and met the other conditions - into a session storage item.

When the user reaches the Thank You page, we check the session storage item to see if the conditions were met. If they were, we iframe a hidden form that contains the actual Mobile Phone Opt In QCB fields and automatically submit it. This creates the QCB record only when the conditions are met.

The code implements several additional features:
- Label for the dummy opt in field in both English and Spanish
- Only renders the dummy opt in field if the user is not already opted in (if they are visiting from a campaign link or chained page)
- Hides and pre-checks the opt in if the Mobile Phone Number field is optional. If the field is mandatory, the opt is visible and unchecked.

## Implementation Steps

It's not necessary to install any dependencies (it's just for Prettier for code formatting). 

To implement the code, follow these steps:

1. Remove the Mobile Phone Opt In QCBs from your Events page form in Engaging Networks and add the "GDCP Dummy Mobile Phone Opt-In" question field to the form instead.
2. The code in the `/src/form-page.js` file should be implemented into your codebase and coded to run when the page with the mobile phone fields is loaded.
3. The code in the `/src/thank-you-page.js` file should be implemented into your codebase and coded to run when the Thank You page is loaded.

Both scripts could also be added to pages with code blocks, but then they would need to be individually added to all events pages.

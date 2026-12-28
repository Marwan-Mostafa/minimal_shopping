# Minimal Shopping

A small storefront in vanilla JavaScript, with no framework. The compiled CSS is in the repository, so it runs without a build step. Products come from the [DummyJSON](https://dummyjson.com) API.

**Live demo:** https://marwan-mostafa.github.io/minimal_shopping/

## What it covers

- Home, product list, product details, favourites, checkout and login pages
- Cart drawer with quantities limited to the stock, saved in localStorage and kept in sync between tabs
- Product page with an image gallery, ratings, reviews and related products
- Demo checkout with an order summary. It takes no payment, and does not send or save the visitor's details
- Sizes for clothes and shoes only. The API has no sizes, so they are sample values
- Search, category filter and sorting on the product list, kept in the page address so a view can be shared
- Favourites page, saved in localStorage
- Components built with a small `html` template helper that escapes inserted values
- Accessible form errors, labelled controls and keyboard support
- Hover effects and animations that turn off when the visitor prefers reduced motion
- The login is a demo: it checks the format of the fields only and accepts any password

## Built with

HTML, Tailwind CSS 4, JavaScript ES modules

## Run it

Clone the repository and serve the folder with a local server, such as the VS Code Live Server extension. The scripts are ES modules, so opening the file directly will not work.

## Make changes

`styles/tailwind.css` is generated, so do not edit it by hand. After you change a script or a style, run the build with [Node.js](https://nodejs.org) 20 or later and commit the result:

```bash
npm install
npm run build
```

The build compiles the CSS and gives every script and stylesheet a version in the HTML pages. Browsers keep files for 10 minutes, and the versions stop them from mixing old and new files after an update.

A check on GitHub fails when the committed files do not match the source.

# Manas Mishra portfolio

Open index.html directly or serve this directory with any static host. The Three.js runtime is bundled locally. The contact form requires an internet connection and FormSubmit activation by the recipient. Test it on the hosted URL before sharing.

Edit the journey and content in index.html and styles in style.css. To rebuild the shader after editing scene.js, run these commands from the portfolio directory with Node and npm installed.

```sh
npm install --no-save three@0.180.0 esbuild@0.25.10
npx esbuild scene.js --bundle --minify --outfile=scene.bundle.js
```

Deploy the complete directory including style.css, the font files and licenses, résumé and samaritan subdirectory. Keep node_modules out of the deployment.

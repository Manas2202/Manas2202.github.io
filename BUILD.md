# Manas Mishra portfolio

Open index.html directly or serve this directory with any static host. The Three.js runtime is bundled locally. The contact form requires an internet connection and FormSubmit activation by the recipient. Test it on the hosted URL before sharing.

Edit the journey and page styles in index.html. To rebuild the shader after editing scene.js, run these commands from the portfolio directory with Node and npm installed.

```sh
npm install --no-save three@0.180.0 esbuild@0.25.10
npx esbuild scene.js --bundle --minify --outfile=scene.bundle.js
```

Deploy index.html, scene.bundle.js, THREE-LICENSE.txt and Manas_Mishra_Resume.pdf. Keep node_modules out of the deployment.

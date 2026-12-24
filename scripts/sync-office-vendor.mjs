import {mkdir,copyFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
const source=fileURLToPath(new URL("../node_modules/pptxgenjs/dist/pptxgen.bundle.js",import.meta.url));
const destination=new URL("../public/vendor/",import.meta.url);
await mkdir(destination,{recursive:true});
await copyFile(source,new URL("pptxgen.bundle.js",destination));

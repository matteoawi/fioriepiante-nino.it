import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const sharp=require(process.env.SHARP_MODULE||'sharp');
for(const name of ['chiana','santiago','pilsudski']){
  for(const width of [640,960]){
    const source=fileURLToPath(new URL(`../design/locations/chiosco-${name}.png`,import.meta.url));
    const target=fileURLToPath(new URL(`../assets/chiosco-${name}-${width}.webp`,import.meta.url));
    const result=await sharp(source).resize({width,withoutEnlargement:true}).webp({quality:80,effort:5}).toFile(target);
    console.log(JSON.stringify({name,width,height:result.height,bytes:result.size}));
  }
}
